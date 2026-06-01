import "server-only";
import type { ChatMessage } from "./types";

/**
 * Thin fetch wrapper for the OpenAI Chat Completions API format.
 * Used by every provider whose endpoint is OpenAI-compatible
 * (OpenAI, Groq, OpenRouter, Mistral, Cerebras, SambaNova, HuggingFace).
 */
interface OpenAICompatOptions {
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: ChatMessage[];
  extraHeaders?: Record<string, string>;
}

export async function openAICompatFetch({
  baseUrl,
  apiKey,
  model,
  systemPrompt,
  messages,
  extraHeaders = {},
}: OpenAICompatOptions): Promise<string> {
  const body = [{ role: "system", content: systemPrompt }, ...messages];

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders,
    },
    body: JSON.stringify({ model, messages: body }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }

  const data = (await res.json()) as {
    choices: Array<{ message: { content: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("Empty response from provider");
  return content;
}
