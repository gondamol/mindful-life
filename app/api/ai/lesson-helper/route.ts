import { NextResponse } from "next/server";
import { getAIProvider } from "@/lib/ai/provider";
import {
  LESSON_HELPER_QUIZ_PROMPT,
  LESSON_HELPER_REFLECT_PROMPT,
  LESSON_HELPER_SUMMARIZE_PROMPT,
} from "@/lib/ai/prompts";
import { clientKey, rateLimit } from "@/lib/ai/rateLimit";
import { validateLessonHelperInput } from "@/lib/ai/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = rateLimit(`lesson-helper:${clientKey(req)}`, {
    capacity: 10,
    refillPerSecond: 10 / 60,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Slow down a moment, then try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = validateLessonHelperInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { mode, lessonTitle, lessonContent } = parsed.value;

  const systemPrompt =
    mode === "summarize"
      ? LESSON_HELPER_SUMMARIZE_PROMPT
      : mode === "quiz"
      ? LESSON_HELPER_QUIZ_PROMPT
      : LESSON_HELPER_REFLECT_PROMPT;

  const provider = getAIProvider();
  try {
    const completion = await provider.chat({
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Lesson title: ${lessonTitle}\n\nLesson content:\n${lessonContent}`,
        },
      ],
      temperature: mode === "quiz" ? 0.4 : 0.6,
      maxTokens: mode === "quiz" ? 900 : 600,
      json: mode === "quiz",
    });

    if (mode === "quiz") {
      const quiz = parseQuizJson(completion.content);
      if (!quiz) {
        return NextResponse.json(
          {
            error: "Could not parse quiz from AI response. Try again.",
            raw: completion.content.slice(0, 400),
          },
          { status: 502 }
        );
      }
      return NextResponse.json({
        mode,
        quiz,
        provider: completion.provider,
        model: completion.model,
      });
    }

    return NextResponse.json({
      mode,
      text: completion.content,
      provider: completion.provider,
      model: completion.model,
    });
  } catch (err) {
    console.error("[/api/ai/lesson-helper] provider error", err);
    return NextResponse.json(
      { error: "AI helper is temporarily unavailable." },
      { status: 502 }
    );
  }
}

interface QuizQuestion {
  question: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

function parseQuizJson(content: string): { questions: QuizQuestion[] } | null {
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const v = parsed as Record<string, unknown>;
  if (!Array.isArray(v.questions)) return null;
  const questions: QuizQuestion[] = [];
  for (const q of v.questions) {
    if (typeof q !== "object" || q === null) return null;
    const qq = q as Record<string, unknown>;
    if (typeof qq.question !== "string") return null;
    if (
      !Array.isArray(qq.choices) ||
      !qq.choices.every((c) => typeof c === "string") ||
      qq.choices.length < 2
    )
      return null;
    if (typeof qq.correctIndex !== "number") return null;
    if (qq.correctIndex < 0 || qq.correctIndex >= qq.choices.length) return null;
    if (typeof qq.explanation !== "string") return null;
    questions.push({
      question: qq.question,
      choices: qq.choices as string[],
      correctIndex: qq.correctIndex,
      explanation: qq.explanation,
    });
  }
  if (questions.length === 0) return null;
  return { questions };
}
