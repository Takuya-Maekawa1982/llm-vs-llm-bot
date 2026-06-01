/**
 * Next.js calls `register()` once when the server starts.
 *
 * We register the Langfuse span processor with a NodeTracerProvider (the
 * lightweight tracing-only provider) rather than the full NodeSDK. NodeSDK
 * transitively pulls in the OTEL gRPC log/metric exporters, which depend on
 * Node built-ins (`stream`, `fs`) in a way that breaks Next.js bundling.
 * Langfuse only needs *tracing* and ships its spans over HTTP, so the tracer
 * provider alone is all we need and it avoids the gRPC dependency chain.
 *
 * Tracing is optional: if the Langfuse keys are absent we skip setup entirely,
 * and the tracing helpers in lib/langfuse.ts become no-ops.
 */
import { LangfuseSpanProcessor } from "@langfuse/otel";

let processor: LangfuseSpanProcessor | undefined;

export async function register(): Promise<void> {
  // Only the Node.js server runtime — not Edge, not the browser.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  if (!process.env.LANGFUSE_PUBLIC_KEY || !process.env.LANGFUSE_SECRET_KEY) {
    console.warn(
      "[langfuse] LANGFUSE_PUBLIC_KEY / LANGFUSE_SECRET_KEY not set — tracing disabled."
    );
    return;
  }

  // Imported dynamically so these never get pulled into the Edge/client bundle.
  const { NodeTracerProvider } = await import("@opentelemetry/sdk-trace-node");

  // LangfuseSpanProcessor reads LANGFUSE_PUBLIC_KEY / LANGFUSE_SECRET_KEY /
  // LANGFUSE_BASE_URL from the environment. Set LANGFUSE_BASE_URL to your data
  // region, e.g. https://jp.cloud.langfuse.com for Japan.
  processor = new LangfuseSpanProcessor();

  const provider = new NodeTracerProvider({ spanProcessors: [processor] });
  provider.register();

  console.info(
    `[langfuse] tracing enabled → ${process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com (EU default)"}`
  );
}

/**
 * Flush buffered spans. In serverless/route contexts the function may freeze
 * right after returning the response, so we force a flush before responding to
 * make sure traces are delivered. No-op when tracing is disabled.
 */
export async function flushTraces(): Promise<void> {
  await processor?.forceFlush();
}
