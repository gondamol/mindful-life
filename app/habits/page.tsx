"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Flame,
  CheckCircle2,
  Circle,
  Save,
  Sparkles,
  Sun,
  Moon,
  Brain,
  BookOpen,
  Trees,
  Dumbbell,
  HandHeart,
} from "lucide-react";
import {
  habitStore,
  habitDate,
  recentDates,
  isMeaningful,
  type HabitCheckIn,
  type HabitStreak,
} from "@/lib/habits";

const EMPTY: HabitCheckIn = {
  date: "",
  updatedAt: 0,
  screenTimeTargetMinutes: undefined,
  screenTimeActualMinutes: undefined,
  phoneFreeMorning: false,
  noPhoneBeforeBed: false,
  deepWorkMinutes: 0,
  reading: false,
  meditation: false,
  prayer: false,
  nature: false,
  exercise: false,
  notes: "",
};

export default function HabitsPage() {
  const today = habitDate.today();
  const [form, setForm] = useState<HabitCheckIn>({ ...EMPTY, date: today });
  const [streak, setStreak] = useState<HabitStreak>({
    current: 0,
    longest: 0,
    lastCheckInDate: null,
  });
  const [recent, setRecent] = useState<HabitCheckIn[]>([]);
  const [saved, setSaved] = useState(false);

  function refresh() {
    const list = habitStore.list();
    setRecent(list);
    setStreak(habitStore.getStreak());
    const todayEntry = list.find((c) => c.date === today);
    if (todayEntry) setForm(todayEntry);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recentByDate = useMemo(() => {
    const map = new Map<string, HabitCheckIn>();
    for (const c of recent) map.set(c.date, c);
    return map;
  }, [recent]);

  const last7 = recentDates(7);

  function update<K extends keyof HabitCheckIn>(key: K, value: HabitCheckIn[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function toggle(key: keyof HabitCheckIn) {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
    setSaved(false);
  }

  function save() {
    const payload: HabitCheckIn = { ...form, date: today, updatedAt: Date.now() };
    habitStore.upsert(payload);
    refresh();
    setSaved(true);
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-lg font-bold">Daily Habits</h1>
            <p className="text-xs text-gray-500">Honest beats perfect.</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Streak summary */}
        <section className="bg-gradient-to-br from-orange-900/30 to-red-900/20 border border-orange-900/50 rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-orange-500/20 flex items-center justify-center">
              <Flame className="w-8 h-8 text-orange-400" />
            </div>
            <div className="flex-1">
              <div className="text-3xl font-bold">
                {streak.current}{" "}
                <span className="text-base font-normal text-orange-300">
                  {streak.current === 1 ? "day" : "days"} streak
                </span>
              </div>
              <p className="text-sm text-orange-200/80">
                Longest: {streak.longest} {streak.longest === 1 ? "day" : "days"}
                {streak.lastCheckInDate && ` · Last: ${streak.lastCheckInDate}`}
              </p>
            </div>
          </div>

          {/* Last 7 days strip */}
          <div className="mt-5 grid grid-cols-7 gap-1.5">
            {last7.map((date) => {
              const entry = recentByDate.get(date);
              const done = isMeaningful(entry ?? null);
              const label = date.slice(5);
              return (
                <div
                  key={date}
                  className={`rounded-lg text-center py-2 text-[11px] ${
                    done
                      ? "bg-green-600/30 text-green-200 border border-green-700"
                      : "bg-gray-900 text-gray-500 border border-gray-800"
                  } ${date === today ? "ring-2 ring-orange-500" : ""}`}
                  title={date}
                >
                  <div className="font-medium">{label}</div>
                  <div className="text-base mt-0.5">{done ? "✓" : "·"}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Today's check-in */}
        <section className="bg-gray-950 border border-gray-800 rounded-2xl p-5 space-y-5">
          <header>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Today — {today}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Fill what's true. Skip what doesn't apply.
            </p>
          </header>

          {/* Screen time */}
          <div className="grid sm:grid-cols-2 gap-3">
            <NumberField
              label="Target screen time (min)"
              value={form.screenTimeTargetMinutes}
              onChange={(v) => update("screenTimeTargetMinutes", v)}
              placeholder="e.g. 120"
            />
            <NumberField
              label="Actual screen time (min)"
              value={form.screenTimeActualMinutes}
              onChange={(v) => update("screenTimeActualMinutes", v)}
              placeholder="e.g. 180"
            />
          </div>

          {/* Toggles */}
          <div className="grid sm:grid-cols-2 gap-2">
            <Toggle
              icon={<Sun className="w-5 h-5 text-yellow-300" />}
              label="Phone-free first 30 min"
              checked={!!form.phoneFreeMorning}
              onChange={() => toggle("phoneFreeMorning")}
            />
            <Toggle
              icon={<Moon className="w-5 h-5 text-indigo-300" />}
              label="No phone before bed"
              checked={!!form.noPhoneBeforeBed}
              onChange={() => toggle("noPhoneBeforeBed")}
            />
          </div>

          {/* Deep work */}
          <NumberField
            label="Deep work (minutes today)"
            value={form.deepWorkMinutes}
            onChange={(v) => update("deepWorkMinutes", v)}
            placeholder="e.g. 50"
            icon={<Brain className="w-4 h-4 text-cyan-300" />}
          />

          {/* Optional categories */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <Toggle
              icon={<BookOpen className="w-4 h-4 text-amber-300" />}
              label="Reading"
              checked={!!form.reading}
              onChange={() => toggle("reading")}
              compact
            />
            <Toggle
              icon={<Sparkles className="w-4 h-4 text-purple-300" />}
              label="Meditation"
              checked={!!form.meditation}
              onChange={() => toggle("meditation")}
              compact
            />
            <Toggle
              icon={<HandHeart className="w-4 h-4 text-pink-300" />}
              label="Prayer"
              checked={!!form.prayer}
              onChange={() => toggle("prayer")}
              compact
            />
            <Toggle
              icon={<Trees className="w-4 h-4 text-green-300" />}
              label="Nature"
              checked={!!form.nature}
              onChange={() => toggle("nature")}
              compact
            />
            <Toggle
              icon={<Dumbbell className="w-4 h-4 text-red-300" />}
              label="Exercise"
              checked={!!form.exercise}
              onChange={() => toggle("exercise")}
              compact
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Notes for today (optional)
            </label>
            <textarea
              value={form.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              placeholder="What worked today? Where did you slip? What's the one thing to keep tomorrow?"
              className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-600"
            />
          </div>

          {/* Save */}
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              {saved ? (
                <span className="text-green-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Saved locally
                </span>
              ) : (
                "Saved on your device only."
              )}
            </p>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={save}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium px-5 py-2.5 rounded-lg flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save check-in
            </motion.button>
          </div>
        </section>

        {/* Recent entries */}
        {recent.length > 0 && (
          <section className="bg-gray-950 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-lg font-bold mb-3">Recent check-ins</h2>
            <ul className="divide-y divide-gray-900">
              {recent.slice().reverse().slice(0, 7).map((c) => (
                <li key={c.date} className="py-3 flex items-start gap-3">
                  <CheckCircle2
                    className={`w-5 h-5 mt-0.5 ${
                      isMeaningful(c) ? "text-green-400" : "text-gray-700"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{c.date}</div>
                    <div className="text-xs text-gray-500">
                      {c.screenTimeActualMinutes !== undefined &&
                        `Screen ${c.screenTimeActualMinutes}m · `}
                      {c.deepWorkMinutes ? `Deep work ${c.deepWorkMinutes}m · ` : ""}
                      {[
                        c.phoneFreeMorning && "phone-free AM",
                        c.noPhoneBeforeBed && "no-phone PM",
                        c.reading && "read",
                        c.meditation && "med",
                        c.prayer && "prayer",
                        c.nature && "nature",
                        c.exercise && "exercise",
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  placeholder,
  icon,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="text-xs text-gray-400 mb-1 flex items-center gap-1.5">
        {icon}
        {label}
      </div>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={1440}
        value={value === undefined || Number.isNaN(value) ? "" : value}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "") onChange(undefined);
          else {
            const n = Number(v);
            onChange(Number.isFinite(n) ? n : undefined);
          }
        }}
        placeholder={placeholder}
        className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
      />
    </label>
  );
}

function Toggle({
  icon,
  label,
  checked,
  onChange,
  compact = false,
}: {
  icon?: React.ReactNode;
  label: string;
  checked: boolean;
  onChange: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex items-center gap-2 rounded-lg border transition-colors text-left ${
        compact ? "px-2.5 py-2 text-xs" : "px-3 py-2.5 text-sm"
      } ${
        checked
          ? "border-green-700 bg-green-900/20 text-green-200"
          : "border-gray-800 bg-gray-900 text-gray-300 hover:border-gray-700"
      }`}
    >
      {checked ? (
        <CheckCircle2 className={compact ? "w-4 h-4 text-green-400" : "w-5 h-5 text-green-400"} />
      ) : (
        <Circle className={compact ? "w-4 h-4 text-gray-600" : "w-5 h-5 text-gray-600"} />
      )}
      {icon}
      <span className="flex-1">{label}</span>
    </button>
  );
}
