/**
 * Shared types for the AI provider layer.
 * The layer is intentionally minimal: we only need chat completion for MVP.
 */

export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  /** When true, the provider should ask the model to return JSON. Best-effort. */
  json?: boolean;
}

export interface ChatResponse {
  content: string;
  /** Identifier for the model that produced the response (best-effort). */
  model: string;
  /** Indicates which provider handled the call ("nvidia", "openai-compatible", "mock"). */
  provider: ProviderName;
}

export type ProviderName = "nvidia" | "openai-compatible" | "mock";

export interface AIProvider {
  name: ProviderName;
  /** Human-readable label for diagnostics/logging. */
  label: string;
  chat(req: ChatRequest): Promise<ChatResponse>;
}

export interface AIConfig {
  provider: ProviderName;
  nvidia?: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
  openaiCompatible?: {
    apiKey: string;
    baseUrl: string;
    model: string;
  };
}
