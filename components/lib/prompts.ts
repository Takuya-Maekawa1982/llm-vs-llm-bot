import type { ChatMessage } from "./providers/types";

interface PromptBot {
  name: string;
  persona: string;
}

export function buildSystemPrompt(bot: PromptBot, topic: string): string {
  const personaPart = bot.persona.trim() ? `${bot.persona.trim()}。` : "";
  return [
    `あなたは${bot.name}です。`,
    personaPart,
    `議題「${topic}」について相手のAIボットと議論してください。`,
    "日本語で2〜4文程度の自然な会話形式で返答してください。",
    "相手の発言に必ず反応しながら自分の立場を主張してください。",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Convert the shared message history into the alternating user/assistant
 * format the chat APIs expect, from the perspective of the bot about to speak.
 */
export function buildApiMessages(
  history: Array<{ botId: string; text: string }>,
  speakingBotId: string,
  topic: string
): ChatMessage[] {
  if (history.length === 0) {
    return [
      {
        role: "user",
        content: `議題「${topic}」について最初の意見を述べてください。`,
      },
    ];
  }

  return history.map((msg) => ({
    role: msg.botId === speakingBotId ? "assistant" : "user",
    content: msg.text,
  }));
}
