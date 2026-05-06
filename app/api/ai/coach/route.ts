import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import {
  COACH_SYSTEM_PROMPT,
  CRISIS_PATTERNS,
  CRISIS_REPLY,
} from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/ai/rateLimit";
import { validateCoachInput } from "@/lib/ai/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = rateLimit(`coach:${clientKey(req)}`, {
    capacity: 12,
    refillPerSecond: 12 / 60,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "You're chatting fast! Please pause for a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateCoachInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { message, history = [], context } = parsed.value;

  if (CRISIS_PATTERNS.some((re) => re.test(message))) {
    return NextResponse.json({
      reply: CRISIS_REPLY,
      crisisDetected: true,
      provider: "safety-router",
      model: "rule-based",
    });
  }

  const provider = getAIProvider();
  const messages = [
    { role: "system" as const, content: COACH_SYSTEM_PROMPT },
    ...(context
      ? [
          {
            role: "system" as const,
            content: `User context: ${context.slice(0, 1500)}`,
          },
        ]
      : []),
    ...history.slice(-10),
    { role: "user" as const, content: message },
  ];

  try {
    const completion = await provider.chat({
      messages,
      temperature: 0.7,
      maxTokens: 700,
    });
    return NextResponse.json({
      reply: completion.content,
      crisisDetected: false,
      provider: completion.provider,
      model: completion.model,
    });
  } catch (err) {
    console.error("[/api/ai/coach] provider error", err);
    return NextResponse.json(
      { error: "AI coach is temporarily unavailable. Please try again shortly." },
      { status: 502 }
    );
  }
}
