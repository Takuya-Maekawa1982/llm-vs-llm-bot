/**
 * Provider catalog — pure data, no SDK / no fetch / no node APIs.
 *
 * This is the ONLY providers file that client components import. It powers the
 * provider/model dropdowns. The actual network calls live in the server-only
 * adapters and `index.ts`.
 */

import type { ModelOption, ProviderId, ProviderInfo } from "./types";

export const PROVIDER_CATALOG: readonly ProviderInfo[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    defaultModel: "claude-sonnet-4-20250514",
    availableModels: [
      { id: "claude-opus-4-20250514", label: "Claude Opus 4" },
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5" },
    ] satisfies ModelOption[],
  },
  {
    id: "openai",
    name: "OpenAI",
    defaultModel: "gpt-4o",
    availableModels: [
      { id: "gpt-4.1", label: "GPT-4.1" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 mini" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4o-mini", label: "GPT-4o mini" },
      { id: "o3", label: "o3" },
      { id: "o4-mini", label: "o4-mini" },
    ] satisfies ModelOption[],
  },
  {
    id: "google",
    name: "Google",
    defaultModel: "gemini-2.0-flash",
    availableModels: [
      { id: "gemini-2.5-pro-preview-05-06", label: "Gemini 2.5 Pro" },
      { id: "gemini-2.5-flash-preview-05-20", label: "Gemini 2.5 Flash" },
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
    ] satisfies ModelOption[],
  },
  {
    id: "groq",
    name: "Groq",
    defaultModel: "llama-3.3-70b-versatile",
    availableModels: [
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B" },
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B" },
      { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B" },
      { id: "gemma2-9b-it", label: "Gemma 2 9B" },
    ] satisfies ModelOption[],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    defaultModel: "meta-llama/llama-3.3-70b-instruct",
    availableModels: [
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B" },
      { id: "mistralai/mistral-small-3.2-24b-instruct", label: "Mistral Small 3.2" },
      { id: "google/gemini-2.0-flash-001", label: "Gemini 2.0 Flash" },
      { id: "deepseek/deepseek-chat-v3-0324", label: "DeepSeek V3" },
      { id: "qwen/qwen3-235b-a22b", label: "Qwen3 235B" },
    ] satisfies ModelOption[],
  },
  {
    id: "mistral",
    name: "Mistral",
    defaultModel: "mistral-small-latest",
    availableModels: [
      { id: "mistral-large-latest", label: "Mistral Large" },
      { id: "mistral-small-latest", label: "Mistral Small" },
      { id: "codestral-latest", label: "Codestral" },
      { id: "open-mistral-nemo", label: "Mistral Nemo (open)" },
    ] satisfies ModelOption[],
  },
  {
    id: "cohere",
    name: "Cohere",
    defaultModel: "command-a-03-2025",
    availableModels: [
      { id: "command-a-03-2025", label: "Command A" },
      { id: "command-r-plus-08-2024", label: "Command R+" },
      { id: "command-r-08-2024", label: "Command R" },
    ] satisfies ModelOption[],
  },
  {
    id: "cloudflare",
    name: "Cloudflare Workers AI",
    defaultModel: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    availableModels: [
      { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", label: "Llama 3.3 70B (fast)" },
      { id: "@cf/meta/llama-3.1-8b-instruct", label: "Llama 3.1 8B" },
      { id: "@cf/mistral/mistral-7b-instruct-v0.1", label: "Mistral 7B" },
      { id: "@cf/google/gemma-7b-it-lora", label: "Gemma 7B" },
    ] satisfies ModelOption[],
  },
  {
    id: "huggingface",
    name: "HuggingFace",
    defaultModel: "meta-llama/Meta-Llama-3.1-8B-Instruct",
    availableModels: [
      { id: "meta-llama/Meta-Llama-3.1-8B-Instruct", label: "Llama 3.1 8B" },
      { id: "meta-llama/Llama-3.2-3B-Instruct", label: "Llama 3.2 3B" },
      { id: "mistralai/Mistral-7B-Instruct-v0.3", label: "Mistral 7B v0.3" },
      { id: "Qwen/Qwen2.5-72B-Instruct", label: "Qwen 2.5 72B" },
    ] satisfies ModelOption[],
  },
  {
    id: "cerebras",
    name: "Cerebras",
    defaultModel: "llama-3.3-70b",
    availableModels: [
      { id: "llama-3.3-70b", label: "Llama 3.3 70B" },
      { id: "llama-3.1-8b", label: "Llama 3.1 8B" },
      { id: "qwen-3-32b", label: "Qwen3 32B" },
    ] satisfies ModelOption[],
  },
  {
    id: "sambanova",
    name: "SambaNova",
    defaultModel: "Meta-Llama-3.3-70B-Instruct",
    availableModels: [
      { id: "Meta-Llama-3.3-70B-Instruct", label: "Llama 3.3 70B" },
      { id: "Meta-Llama-3.1-405B-Instruct", label: "Llama 3.1 405B" },
      { id: "Qwen2.5-72B-Instruct", label: "Qwen 2.5 72B" },
      { id: "DeepSeek-R1", label: "DeepSeek R1" },
    ] satisfies ModelOption[],
  },
] as const;

export function getProviderInfo(id: string): ProviderInfo | undefined {
  return PROVIDER_CATALOG.find((p) => p.id === id);
}

/** Map from provider id to the server-side env var holding its key. */
export const PROVIDER_ENV_KEYS: Record<ProviderId, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
  google: "GOOGLE_API_KEY",
  groq: "GROQ_API_KEY",
  openrouter: "OPENROUTER_API_KEY",
  mistral: "MISTRAL_API_KEY",
  cohere: "COHERE_API_KEY",
  cloudflare: "CLOUDFLARE_API_KEY",
  huggingface: "HUGGINGFACE_API_KEY",
  cerebras: "CEREBRAS_API_KEY",
  sambanova: "SAMBANOVA_API_KEY",
};
