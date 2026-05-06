/**
 * NVIDIA NIM / NVIDIA AI Foundation Models provider.
 *
 * NVIDIA exposes an OpenAI-compatible chat completions API at
 * https://integrate.api.nvidia.com/v1 (default). Custom NIM deployments
 * also expose the same shape, so we accept a configurable base URL.
 */

import { createOpenAICompatibleProvider } from "./openaiCompatible";
import type { AIProvider } from "./types";

export const NVIDIA_DEFAULT_BASE_URL = "https://integrate.api.nvidia.com/v1";
export const NVIDIA_DEFAULT_MODEL = "meta/llama-3.3-70b-instruct";

export function createNvidiaProvider(opts: {
  apiKey: string;
  baseUrl?: string;
  model?: string;
}): AIProvider {
  return createOpenAICompatibleProvider({
    apiKey: opts.apiKey,
    baseUrl: opts.baseUrl || NVIDIA_DEFAULT_BASE_URL,
    model: opts.model || NVIDIA_DEFAULT_MODEL,
    name: "nvidia",
    label: "NVIDIA",
  });
}
