# Claude vs Claude — Next.js + Langfuse

Two AI bots automatically debate a topic. Each bot can use any of 11 LLM
providers (Anthropic, OpenAI, Google, Groq, OpenRouter, Mistral, Cohere,
Cloudflare Workers AI, HuggingFace, Cerebras, SambaNova). Every LLM call is
traced to **Langfuse** for observability.

This is a port of the original Vite + React single-page app to **Next.js
(App Router)**. The move isn't cosmetic — it fixes a real weakness and enables
observability:

## Why Next.js changed the architecture

In the Vite version, every provider call ran **in the browser** with the user's
API key. Anything in a client bundle is visible to the user, so a real
deployment would leak keys.

In this version, all provider calls run **server-side** in a single API route
(`app/api/chat/route.ts`). The browser only talks to our own server; the server
talks to the LLM providers. Benefits:

- **Keys can stay on the server.** Set them in `.env.local` (no `NEXT_PUBLIC_`
  prefix → never shipped to the browser). A bot whose API-key field is left
  blank in the UI uses the server key. You can still type a key in the UI for
  quick local testing.
- **No CORS / browser-only hacks.** The Anthropic call no longer needs
  `dangerouslyAllowBrowser` / `anthropic-dangerous-direct-browser-access`.
- **One place to instrument.** The server route is the natural home for
  Langfuse tracing.

## How Langfuse is wired in

Langfuse's TypeScript SDK (v5) is built on OpenTelemetry.

- `instrumentation.ts` — Next.js calls `register()` once at server startup. It
  starts an OpenTelemetry `NodeSDK` with `LangfuseSpanProcessor`. We use the
  `NodeSDK` directly rather than `@vercel/otel`, per Langfuse's guidance (that
  package doesn't yet support the OTEL JS SDK v2 the Langfuse packages need).
- `lib/langfuse.ts` — `traceBotTurn()` wraps each turn in a trace containing one
  **generation** observation (model, input messages, output). Turns of one
  debate share a `sessionId`, so Langfuse groups them as a session.
- The API route calls `flushTraces()` in a `finally` block so spans are
  delivered before a serverless function freezes.

**Tracing is optional.** If `LANGFUSE_PUBLIC_KEY` / `LANGFUSE_SECRET_KEY` are
not set, no tracer provider is registered and the tracing helpers become
no-ops — the app still runs, just without traces.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in your keys
npm run dev                  # http://localhost:3000
```

### Langfuse keys & region

Get keys from your Langfuse project settings and set them in `.env.local`:

```
LANGFUSE_PUBLIC_KEY=pk-lf-...
LANGFUSE_SECRET_KEY=sk-lf-...
LANGFUSE_BASE_URL=https://jp.cloud.langfuse.com   # Japan region
```

`LANGFUSE_BASE_URL` must match the **data region your project lives in**. The
keys and the base URL are a matched set — keys from a Japan project only work
with the Japan URL. Other regions: EU `https://cloud.langfuse.com`,
US `https://us.cloud.langfuse.com`.

## Project structure

```
app/
  layout.tsx            root layout + global CSS
  page.tsx              main UI (client component)
  globals.css
  api/chat/route.ts     server route: provider call + Langfuse trace (Node runtime)
components/             BotCard, ChatArea, MessageBubble (client)
hooks/
  useConversation.ts    drives the debate loop, calls /api/chat each turn
lib/
  types.ts              shared domain + API types
  prompts.ts            system-prompt / message builders
  langfuse.ts           traceBotTurn() helper          (server-only)
  providers/
    types.ts            ChatMessage / ProviderId / LLMProvider
    catalog.ts          provider + model metadata       (client-safe)
    openai-compat.ts    OpenAI-compatible fetch helper   (server-only)
    implementations.ts  all provider fetchers            (server-only)
    index.ts            registry + API-key resolution    (server-only)
instrumentation.ts      OpenTelemetry + Langfuse bootstrap
```

The split between `catalog.ts` (pure data, safe for the browser) and the
server-only provider code is deliberate: client components import only the
catalog for the dropdowns, never the code that holds keys or makes network
calls.

## Scripts

- `npm run dev` — dev server
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run type-check` — `tsc --noEmit`

## Adding a provider

1. Add its metadata to `PROVIDER_CATALOG` in `lib/providers/catalog.ts` and its
   id to `ProviderId` in `lib/providers/types.ts`.
2. Add a fetcher to `FETCHERS` in `lib/providers/implementations.ts`.
3. Add its env-var name to `PROVIDER_ENV_KEYS` in `catalog.ts` and to
   `.env.example`.
