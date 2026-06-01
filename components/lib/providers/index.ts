import "server-only";
import { PROVIDER_CATALOG, PROVIDER_ENV_KEYS, getProviderInfo } from "./catalog";
import { FETCHERS } from "./implementations";
import type { LLMProvider, ProviderId } from "./types";

/**
 * Assemble full server-side providers (display metadata + fetchReply).
 * Imported only by the API route — never by a client component.
 */
export const SERVER_PROVIDERS: LLMProvider[] = PROVIDER_CATALOG.map((info) => ({
  ...info,
  fetchReply: FETCHERS[info.id],
}));

export function getServerProvider(id: string): LLMProvider | undefined {
  return SERVER_PROVIDERS.find((p) => p.id === id);
}

/**
 * Resolve the API key for a turn:
 *   1. the key the client sent (a user-supplied key typed into the UI), else
 *   2. the server-side env key for that provider.
 * Returns null when neither is available.
 */
export function resolveApiKey(providerId: string, clientKey?: string): string | null {
  const fromClient = clientKey?.trim();
  if (fromClient) return fromClient;

  const envName = PROVIDER_ENV_KEYS[providerId as ProviderId];
  const fromEnv = envName ? process.env[envName]?.trim() : undefined;
  return fromEnv || null;
}

export { getProviderInfo };
