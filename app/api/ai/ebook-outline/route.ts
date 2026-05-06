import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import { EBOOK_OUTLINE_PROMPT } from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/ai/rateLimit";
import { validateEbookOutlineInput } from "@/lib/ai/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = rateLimit(`ebook-outline:${clientKey(req)}`, {
    capacity: 3,
    refillPerSecond: 3 / 60,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Outline generation is rate limited. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateEbookOutlineInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { topic, audience, tone } = parsed.value;

  const provider = getAIProvider();

  try {
    const completion = await provider.chat({
      messages: [
        { role: "system", content: EBOOK_OUTLINE_PROMPT },
        {
          role: "user",
          content: JSON.stringify({ topic, audience, tone }),
        },
      ],
      temperature: 0.65,
      maxTokens: 1600,
      json: true,
    });

    const outline = parseOutlineJson(completion.content);
    if (!outline) {
      return NextResponse.json(
        {
          error: "AI returned an outline we couldn't parse. Try again.",
          raw: completion.content.slice(0, 500),
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      outline,
      provider: completion.provider,
      model: completion.model,
    });
  } catch (err) {
    console.error("[/api/ai/ebook-outline] provider error", err);
    return NextResponse.json(
      { error: "AI provider is temporarily unavailable." },
      { status: 502 }
    );
  }
}

interface EbookChapter {
  number: number;
  title: string;
  summary: string;
  keyIdeas: string[];
}

interface EbookOutline {
  title: string;
  subtitle: string;
  audience: string;
  promise: string;
  chapters: EbookChapter[];
}

function parseOutlineJson(content: string): EbookOutline | null {
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      parsed = JSON.parse(m[0]);
    } catch {
      return null;
    }
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const v = parsed as Record<string, unknown>;
  if (
    typeof v.title !== "string" ||
    typeof v.subtitle !== "string" ||
    typeof v.audience !== "string" ||
    typeof v.promise !== "string" ||
    !Array.isArray(v.chapters)
  )
    return null;
  const chapters: EbookChapter[] = [];
  for (const c of v.chapters) {
    if (typeof c !== "object" || c === null) return null;
    const cc = c as Record<string, unknown>;
    if (
      typeof cc.number !== "number" ||
      typeof cc.title !== "string" ||
      typeof cc.summary !== "string" ||
      !Array.isArray(cc.keyIdeas) ||
      !cc.keyIdeas.every((x) => typeof x === "string")
    )
      return null;
    chapters.push({
      number: cc.number,
      title: cc.title,
      summary: cc.summary,
      keyIdeas: cc.keyIdeas as string[],
    });
  }
  return {
    title: v.title,
    subtitle: v.subtitle,
    audience: v.audience,
    promise: v.promise,
    chapters,
  };
}
