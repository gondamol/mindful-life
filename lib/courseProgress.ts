/**
 * Local-storage-backed course progress.
 *
 * Schema:
 *   {
 *     [courseSlug]: {
 *       completedLessons: { [lessonSlug]: { completedAt: number; quizScore?: number } };
 *       lastVisitedAt: number;
 *     }
 *   }
 */

export interface LessonProgress {
  completedAt: number;
  quizScore?: number; // 0..1
}

export interface CourseProgress {
  completedLessons: Record<string, LessonProgress>;
  lastVisitedAt: number;
}

export interface CourseProgressMap {
  [courseSlug: string]: CourseProgress;
}

const STORAGE_KEY = "mindful_life_course_progress";

export interface CourseProgressStore {
  read(): CourseProgressMap;
  markLessonComplete(courseSlug: string, lessonSlug: string, quizScore?: number): void;
  unmarkLesson(courseSlug: string, lessonSlug: string): void;
  touch(courseSlug: string): void;
  reset(courseSlug?: string): void;
}

class LocalStorageCourseProgressStore implements CourseProgressStore {
  read(): CourseProgressMap {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
      return parsed as CourseProgressMap;
    } catch {
      return {};
    }
  }

  private write(map: CourseProgressMap): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      /* ignore */
    }
  }

  markLessonComplete(courseSlug: string, lessonSlug: string, quizScore?: number): void {
    const map = this.read();
    const course = map[courseSlug] ?? { completedLessons: {}, lastVisitedAt: Date.now() };
    course.completedLessons[lessonSlug] = {
      completedAt: Date.now(),
      ...(quizScore !== undefined ? { quizScore } : {}),
    };
    course.lastVisitedAt = Date.now();
    map[courseSlug] = course;
    this.write(map);
  }

  unmarkLesson(courseSlug: string, lessonSlug: string): void {
    const map = this.read();
    if (!map[courseSlug]) return;
    delete map[courseSlug].completedLessons[lessonSlug];
    map[courseSlug].lastVisitedAt = Date.now();
    this.write(map);
  }

  touch(courseSlug: string): void {
    const map = this.read();
    const course = map[courseSlug] ?? { completedLessons: {}, lastVisitedAt: Date.now() };
    course.lastVisitedAt = Date.now();
    map[courseSlug] = course;
    this.write(map);
  }

  reset(courseSlug?: string): void {
    if (typeof window === "undefined") return;
    if (!courseSlug) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      return;
    }
    const map = this.read();
    delete map[courseSlug];
    this.write(map);
  }
}

export const courseProgressStore: CourseProgressStore = new LocalStorageCourseProgressStore();

export function lessonsCompleted(map: CourseProgressMap, courseSlug: string): Set<string> {
  return new Set(Object.keys(map[courseSlug]?.completedLessons ?? {}));
}

export function percentComplete(map: CourseProgressMap, courseSlug: string, total: number): number {
  if (total <= 0) return 0;
  const done = Object.keys(map[courseSlug]?.completedLessons ?? {}).length;
  return Math.min(100, Math.round((done / total) * 100));
}
