"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { BotCard } from "@/components/BotCard";
import { ChatArea } from "@/components/ChatArea";
import { useConversation } from "@/hooks/useConversation";
import { PROVIDER_CATALOG } from "@/lib/providers/catalog";
import type { BotConfig, BotId, ConversationConfig } from "@/lib/types";

function makeDefaultBot(
  id: BotId,
  color: "blue" | "teal",
  name: string,
  persona: string
): BotConfig {
  const provider = PROVIDER_CATALOG[0];
  return {
    id,
    name,
    persona,
    color,
    providerId: provider.id,
    model: provider.defaultModel,
    apiKey: "",
  };
}

export default function Page() {
  const [botA, setBotA] = useState<BotConfig>(() =>
    makeDefaultBot("A", "blue", "Bot Alpha", "楽観的な未来学者として話す")
  );
  const [botB, setBotB] = useState<BotConfig>(() =>
    makeDefaultBot("B", "teal", "Bot Beta", "懐疑的な批評家として話す")
  );
  const [topic, setTopic] = useState("AIは人間の仕事を奪うべきか？");
  const [maxTurns, setMaxTurns] = useState(6);

  const { messages, status, error, start, stop, clear } = useConversation();
  const isRunning = status === "running";

  const handleStart = () => {
    const config: ConversationConfig = { topic, maxTurns, botA, botB };
    void start(config);
  };

  const statusLabel = {
    idle: "",
    running: "会話中...",
    stopped: "停止しました",
    finished: "会話が終了しました ✓",
    error: `エラー: ${error ?? "不明なエラー"}`,
  }[status];

  const labelS: CSSProperties = {
    fontSize: 11,
    color: "var(--color-text-secondary)",
    display: "block",
    marginBottom: 4,
  };

  return (
    <div
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "2rem 1rem",
        fontFamily: "var(--font-sans, system-ui, sans-serif)",
      }}
    >
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: 22, fontWeight: 500, color: "var(--color-text-primary, #111)", margin: 0 }}>
          Claude vs Claude
        </h1>
        <p style={{ fontSize: 13, color: "var(--color-text-secondary, #666)", marginTop: 4 }}>
          2つのAIボットが自動でテーマについて議論します（Langfuseで会話を記録）
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: "1rem" }}>
        <BotCard bot={botA} onChange={(u) => setBotA((prev) => ({ ...prev, ...u }))} disabled={isRunning} />
        <BotCard bot={botB} onChange={(u) => setBotB((prev) => ({ ...prev, ...u }))} disabled={isRunning} />
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: "1rem", alignItems: "flex-end" }}>
        <div style={{ flex: 1 }}>
          <label style={labelS}>議題</label>
          <input
            value={topic}
            disabled={isRunning}
            onChange={(e) => setTopic(e.target.value)}
            style={{ width: "100%", fontSize: 13 }}
          />
        </div>
        <div>
          <label style={labelS}>ターン数</label>
          <select
            value={maxTurns}
            disabled={isRunning}
            onChange={(e) => setMaxTurns(Number(e.target.value))}
            style={{ fontSize: 13 }}
          >
            {[4, 6, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n}回
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: "1.25rem" }}>
        <button onClick={handleStart} disabled={isRunning} style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>
          会話を開始
        </button>
        <button onClick={stop} disabled={!isRunning} style={{ fontSize: 13 }}>
          停止
        </button>
        <button onClick={clear} disabled={isRunning} style={{ fontSize: 13 }}>
          クリア
        </button>
      </div>

      <ChatArea messages={messages} />

      {statusLabel && (
        <p
          style={{
            marginTop: 8,
            fontSize: 11,
            color:
              status === "error"
                ? "var(--color-text-danger, #c00)"
                : "var(--color-text-secondary, #666)",
            textAlign: "center",
          }}
        >
          {statusLabel}
        </p>
      )}
    </div>
  );
}
