/**
 * Barrel — re-exports only. Provider assembly and selection live
 * in ./select; a barrel that computes is a responsibility smell
 * (flagged by ArchGuard: the file wore compute in a declare seat).
 */
export { SERVER_PROVIDERS, getServerProvider, resolveApiKey } from "./select";
export { getProviderInfo } from "./catalog";
