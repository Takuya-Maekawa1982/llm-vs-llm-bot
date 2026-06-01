"use client";

import { useState } from "react";
import { PROVIDER_CATALOG, getProviderInfo } from "@/lib/providers/catalog";
import type { BotConfig } from "@/lib/types";
import type { CSSProperties } from "react";

interface BotCardProps {
  bot: BotConfig;
  onChange: (updates: Partial<BotConfig>) => void;
  disabled: boolean;
}

const labelStyle: CSSProperties = {
  fontSize: 11,
  color: "var(--color-text-secondary)",
  display: "block",
  marginBottom: 3,
};

export function BotCard({ bot, onChange, disabled }: BotCardProps) {
  const isBlue = bot.color === "blue";
  const accentBg = isBlue ? "#E6F1FB" : "#E1F5EE";
  const accentText = isBlue ? "#0C447C" : "#085041";
  const provider = getProviderInfo(bot.providerId);
  const models = provider?.availableModels ?? [];
  const [showKey, setShowKey] = useState(false);

  function handleProviderChange(newProviderId: string) {
    const newProvider = getProviderInfo(newProviderId);
    if (!newProvider) return;
    onChange({
      providerId: newProviderId,
      model: newProvider.defaultModel,
      apiKey: "", // blank → server-configured key is used
    });
  }

  return (
    <div
      style={{
        background: "var(--color-background-primary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: accentBg,
            color: accentText,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 500,
            flexShrink: 0,
          }}
        >
          {bot.id}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <input
            value={bot.name}
            disabled={disabled}
            onChange={(e) => onChange({ name: e.target.value })}
            style={{
              fontWeight: 500,
              fontSize: 13,
              color: "var(--color-text-primary)",
              background: "transparent",
              border: "none",
              outline: "none",
              padding: 0,
              width: "100%",
            }}
          />
          <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>
            {bot.id === "A" ? "先攻" : "後攻"}
          </div>
        </div>
      </div>

      <div>
        <label style={labelStyle}>プロバイダー</label>
        <select
          value={bot.providerId}
          disabled={disabled}
          onChange={(e) => handleProviderChange(e.target.value)}
          style={{ width: "100%", fontSize: 12 }}
        >
          {PROVIDER_CATALOG.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label style={labelStyle}>モデル</label>
        <select
          value={bot.model}
          disabled={disabled}
          onChange={(e) => onChange({ model: e.target.value })}
          style={{ width: "100%", fontSize: 12 }}
        >
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label style={labelStyle}>API キー（空欄ならサーバーの鍵を使用）</label>
        <div style={{ display: "flex", gap: 4 }}>
          <input
            type={showKey ? "text" : "password"}
            value={bot.apiKey}
            disabled={disabled}
            placeholder="sk-...（任意）"
            onChange={(e) => onChange({ apiKey: e.target.value })}
            style={{ flex: 1, fontSize: 12, fontFamily: "var(--font-mono, monospace)" }}
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            style={{ fontSize: 11, padding: "4px 8px", flexShrink: 0 }}
          >
            {showKey ? "隠す" : "表示"}
          </button>
        </div>
        {bot.providerId === "cloudflare" && (
          <p style={{ fontSize: 10, color: "var(--color-text-secondary)", marginTop: 3 }}>
            形式: ACCOUNT_ID|API_TOKEN
          </p>
        )}
      </div>

      <div>
        <label style={labelStyle}>ペルソナ（任意）</label>
        <textarea
          rows={2}
          value={bot.persona}
          disabled={disabled}
          placeholder="例：楽観的な未来学者として話す"
          onChange={(e) => onChange({ persona: e.target.value })}
          style={{
            width: "100%",
            fontSize: 12,
            resize: "none",
            border: "0.5px solid var(--color-border-tertiary)",
            borderRadius: "var(--border-radius-md)",
            padding: "6px 8px",
            background: "var(--color-background-secondary)",
            color: "var(--color-text-primary)",
            lineHeight: 1.4,
            fontFamily: "var(--font-sans)",
          }}
        />
      </div>
    </div>
  );
}
