/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the Langfuse/OTEL tracing packages as runtime server externals rather
  // than bundling them — they use Node built-ins that break when bundled.
  serverExternalPackages: [
    "@langfuse/otel",
    "@langfuse/tracing",
    "@opentelemetry/sdk-trace-node",
    "@opentelemetry/sdk-trace-base",
    "@opentelemetry/resources",
    "@opentelemetry/api",
  ],
};

export default nextConfig;
