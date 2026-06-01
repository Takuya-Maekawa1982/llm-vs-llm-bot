"use client";

import type { Message } from "@/lib/types";

interface MessageBubbleProps {
  message: Message;
}

function TypingDots() {
  return (
    <span style={{ display: "inline-flex", gap: 4, alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--color-text-secondary)",
            display: "inline-block",
            animation: `bounce 1.2s infinite ${i * 0.2}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%,80%,100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
      `}</style>
    </span>
  );
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isA = message.botId === "A";
  const isTyping = message.text === "__typing__";

  const avatarBg = isA ? "#B5D4F4" : "#9FE1CB";
  const avatarColor = isA ? "#0C447C" : "#085041";

  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        alignItems: "flex-start",
        flexDirection: isA ? "row" : "row-reverse",
      }}
    >
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          background: avatarBg,
          color: avatarColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          fontWeight: 500,
          flexShrink: 0,
          marginTop: 2,
        }}
      >
        {message.botId}
      </div>
      <div
        style={{
          maxWidth: "80%",
          background: "var(--color-background-primary)",
          border: "0.5px solid var(--color-border-tertiary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "8px 12px",
          fontSize: 13,
          lineHeight: 1.6,
          color: "var(--color-text-primary)",
        }}
      >
        <div
          style={{
            fontSize: 11,
            fontWeight: 500,
            color: "var(--color-text-secondary)",
            marginBottom: 3,
          }}
        >
          {message.botName}
        </div>
        {isTyping ? <TypingDots /> : <span>{message.text}</span>}
      </div>
    </div>
  );
}
