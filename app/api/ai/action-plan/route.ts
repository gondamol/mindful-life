import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import {
  ACTION_PLAN_SYSTEM_PROMPT,
  CRISIS_PATTERNS,
  CRISIS_REPLY,
} from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/ai/rateLimit";
import { validateActionPlanInput } from "@/lib/ai/validation";

export const runtime = "nodejs";

interface ActionPlanDay {
  day: number;
  theme: string;
  actions: string[];
  reflection: string;
}

interface ActionPlanResponse {
  summary: string;
  days: ActionPlanDay[];
  replacementHabits: string[];
  warnings: string[];
}

export async function POST(req: Request) {
  const limit = rateLimit(`action-plan:${clientKey(req)}`, {
    capacity: 5,
    refillPerSecond: 5 / 60,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateActionPlanInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const input = parsed.value;

  const combinedText = `${input.goal} ${input.biggestStruggle} ${input.currentHabits.join(" ")}`;
  if (CRISIS_PATTERNS.some((re) => re.test(combinedText))) {
    return NextResponse.json({
      crisisDetected: true,
      message: CRISIS_REPLY,
    });
  }

  const provider = getAIProvider();
  const userPayload = JSON.stringify({
    age: input.age,
    screenTime: input.dailyScreenHours,
    goal: input.goal,
    biggestStruggle: input.biggestStruggle,
    currentHabits: input.currentHabits,
  });

  try {
    const completion = await provider.chat({
      messages: [
        { role: "system", content: ACTION_PLAN_SYSTEM_PROMPT },
        {
          role: "user",
          content: `User profile (JSON): ${userPayload}\n\nGenerate the 7-day plan now. Output ONLY the JSON described in the system prompt.`,
        },
      ],
      temperature: 0.55,
      maxTokens: 1400,
      json: true,
    });

    const plan = parsePlanJson(completion.content);
    if (!plan) {
      return NextResponse.json(
        {
          error:
            "The AI returned a response we couldn't parse. Try again, or switch AI_PROVIDER if the issue persists.",
          raw: completion.content.slice(0, 500),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      plan,
      provider: completion.provider,
      model: completion.model,
    });
  } catch (err) {
    console.error("[/api/ai/action-plan] provider error", err);
    return NextResponse.json(
      { error: "AI provider failed. Please try again shortly." },
      { status: 502 }
    );
  }
}

function parsePlanJson(content: string): ActionPlanResponse | null {
  // Strip code fences in case the model added them despite instructions.
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Attempt to find the first JSON object inside the string.
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return null;
    }
  }

  if (!isPlan(parsed)) return null;
  return parsed;
}

function isPlan(value: unknown): value is ActionPlanResponse {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.summary !== "string") return false;
  if (!Array.isArray(v.days) || v.days.length === 0) return false;
  for (const d of v.days) {
    if (typeof d !== "object" || d === null) return false;
    const dd = d as Record<string, unknown>;
    if (typeof dd.day !== "number") return false;
    if (typeof dd.theme !== "string") return false;
    if (!Array.isArray(dd.actions) || !dd.actions.every((a) => typeof a === "string"))
      return false;
    if (typeof dd.reflection !== "string") return false;
  }
  if (
    !Array.isArray(v.replacementHabits) ||
    !v.replacementHabits.every((s) => typeof s === "string")
  )
    return false;
  if (!Array.isArray(v.warnings) || !v.warnings.every((s) => typeof s === "string"))
    return false;
  return true;
}
