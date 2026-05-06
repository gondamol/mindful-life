/**
 * Habit check-in storage and analytics.
 *
 * Local-storage-backed today, DB-ready tomorrow: any future store (Supabase,
 * Postgres, etc.) just has to implement HabitStore.
 */

export interface HabitCheckIn {
  /** YYYY-MM-DD in the user's local time. */
  date: string;
  screenTimeTargetMinutes?: number;
  screenTimeActualMinutes?: number;
  phoneFreeMorning?: boolean;
  noPhoneBeforeBed?: boolean;
  deepWorkMinutes?: number;
  reading?: boolean;
  meditation?: boolean;
  prayer?: boolean;
  nature?: boolean;
  exercise?: boolean;
  notes?: string;
  /** Local timestamp ms — used as tie-breaker only. */
  updatedAt: number;
}

export interface HabitStreak {
  current: number;
  longest: number;
  /** Date of last successful check-in. */
  lastCheckInDate: string | null;
}

export interface HabitStore {
  list(): HabitCheckIn[];
  get(date: string): HabitCheckIn | null;
  upsert(checkIn: HabitCheckIn): void;
  remove(date: string): void;
  getStreak(): HabitStreak;
}

const STORAGE_KEY = "mindful_life_habit_checkins";

function todayLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(date: string, delta: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

class LocalStorageHabitStore implements HabitStore {
  private read(): Record<string, HabitCheckIn> {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
      return parsed as Record<string, HabitCheckIn>;
    } catch {
      return {};
    }
  }

  private write(data: Record<string, HabitCheckIn>): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }

  list(): HabitCheckIn[] {
    const data = this.read();
    return Object.values(data).sort((a, b) => (a.date < b.date ? -1 : 1));
  }

  get(date: string): HabitCheckIn | null {
    return this.read()[date] ?? null;
  }

  upsert(checkIn: HabitCheckIn): void {
    const data = this.read();
    data[checkIn.date] = { ...checkIn, updatedAt: Date.now() };
    this.write(data);
  }

  remove(date: string): void {
    const data = this.read();
    delete data[date];
    this.write(data);
  }

  getStreak(): HabitStreak {
    const data = this.read();
    const dates = Object.keys(data).sort(); // ascending
    if (dates.length === 0) return { current: 0, longest: 0, lastCheckInDate: null };

    // longest run of consecutive dates anywhere
    let longest = 1;
    let run = 1;
    for (let i = 1; i < dates.length; i++) {
      if (dates[i] === addDays(dates[i - 1], 1)) {
        run += 1;
        longest = Math.max(longest, run);
      } else {
        run = 1;
      }
    }

    // current run: walk back from today (or yesterday if today not done)
    const today = todayLocal();
    const yesterday = addDays(today, -1);
    let current = 0;
    let cursor = data[today] ? today : data[yesterday] ? yesterday : null;
    while (cursor && data[cursor]) {
      current += 1;
      cursor = addDays(cursor, -1);
    }

    return {
      current,
      longest,
      lastCheckInDate: dates[dates.length - 1],
    };
  }
}

export const habitStore: HabitStore = new LocalStorageHabitStore();

/** Helpers exported for UI code. */
export const habitDate = {
  today: todayLocal,
  addDays,
};

/** Build the last N dates as YYYY-MM-DD, ending today. */
export function recentDates(n: number): string[] {
  const today = todayLocal();
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(today, -i));
  return out;
}

/** Coarse "did the user actually engage today" check. */
export function isMeaningful(checkIn: HabitCheckIn | null): boolean {
  if (!checkIn) return false;
  return Boolean(
    checkIn.phoneFreeMorning ||
      checkIn.noPhoneBeforeBed ||
      (checkIn.deepWorkMinutes ?? 0) > 0 ||
      (checkIn.screenTimeActualMinutes ?? -1) >= 0 ||
      checkIn.reading ||
      checkIn.meditation ||
      checkIn.prayer ||
      checkIn.nature ||
      checkIn.exercise ||
      (checkIn.notes && checkIn.notes.trim().length > 0)
  );
}
