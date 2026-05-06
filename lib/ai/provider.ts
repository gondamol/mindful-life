import { createMockProvider } from "./mock";
import { createNvidiaProvider } from "./nvidia";
import { createOpenAICompatibleProvider } from "./openaiCompatible";
import type { AIConfig, AIProvider, ProviderName } from "./types";

let cached: AIProvider | null = null;
let cachedKey: string | null = null;

/**
 * Read AI configuration from environment.
 * Returns a config that always has a valid `provider` field. If the requested
 * provider is missing required keys, we fall back to "mock" so the app still
 * runs end-to-end.
 */
export function readAIConfig(): AIConfig {
  const requested = (process.env.AI_PROVIDER || "").trim().toLowerCase() as ProviderName | "";

  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();
  const nvidiaBase = process.env.NVIDIA_BASE_URL?.trim();
  const nvidiaModel = process.env.NVIDIA_MODEL?.trim();

  const openaiKey = process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
  const openaiBase = process.env.OPENAI_COMPATIBLE_BASE_URL?.trim();
  const openaiModel = process.env.OPENAI_COMPATIBLE_MODEL?.trim();

  const cfg: AIConfig = { provider: "mock" };

  if (nvidiaKey) {
    cfg.nvidia = {
      apiKey: nvidiaKey,
      baseUrl: nvidiaBase || "https://integrate.api.nvidia.com/v1",
      model: nvidiaModel || "meta/llama-3.3-70b-instruct",
    };
  }
  if (openaiKey && openaiBase && openaiModel) {
    cfg.openaiCompatible = {
      apiKey: openaiKey,
      baseUrl: openaiBase,
      model: openaiModel,
    };
  }

  // Honor explicit env if it can be satisfied, otherwise auto-pick the first
  // provider that has credentials, otherwise fall back to mock.
  if (requested === "nvidia" && cfg.nvidia) cfg.provider = "nvidia";
  else if (requested === "openai-compatible" && cfg.openaiCompatible)
    cfg.provider = "openai-compatible";
  else if (requested === "mock") cfg.provider = "mock";
  else if (cfg.nvidia) cfg.provider = "nvidia";
  else if (cfg.openaiCompatible) cfg.provider = "openai-compatible";
  else cfg.provider = "mock";

  return cfg;
}

/** Returns the active AI provider, building/caching it on first call. */
export function getAIProvider(): AIProvider {
  const cfg = readAIConfig();
  const key = JSON.stringify(cfg);
  if (cached && cachedKey === key) return cached;

  let provider: AIProvider;
  if (cfg.provider === "nvidia" && cfg.nvidia) {
    provider = createNvidiaProvider(cfg.nvidia);
  } else if (cfg.provider === "openai-compatible" && cfg.openaiCompatible) {
    provider = createOpenAICompatibleProvider({
      ...cfg.openaiCompatible,
      name: "openai-compatible",
      label: "OpenAI-compatible",
    });
  } else {
    provider = createMockProvider();
  }

  cached = provider;
  cachedKey = key;
  return provider;
}

/** Diagnostic — handy for /api/health-style endpoints. */
export function describeAIConfig(): { provider: ProviderName; configured: boolean; model?: string } {
  const cfg = readAIConfig();
  if (cfg.provider === "nvidia" && cfg.nvidia) {
    return { provider: "nvidia", configured: true, model: cfg.nvidia.model };
  }
  if (cfg.provider === "openai-compatible" && cfg.openaiCompatible) {
    return {
      provider: "openai-compatible",
      configured: true,
      model: cfg.openaiCompatible.model,
    };
  }
  return { provider: "mock", configured: false };
}
