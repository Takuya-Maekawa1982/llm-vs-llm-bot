import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claude vs Claude",
  description: "2つのAIボットが議題について自動で議論し、Langfuseで会話を記録するアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
