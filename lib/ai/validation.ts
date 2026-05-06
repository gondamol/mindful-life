/**
 * Lightweight validators. We deliberately do not pull in Zod for the MVP
 * because the existing codebase has no schema lib and the shapes are tiny.
 */

export type Validator<T> = (input: unknown) => { ok: true; value: T } | { ok: false; error: string };

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function asString(value: unknown, max = 4000): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > max) return null;
  return trimmed;
}

function asOptionalString(value: unknown, max = 4000): string | undefined {
  if (value === undefined || value === null) return undefined;
  const s = asString(value, max);
  return s ?? undefined;
}

function asNumber(value: unknown, min: number, max: number): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  if (n < min || n > max) return null;
  return n;
}

function asStringArray(value: unknown, maxItems = 20, maxLen = 200): string[] | null {
  if (!Array.isArray(value)) return null;
  if (value.length > maxItems) return null;
  const out: string[] = [];
  for (const v of value) {
    const s = asString(v, maxLen);
    if (!s) return null;
    out.push(s);
  }
  return out;
}

// ----- /api/ai/action-plan -----

export interface ActionPlanInput {
  age: number;
  dailyScreenHours: number;
  goal: string;
  biggestStruggle: string;
  currentHabits: string[];
}

export const validateActionPlanInput: Validator<ActionPlanInput> = (input) => {
  if (!isObj(input)) return { ok: false, error: "Body must be an object." };

  const age = asNumber(input.age, 5, 120);
  if (age === null) return { ok: false, error: "age must be a number between 5 and 120." };

  const dailyScreenHours = asNumber(input.dailyScreenHours, 0, 24);
  if (dailyScreenHours === null)
    return { ok: false, error: "dailyScreenHours must be between 0 and 24." };

  const goal = asString(input.goal, 500);
  if (!goal) return { ok: false, error: "goal is required (max 500 chars)." };

  const biggestStruggle = asString(input.biggestStruggle, 200);
  if (!biggestStruggle) return { ok: false, error: "biggestStruggle is required." };

  const currentHabits = asStringArray(input.currentHabits ?? [], 30, 200);
  if (currentHabits === null)
    return { ok: false, error: "currentHabits must be an array of short strings." };

  return {
    ok: true,
    value: { age, dailyScreenHours, goal, biggestStruggle, currentHabits },
  };
};

// ----- /api/ai/coach -----

export interface CoachInput {
  message: string;
  history?: { role: "user" | "assistant"; content: string }[];
  context?: string;
}

export const validateCoachInput: Validator<CoachInput> = (input) => {
  if (!isObj(input)) return { ok: false, error: "Body must be an object." };

  const message = asString(input.message, 2000);
  if (!message) return { ok: false, error: "message is required (max 2000 chars)." };

  let history: CoachInput["history"];
  if (input.history !== undefined) {
    if (!Array.isArray(input.history)) return { ok: false, error: "history must be an array." };
    if (input.history.length > 20)
      return { ok: false, error: "history must contain at most 20 messages." };
    history = [];
    for (const entry of input.history) {
      if (!isObj(entry)) return { ok: false, error: "history entries must be objects." };
      const role = entry.role;
      if (role !== "user" && role !== "assistant")
        return { ok: false, error: "history role must be 'user' or 'assistant'." };
      const content = asString(entry.content, 4000);
      if (!content) return { ok: false, error: "history entries must have non-empty content." };
      history.push({ role, content });
    }
  }

  const context = asOptionalString(input.context, 4000);
  return { ok: true, value: { message, history, context } };
};

// ----- /api/ai/lesson-helper -----

export type LessonHelperMode = "summarize" | "quiz" | "reflect";

export interface LessonHelperInput {
  mode: LessonHelperMode;
  lessonTitle: string;
  lessonContent: string;
}

export const validateLessonHelperInput: Validator<LessonHelperInput> = (input) => {
  if (!isObj(input)) return { ok: false, error: "Body must be an object." };

  const mode = input.mode;
  if (mode !== "summarize" && mode !== "quiz" && mode !== "reflect") {
    return { ok: false, error: "mode must be 'summarize', 'quiz', or 'reflect'." };
  }

  const lessonTitle = asString(input.lessonTitle, 200);
  if (!lessonTitle) return { ok: false, error: "lessonTitle is required." };

  const lessonContent = asString(input.lessonContent, 12000);
  if (!lessonContent) return { ok: false, error: "lessonContent is required." };

  return { ok: true, value: { mode, lessonTitle, lessonContent } };
};

// ----- /api/ai/ebook-outline -----

export interface EbookOutlineInput {
  topic: string;
  audience?: string;
  tone?: string;
}

export const validateEbookOutlineInput: Validator<EbookOutlineInput> = (input) => {
  if (!isObj(input)) return { ok: false, error: "Body must be an object." };
  const topic = asString(input.topic, 300);
  if (!topic) return { ok: false, error: "topic is required." };
  const audience = asOptionalString(input.audience, 300);
  const tone = asOptionalString(input.tone, 200);
  return { ok: true, value: { topic, audience, tone } };
};
