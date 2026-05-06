/**
 * Local-storage-backed coach conversation history.
 * The interface is DB-ready: a future SupabaseCoachStore can implement the
 * same shape and we swap one import in /coach.
 */

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
  /** Set on assistant messages routed by the rule-based crisis guard. */
  crisisDetected?: boolean;
}

const STORAGE_KEY = "mindful_life_coach_history";
const MAX_MESSAGES = 60;

export interface CoachStore {
  list(): CoachMessage[];
  append(msg: CoachMessage): void;
  clear(): void;
}

class LocalStorageCoachStore implements CoachStore {
  list(): CoachMessage[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(isCoachMessage);
    } catch {
      return [];
    }
  }

  append(msg: CoachMessage): void {
    if (typeof window === "undefined") return;
    const existing = this.list();
    const next = [...existing, msg].slice(-MAX_MESSAGES);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage full or disabled — silently ignore.
    }
  }

  clear(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
}

function isCoachMessage(value: unknown): value is CoachMessage {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    (v.role === "user" || v.role === "assistant") &&
    typeof v.content === "string" &&
    typeof v.createdAt === "number"
  );
}

export const coachStore: CoachStore = new LocalStorageCoachStore();

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
