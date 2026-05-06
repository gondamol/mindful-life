"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Trophy, RotateCcw } from "lucide-react";
import { COURSES } from "@/lib/courses";
import { courseProgressStore, type CourseProgressMap } from "@/lib/courseProgress";

export default function ProgressPage() {
  const [map, setMap] = useState<CourseProgressMap>({});

  useEffect(() => {
    setMap(courseProgressStore.read());
  }, []);

  const totalLessons = COURSES.reduce((s, c) => s + c.lessons.length, 0);
  const totalDone = COURSES.reduce(
    (s, c) => s + Object.keys(map[c.slug]?.completedLessons ?? {}).length,
    0
  );
  const overall = totalLessons > 0 ? Math.round((totalDone / totalLessons) * 100) : 0;

  function resetCourse(slug: string) {
    if (!confirm(`Reset progress for "${slug}"? This is local-only and cannot be undone.`)) return;
    courseProgressStore.reset(slug);
    setMap(courseProgressStore.read());
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/academy/courses"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to courses"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" /> Your Progress
            </h1>
            <p className="text-xs text-gray-500">Stored on this device only.</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <section className="bg-gradient-to-br from-yellow-900/30 to-orange-900/20 border border-yellow-900/40 rounded-2xl p-5">
          <p className="text-sm text-yellow-200/80">Overall</p>
          <div className="flex items-baseline gap-3">
            <p className="text-4xl font-bold">{overall}%</p>
            <p className="text-sm text-gray-400">
              {totalDone} of {totalLessons} lessons complete
            </p>
          </div>
          <div className="mt-3 h-2 bg-black/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 to-orange-500"
              style={{ width: `${overall}%` }}
            />
          </div>
        </section>

        <section className="space-y-4">
          {COURSES.map((course) => {
            const done = course.lessons.filter(
              (l) => map[course.slug]?.completedLessons[l.slug]
            );
            const pct = Math.round((done.length / course.lessons.length) * 100);
            return (
              <article
                key={course.slug}
                className="bg-gray-950 border border-gray-800 rounded-2xl p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="text-3xl shrink-0" aria-hidden="true">
                    {course.emoji}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/academy/courses/${course.slug}`}
                        className="text-base font-bold hover:text-purple-300"
                      >
                        {course.title}
                      </Link>
                      {done.length > 0 && (
                        <button
                          onClick={() => resetCourse(course.slug)}
                          className="text-xs text-gray-500 hover:text-red-300 flex items-center gap-1"
                          aria-label={`Reset progress for ${course.title}`}
                        >
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {done.length} of {course.lessons.length} lessons · {pct}%
                    </p>
                    <div className="mt-2 h-1.5 bg-gray-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <ul className="mt-3 space-y-1 text-xs">
                      {course.lessons.map((l, idx) => {
                        const entry = map[course.slug]?.completedLessons[l.slug];
                        return (
                          <li key={l.slug} className="flex items-center gap-2">
                            <span
                              className={`inline-flex w-4 h-4 rounded-full border items-center justify-center text-[10px] ${
                                entry
                                  ? "bg-green-700 border-green-600 text-white"
                                  : "border-gray-700 text-gray-500"
                              }`}
                            >
                              {entry ? "✓" : idx + 1}
                            </span>
                            <Link
                              href={`/academy/courses/${course.slug}/lessons/${l.slug}`}
                              className={`hover:underline ${
                                entry ? "text-gray-300" : "text-gray-400"
                              }`}
                            >
                              {l.title}
                            </Link>
                            {entry?.quizScore !== undefined && (
                              <span className="text-gray-500">
                                · quiz {Math.round(entry.quizScore * 100)}%
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <p className="text-xs text-gray-500 text-center">
          Sign-in is coming. For now, your progress lives on this device — clearing browser data
          will reset it.
        </p>
      </main>
    </div>
  );
}
