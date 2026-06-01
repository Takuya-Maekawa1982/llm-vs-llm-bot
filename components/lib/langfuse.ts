import "server-only";
import {
  startActiveObservation,
  startObservation,
  updateActiveTrace,
} from "@langfuse/tracing";
import type { ChatMessage } from "./providers/types";

interface TraceArgs {
  /** Conversation id — groups every turn of one debate into a session. */
  sessionId: string;
  turn: number;
  topic: string;
  botName: string;
  provider: string;
  model: string;
  systemPrompt: string;
  messages: ChatMessage[];
  /** The actual provider call. */
  run: () => Promise<string>;
}

/**
 * Wrap a single debate turn in a Langfuse trace containing one generation
 * observation (the LLM call).
 *
 * If Langfuse env keys are not configured, no OTEL tracer provider is
 * registered (see instrumentation.ts) and these calls become no-ops — the
 * `run()` still executes and its result is returned unchanged. Tracing is
 * therefore fully optional.
 */
export function traceBotTurn(args: TraceArgs): Promise<string> {
  const { sessionId, turn, topic, botName, provider, model, systemPrompt, messages, run } =
    args;

  return startActiveObservation(`turn-${turn}-${botName}`, async (span) => {
    updateActiveTrace({
      name: `debate: ${topic}`,
      sessionId,
      tags: ["claude-vs-claude", provider, model],
      input: { topic, botName, turn },
    });

    span.update({
      input: { systemPrompt, messages },
      metadata: { provider, model, botName, turn },
    });

    const generation = startObservation(
      `${provider}/${model}`,
      {
        model,
        input: [{ role: "system", content: systemPrompt }, ...messages],
        metadata: { provider, botName },
      },
      { asType: "generation" }
    );

    try {
      const output = await run();
      generation.update({ output });
      generation.end();
      span.update({ output });
      updateActiveTrace({ output });
      return output;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      generation.update({ level: "ERROR", statusMessage: message });
      generation.end();
      span.update({ level: "ERROR", statusMessage: message });
      throw err;
    }
  });
}
