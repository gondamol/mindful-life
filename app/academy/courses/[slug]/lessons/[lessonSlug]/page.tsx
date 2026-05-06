"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, notFound } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Lightbulb,
  HelpCircle,
  ListChecks,
  Loader2,
} from "lucide-react";
import { LessonContent } from "@/components/LessonContent";
import { getLesson, type QuizQuestion } from "@/lib/courses";
import { courseProgressStore } from "@/lib/courseProgress";

type Tab = "lesson" | "reflect" | "exercise" | "quiz";

export default function LessonPage() {
  const params = useParams<{ slug: string; lessonSlug: string }>();
  const found = getLesson(params.slug, params.lessonSlug);
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("lesson");
  const [isCompleted, setIsCompleted] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    if (!found) return;
    const map = courseProgressStore.read();
    setIsCompleted(Boolean(map[found.course.slug]?.completedLessons[found.lesson.slug]));
  }, [found]);

  if (!found) {
    notFound();
  }

  const { course, lesson, index } = found;
  const next = course.lessons[index + 1] ?? null;
  const prev = course.lessons[index - 1] ?? null;

  function complete(quizScore?: number) {
    courseProgressStore.markLessonComplete(course.slug, lesson.slug, quizScore);
    setIsCompleted(true);
  }

  async function fetchAiSummary() {
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch("/api/ai/lesson-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "summarize",
          lessonTitle: lesson.title,
          lessonContent: lesson.body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || "Could not generate a summary.");
        return;
      }
      setAiSummary(data.text);
    } catch {
      setAiError("Network error.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href={`/academy/courses/${course.slug}`}
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to course"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 truncate">
              {course.title} · Lesson {index + 1} of {course.lessons.length}
            </p>
            <h1 className="text-lg font-bold truncate">{lesson.title}</h1>
          </div>
          {isCompleted && (
            <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" aria-label="Completed" />
          )}
        </div>

        {/* Tabs */}
        <nav className="max-w-3xl mx-auto px-2 pb-2 flex gap-1 overflow-x-auto">
          <TabBtn active={tab === "lesson"} onClick={() => setTab("lesson")} icon={<Sparkles className="w-3.5 h-3.5" />} label="Lesson" />
          <TabBtn active={tab === "reflect"} onClick={() => setTab("reflect")} icon={<Lightbulb className="w-3.5 h-3.5" />} label="Reflect" />
          <TabBtn active={tab === "exercise"} onClick={() => setTab("exercise")} icon={<ListChecks className="w-3.5 h-3.5" />} label="Practice" />
          <TabBtn active={tab === "quiz"} onClick={() => setTab("quiz")} icon={<HelpCircle className="w-3.5 h-3.5" />} label="Quiz" />
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {tab === "lesson" && (
            <motion.section
              key="lesson"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <p className="text-purple-300 text-sm mb-2">Summary</p>
              <p className="text-gray-300 mb-6">{lesson.summary}</p>

              <LessonContent body={lesson.body} />

              <div className="mt-10 pt-6 border-t border-gray-900">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-sm font-semibold text-purple-200">
                    Need a quick recap?
                  </h3>
                  <button
                    onClick={fetchAiSummary}
                    disabled={aiLoading}
                    className="text-xs px-3 py-1.5 rounded-lg bg-purple-900/40 hover:bg-purple-900/60 border border-purple-800 disabled:opacity-50"
                  >
                    {aiLoading ? (
                      <span className="flex items-center gap-1">
                        <Loader2 className="w-3 h-3 animate-spin" /> Thinking…
                      </span>
                    ) : (
                      "Generate AI summary"
                    )}
                  </button>
                </div>
                {aiError && (
                  <p className="text-xs text-red-300">{aiError}</p>
                )}
                {aiSummary && (
                  <div className="text-sm text-gray-300 whitespace-pre-wrap bg-gray-950 border border-gray-800 rounded-xl p-4">
                    {aiSummary}
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {tab === "reflect" && (
            <motion.section
              key="reflect"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              <div className="bg-yellow-950/30 border border-yellow-900/40 rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-yellow-200">
                  <Lightbulb className="w-5 h-5" /> Reflection prompt
                </h2>
                <p className="text-gray-200 leading-relaxed">{lesson.reflectionPrompt}</p>
              </div>
              <p className="text-xs text-gray-500">
                Reflection works best with pen and paper. Don't perform — be honest with yourself.
              </p>
            </motion.section>
          )}

          {tab === "exercise" && (
            <motion.section
              key="exercise"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-blue-950/30 border border-blue-900/40 rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-blue-200">
                  <ListChecks className="w-5 h-5" /> Practice
                </h2>
                <p className="text-gray-200 leading-relaxed">{lesson.exercise}</p>
              </div>
              <p className="text-xs text-gray-500">
                The point is the doing, not the perfection. Aim for "honest" over "complete."
              </p>
            </motion.section>
          )}

          {tab === "quiz" && (
            <Quiz
              key="quiz"
              questions={lesson.quiz}
              onPass={(score) => complete(score)}
            />
          )}
        </AnimatePresence>

        {/* Footer nav */}
        <footer className="mt-10 pt-6 border-t border-gray-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {prev && (
              <Link
                href={`/academy/courses/${course.slug}/lessons/${prev.slug}`}
                className="px-4 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-sm flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> {prev.title}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isCompleted && (
              <button
                onClick={() => complete()}
                className="px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-sm font-medium flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Mark complete
              </button>
            )}
            {next ? (
              <Link
                href={`/academy/courses/${course.slug}/lessons/${next.slug}`}
                className="px-4 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-sm font-medium flex items-center gap-2"
              >
                Next: {next.title} <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href={`/academy/courses/${course.slug}`}
                className="px-4 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 text-sm font-medium flex items-center gap-2"
              >
                Back to course <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-colors ${
        active
          ? "bg-purple-700 text-white"
          : "bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Quiz({
  questions,
  onPass,
}: {
  questions: QuizQuestion[];
  onPass: (score: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    if (!submitted) return 0;
    const correct = questions.reduce(
      (s, q) => s + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    return correct / questions.length;
  }, [answers, questions, submitted]);

  function submit() {
    if (Object.keys(answers).length < questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    setSubmitted(true);
    const pct = questions.reduce(
      (s, q) => s + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    ) / questions.length;
    if (pct >= 0.66) onPass(pct);
  }

  function reset() {
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      <header>
        <h2 className="text-lg font-bold flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-cyan-400" /> Quick check
        </h2>
        <p className="text-xs text-gray-500 mt-0.5">
          Pass with 2 of 3 to mark the lesson complete.
        </p>
      </header>

      {questions.map((q, qi) => {
        const selected = answers[q.id];
        const correct = submitted && selected === q.correctIndex;
        const wrong = submitted && selected !== undefined && selected !== q.correctIndex;
        return (
          <div
            key={q.id}
            className="bg-gray-950 border border-gray-800 rounded-2xl p-4"
          >
            <p className="font-medium mb-3">
              {qi + 1}. {q.question}
            </p>
            <div className="space-y-2">
              {q.choices.map((c, i) => {
                const isSelected = selected === i;
                const showCorrect = submitted && i === q.correctIndex;
                return (
                  <button
                    key={i}
                    onClick={() => !submitted && setAnswers({ ...answers, [q.id]: i })}
                    disabled={submitted}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                      showCorrect
                        ? "border-green-700 bg-green-950/40 text-green-200"
                        : isSelected
                        ? "border-purple-700 bg-purple-950/40 text-purple-100"
                        : "border-gray-800 bg-gray-950 hover:bg-gray-900 text-gray-200"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p
                className={`mt-3 text-xs ${
                  correct ? "text-green-300" : wrong ? "text-red-300" : "text-gray-400"
                }`}
              >
                {correct ? "✓ Correct. " : wrong ? "✗ Not quite. " : ""}
                {q.explanation}
              </p>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {!submitted ? (
          <button
            onClick={submit}
            className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-medium text-sm"
          >
            Check answers
          </button>
        ) : (
          <>
            <p className="text-sm">
              Score: <span className="font-bold">{Math.round(score * 100)}%</span>
              {score >= 0.66 ? (
                <span className="ml-2 text-green-400">Lesson marked complete.</span>
              ) : (
                <span className="ml-2 text-yellow-300">
                  Try again — re-read the lesson and retake the quiz.
                </span>
              )}
            </p>
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm"
            >
              Retake
            </button>
          </>
        )}
      </div>
    </motion.section>
  );
}
