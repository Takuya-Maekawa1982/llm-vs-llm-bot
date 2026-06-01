import { NextResponse } from "next/server";
import { getServerProvider, resolveApiKey } from "@/lib/providers";
import { buildApiMessages, buildSystemPrompt } from "@/lib/prompts";
import { traceBotTurn } from "@/lib/langfuse";
import { flushTraces } from "@/instrumentation";
import type { ChatRequest } from "@/lib/types";

// The Anthropic/OTEL stack needs Node APIs — never run this on the Edge runtime.
export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { sessionId, turn, topic, bot, history } = body ?? {};
  if (!bot?.providerId || !bot?.model || !topic) {
    return NextResponse.json(
      { error: "Missing required fields (topic, bot.providerId, bot.model)" },
      { status: 400 }
    );
  }

  const provider = getServerProvider(bot.providerId);
  if (!provider) {
    return NextResponse.json(
      { error: `Unknown provider: ${bot.providerId}` },
      { status: 400 }
    );
  }

  const apiKey = resolveApiKey(bot.providerId, bot.apiKey);
  if (!apiKey) {
    return NextResponse.json(
      { error: `${provider.name} の API キーが未設定です（UIで入力するか、サーバーの環境変数に設定してください）` },
      { status: 400 }
    );
  }

  const systemPrompt = buildSystemPrompt(
    { name: bot.name, persona: bot.persona },
    topic
  );
  const messages = buildApiMessages(history ?? [], bot.id, topic);

  try {
    const reply = await traceBotTurn({
      sessionId: sessionId ?? "unknown-session",
      turn: turn ?? 0,
      topic,
      botName: bot.name,
      provider: provider.id,
      model: bot.model,
      systemPrompt,
      messages,
      run: () => provider.fetchReply(systemPrompt, messages, bot.model, apiKey),
    });

    return NextResponse.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  } finally {
    // Ensure spans are delivered before the (possibly serverless) function freezes.
    await flushTraces();
  }
}
