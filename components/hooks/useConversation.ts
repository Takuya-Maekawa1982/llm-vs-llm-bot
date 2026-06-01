"use client";

import { useCallback, useRef, useState } from "react";
import type {
  ChatRequest,
  ChatResponse,
  ConversationConfig,
  ConversationStatus,
  Message,
} from "@/lib/types";

function makeId(): string {
  return Math.random().toString(36).slice(2, 10);
}

interface UseConversationReturn {
  messages: Message[];
  status: ConversationStatus;
  error: string | null;
  start: (config: ConversationConfig) => Promise<void>;
  stop: () => void;
  clear: () => void;
}

export function useConversation(): UseConversationReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<ConversationStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    stopRef.current = true;
    abortRef.current?.abort();
  }, []);

  const clear = useCallback(() => {
    setMessages([]);
    setStatus("idle");
    setError(null);
  }, []);

  const start = useCallback(async (config: ConversationConfig) => {
    const { topic, maxTurns, botA, botB } = config;
    stopRef.current = false;
    setMessages([]);
    setError(null);
    setStatus("running");

    const sessionId = makeId();
    const localHistory: Message[] = [];

    try {
      for (let turn = 0; turn < maxTurns; turn++) {
        if (stopRef.current) break;

        const isA = turn % 2 === 0;
        const bot = isA ? botA : botB;

        const typingId = `typing-${bot.id}`;
        setMessages((prev) => [
          ...prev,
          {
            id: typingId,
            botId: bot.id,
            botName: bot.name,
            text: "__typing__",
            timestamp: Date.now(),
          },
        ]);

        const payload: ChatRequest = {
          sessionId,
          turn,
          topic,
          bot: {
            id: bot.id,
            name: bot.name,
            persona: bot.persona,
            providerId: bot.providerId,
            model: bot.model,
            apiKey: bot.apiKey || undefined,
          },
          history: localHistory.map((m) => ({
            botId: m.botId,
            botName: m.botName,
            text: m.text,
          })),
        };

        const controller = new AbortController();
        abortRef.current = controller;

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? `${res.status} ${res.statusText}`);
        }

        const { reply } = (await res.json()) as ChatResponse;

        if (stopRef.current) {
          setMessages((prev) => prev.filter((m) => m.id !== typingId));
          break;
        }

        const message: Message = {
          id: makeId(),
          botId: bot.id,
          botName: bot.name,
          text: reply,
          timestamp: Date.now(),
        };

        localHistory.push(message);
        setMessages((prev) => prev.filter((m) => m.id !== typingId).concat(message));

        await new Promise((r) => setTimeout(r, 500));
      }

      setStatus(stopRef.current ? "stopped" : "finished");
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.text !== "__typing__"));
      if (stopRef.current) {
        setStatus("stopped");
        return;
      }
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    } finally {
      abortRef.current = null;
    }
  }, []);

  return { messages, status, error, start, stop, clear };
}
