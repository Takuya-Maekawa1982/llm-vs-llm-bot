export type BotId = "A" | "B";

export interface BotConfig {
  id: BotId;
  name: string;
  persona: string;
  color: "blue" | "teal";
  /** Provider selected for this bot */
  providerId: string;
  /** Model selected for this bot */
  model: string;
  /**
   * API key for this bot's provider.
   * Leave empty to use the server-configured key for that provider
   * (see .env). When empty, the key never leaves the server.
   */
  apiKey: string;
}

export interface Message {
  id: string;
  botId: BotId;
  botName: string;
  text: string;
  timestamp: number;
}

export interface ConversationConfig {
  topic: string;
  maxTurns: number;
  botA: BotConfig;
  botB: BotConfig;
}

export type ConversationStatus =
  | "idle"
  | "running"
  | "stopped"
  | "finished"
  | "error";

/** Request body for POST /api/chat (one debate turn). */
export interface ChatRequest {
  sessionId: string;
  turn: number;
  topic: string;
  bot: {
    id: BotId;
    name: string;
    persona: string;
    providerId: string;
    model: string;
    /** Optional: when omitted/empty the server uses its own env key. */
    apiKey?: string;
  };
  history: Array<{ botId: BotId; botName: string; text: string }>;
}

export interface ChatResponse {
  reply: string;
}

export interface ChatErrorResponse {
  error: string;
}
