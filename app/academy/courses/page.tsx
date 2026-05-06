"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { COURSES } from "@/lib/courses";
import {
  courseProgressStore,
  percentComplete,
  type CourseProgressMap,
} from "@/lib/courseProgress";

export default function CoursesIndexPage() {
  const [progress, setProgress] = useState<CourseProgressMap>({});

  useEffect(() => {
    setProgress(courseProgressStore.read());
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/academy"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to academy"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-400" />
              Free Courses
            </h1>
            <p className="text-xs text-gray-500">Start anywhere. Finish at your pace.</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <p className="text-gray-400 text-sm">
            All three courses are free and complete. Your progress is stored locally on this device.
          </p>
          <Link
            href="/academy/progress"
            className="text-sm text-purple-300 hover:text-purple-200 underline underline-offset-4"
          >
            See my progress →
          </Link>
        </div>

        <ul className="space-y-4">
          {COURSES.map((course, i) => {
            const pct = percentComplete(progress, course.slug, course.lessons.length);
            const completed = pct === 100;
            return (
              <motion.li
                key={course.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/academy/courses/${course.slug}`}
                  className="block bg-gray-950 hover:bg-gray-900 border border-gray-800 hover:border-purple-700 rounded-2xl p-5 transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <div className="text-4xl shrink-0" aria-hidden="true">
                      {course.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold text-white">{course.title}</h2>
                          <p className="text-sm text-purple-300/80">{course.subtitle}</p>
                        </div>
                        {completed && (
                          <CheckCircle2
                            className="w-6 h-6 text-green-400 shrink-0"
                            aria-label="Completed"
                          />
                        )}
                      </div>
                      <p className="text-sm text-gray-400 mt-2 leading-relaxed">
                        {course.description}
                      </p>
                      <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          {course.lessons.length} lessons
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          ~{course.lessons.reduce((s, l) => s + l.estimatedMinutes, 0)} min
                        </span>
                        <span className="text-gray-600">{course.level}</span>
                      </div>
                      <div className="mt-3">
                        <div className="h-1.5 bg-gray-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-gray-500 mt-1">
                          {pct}% complete
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
