"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Play, Lock } from "lucide-react";
import { getCourse } from "@/lib/courses";
import { courseProgressStore, lessonsCompleted } from "@/lib/courseProgress";

export default function CoursePage() {
  const params = useParams<{ slug: string }>();
  const course = getCourse(params.slug);
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!course) return;
    setCompleted(lessonsCompleted(courseProgressStore.read(), course.slug));
  }, [course]);

  if (!course) {
    notFound();
  }

  const totalMinutes = course.lessons.reduce((s, l) => s + l.estimatedMinutes, 0);
  const completedCount = course.lessons.filter((l) => completed.has(l.slug)).length;
  const pct = Math.round((completedCount / course.lessons.length) * 100);

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/academy/courses"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to course list"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{course.title}</h1>
            <p className="text-xs text-gray-500 truncate">{course.subtitle}</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <section className="bg-gradient-to-br from-purple-900/30 to-pink-900/20 border border-purple-900/40 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-5xl shrink-0" aria-hidden="true">
              {course.emoji}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-1">{course.title}</h2>
              <p className="text-purple-200/80 mb-3">{course.subtitle}</p>
              <p className="text-gray-300 text-sm leading-relaxed">{course.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                <span>{course.lessons.length} lessons</span>
                <span className="text-gray-600">·</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> ~{totalMinutes} min total
                </span>
                <span className="text-gray-600">·</span>
                <span>{course.level}</span>
                <span className="text-gray-600">·</span>
                <span className="text-green-400">Free</span>
              </div>

              <div className="mt-4">
                <div className="h-1.5 bg-black/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-[11px] text-purple-200/70 mt-1">
                  {completedCount} of {course.lessons.length} lessons complete · {pct}%
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-3 px-1">Lessons</h2>
          <ol className="space-y-2">
            {course.lessons.map((lesson, idx) => {
              const isDone = completed.has(lesson.slug);
              return (
                <li key={lesson.slug}>
                  <Link
                    href={`/academy/courses/${course.slug}/lessons/${lesson.slug}`}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${
                      isDone
                        ? "border-green-900 bg-green-950/30 hover:bg-green-950/40"
                        : "border-gray-800 bg-gray-950 hover:bg-gray-900 hover:border-purple-700"
                    }`}
                  >
                    <div className="shrink-0 mt-0.5">
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-gray-700 text-[11px] text-gray-500 flex items-center justify-center">
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white">{lesson.title}</h3>
                      </div>
                      <p className="text-sm text-gray-400 mt-0.5 leading-snug">
                        {lesson.summary}
                      </p>
                      <div className="text-xs text-gray-500 mt-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {lesson.estimatedMinutes} min
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-gray-600 shrink-0 mt-1" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="text-xs text-gray-500 px-1">
          Progress is stored on this device. We never send course data anywhere unless you sign in.
        </section>
      </main>
    </div>
  );
}
