/**
 * Generic OpenAI-compatible chat completion client.
 * Used by both the NVIDIA NIM provider (which exposes an OpenAI-compatible API)
 * and any future provider that follows the same shape (Together, Groq, Fireworks,
 * a self-hosted vLLM endpoint, OpenAI itself, etc.).
 */

import type {
  AIProvider,
  ChatRequest,
  ChatResponse,
  ProviderName,
} from "./types";

interface OpenAIChatChoice {
  message?: { role: string; content: string };
  finish_reason?: string;
}

interface OpenAIChatPayload {
  choices?: OpenAIChatChoice[];
  model?: string;
  error?: { message?: string };
}

interface OpenAICompatibleProviderOptions {
  apiKey: string;
  baseUrl: string;
  model: string;
  /** Provider name to stamp on responses. */
  name: ProviderName;
  label: string;
}

export function createOpenAICompatibleProvider(
  opts: OpenAICompatibleProviderOptions
): AIProvider {
  const { apiKey, baseUrl, model, name, label } = opts;

  return {
    name,
    label,
    async chat(req: ChatRequest): Promise<ChatResponse> {
      const url = baseUrl.replace(/\/+$/, "") + "/chat/completions";
      const body: Record<string, unknown> = {
        model,
        messages: req.messages,
        temperature: req.temperature ?? 0.6,
        max_tokens: req.maxTokens ?? 800,
        stream: false,
      };

      // Best-effort JSON-mode hint. Some providers require response_format,
      // others ignore it. We rely on prompt-level constraints regardless.
      if (req.json) {
        body.response_format = { type: "json_object" };
      }

      let res: Response;
      try {
        res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(body),
        });
      } catch (err) {
        throw new AIProviderError(
          `${label}: network error contacting ${baseUrl}`,
          { cause: err }
        );
      }

      const text = await res.text();
      let payload: OpenAIChatPayload;
      try {
        payload = JSON.parse(text) as OpenAIChatPayload;
      } catch {
        throw new AIProviderError(
          `${label}: non-JSON response (status ${res.status}): ${text.slice(0, 200)}`
        );
      }

      if (!res.ok) {
        const msg = payload.error?.message || `HTTP ${res.status}`;
        throw new AIProviderError(`${label}: ${msg}`);
      }

      const content = payload.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new AIProviderError(`${label}: empty response from model`);
      }

      return {
        content,
        model: payload.model || model,
        provider: name,
      };
    },
  };
}

export class AIProviderError extends Error {
  constructor(message: string, opts?: ErrorOptions) {
    super(message, opts);
    this.name = "AIProviderError";
  }
}
