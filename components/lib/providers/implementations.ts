import "server-only";
import type { ChatMessage, ProviderId } from "./types";
import { openAICompatFetch } from "./openai-compat";

export type ProviderFetcher = (
  systemPrompt: string,
  messages: ChatMessage[],
  model: string,
  apiKey: string
) => Promise<string>;

/** Public URL of this app, used for OpenRouter's ranking headers. */
const APP_URL = process.env.APP_URL ?? "http://localhost:3000";

// --- Anthropic (native Messages API) -------------------------------------
const anthropic: ProviderFetcher = async (systemPrompt, messages, model, apiKey) => {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model, max_tokens: 1024, system: systemPrompt, messages }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const data = (await res.json()) as { content: Array<{ type: string; text?: string }> };
  const text = data.content
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  if (!text) throw new Error("Empty response from Anthropic");
  return text;
};

// --- Google Gemini (generateContent) -------------------------------------
const google: ProviderFetcher = async (systemPrompt, messages, model, apiKey) => {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const data = (await res.json()) as {
    candidates: Array<{ content: { parts: Array<{ text: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text).join("");
  if (!text) throw new Error("Empty response from Gemini");
  return text;
};

// --- Cohere (v2 /chat) ----------------------------------------------------
const cohere: ProviderFetcher = async (systemPrompt, messages, model, apiKey) => {
  const res = await fetch("https://api.cohere.com/v2/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const data = (await res.json()) as {
    message: { content: Array<{ type: string; text: string }> };
  };
  const text = data.message?.content
    ?.filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  if (!text) throw new Error("Empty response from Cohere");
  return text;
};

// --- Cloudflare Workers AI ------------------------------------------------
const cloudflare: ProviderFetcher = async (systemPrompt, messages, model, apiKey) => {
  // apiKey format: "ACCOUNT_ID|API_TOKEN"
  const [accountId, token] = apiKey.split("|");
  if (!accountId || !token) {
    throw new Error('Cloudflare APIキーは "ACCOUNT_ID|API_TOKEN" の形式で入力してください');
  }
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  const data = (await res.json()) as { result: { response: string } };
  const text = data.result?.response;
  if (!text) throw new Error("Empty response from Cloudflare Workers AI");
  return text;
};

// --- OpenAI-compatible providers -----------------------------------------
const compat =
  (baseUrl: string, extraHeaders?: Record<string, string>): ProviderFetcher =>
  (systemPrompt, messages, model, apiKey) =>
    openAICompatFetch({ baseUrl, apiKey, model, systemPrompt, messages, extraHeaders });

export const FETCHERS: Record<ProviderId, ProviderFetcher> = {
  anthropic,
  google,
  cohere,
  cloudflare,
  openai: compat("https://api.openai.com/v1"),
  groq: compat("https://api.groq.com/openai/v1"),
  mistral: compat("https://api.mistral.ai/v1"),
  cerebras: compat("https://api.cerebras.ai/v1"),
  sambanova: compat("https://api.sambanova.ai/v1"),
  huggingface: compat("https://api-inference.huggingface.co/v1"),
  openrouter: compat("https://openrouter.ai/api/v1", {
    "HTTP-Referer": APP_URL,
    "X-Title": "Claude vs Claude",
  }),
};
