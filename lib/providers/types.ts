/**
 * Shared abstractions for all LLM providers.
 *
 * `ChatMessage`, `ProviderId`, and `ModelOption` are plain types and safe to
 * import from both client and server code.
 *
 * `LLMProvider` carries the server-only `fetchReply` implementation and is
 * therefore only assembled in `providers/index.ts`, which is imported by the
 * API route — never by a client component.
 */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ModelOption {
  id: string;
  label: string;
}

export type ProviderId =
  | "anthropic"
  | "openai"
  | "google"
  | "groq"
  | "openrouter"
  | "huggingface"
  | "mistral"
  | "cohere"
  | "cloudflare"
  | "cerebras"
  | "sambanova";

/** Display metadata for a provider — safe to ship to the browser. */
export interface ProviderInfo {
  readonly id: ProviderId;
  readonly name: string;
  readonly defaultModel: string;
  readonly availableModels: ModelOption[];
}

/** Server-side provider: metadata + the call implementation. */
export interface LLMProvider extends ProviderInfo {
  /**
   * Send a conversation turn and return the assistant reply.
   * Runs only on the server.
   */
  fetchReply(
    systemPrompt: string,
    messages: ChatMessage[],
    model: string,
    apiKey: string
  ): Promise<string>;
}
