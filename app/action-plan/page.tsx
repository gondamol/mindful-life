"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Lightbulb,
  Target,
  Bell,
  Smartphone,
  Sparkles,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { LIFE_EXPECTANCY } from "@/lib/calculations";

interface AssessmentStats {
  age: number;
  dailyScreenHours: number;
  screenTimeMonths: number;
  screenTimePercentage: number;
  actualFreeTimeMonths: number;
}

interface ActionPlanDay {
  day: number;
  theme: string;
  actions: string[];
  reflection: string;
}

interface ActionPlan {
  summary: string;
  days: ActionPlanDay[];
  replacementHabits: string[];
  warnings: string[];
}

const STRUGGLE_OPTIONS = [
  "Doomscrolling at night",
  "TikTok / short videos",
  "YouTube / streaming",
  "Instagram",
  "X / Twitter",
  "WhatsApp / messaging overload",
  "Gaming",
  "Work distraction",
  "Loneliness without social media",
  "General phone addiction",
] as const;

const HABIT_OPTIONS = [
  "Phone in bedroom overnight",
  "Check phone within 5 min of waking",
  "Eat with phone on the table",
  "Use phone in the bathroom",
  "Scroll while watching TV",
  "Sleep with notifications on",
  "Skip exercise often",
  "Skip reading for weeks",
  "Don't journal",
] as const;

export default function ActionPlanPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AssessmentStats | null>(null);

  // AI plan generation form
  const [goal, setGoal] = useState("");
  const [biggestStruggle, setBiggestStruggle] = useState<string>(STRUGGLE_OPTIONS[0]);
  const [habits, setHabits] = useState<Set<string>>(new Set());
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState<ActionPlan | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);
  const [crisisMessage, setCrisisMessage] = useState<string | null>(null);

  // Email subscribe (kept as secondary action)
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    const data = sessionStorage.getItem("lifeData");
    if (!data) {
      router.push("/");
      return;
    }
    try {
      const parsed = JSON.parse(data);
      const age: number = parsed.age;
      const dailyScreenHours: number =
        (parsed.dailyScreenHours ?? 0) + (parsed.dailyScreenMinutes ?? 0) / 60;
      const yearsLeft = Math.max(0, LIFE_EXPECTANCY - age);
      const totalMonths = yearsLeft * 12;
      const screenTimeMonths = Math.round((dailyScreenHours / 24) * totalMonths);
      const freeTimeMonths = Math.max(1, Math.round(totalMonths * (2.5 / 24)));
      const screenTimePercentage = Math.round((screenTimeMonths / freeTimeMonths) * 100);
      const actualFreeTimeMonths = Math.max(0, freeTimeMonths - screenTimeMonths);
      setStats({
        age,
        dailyScreenHours,
        screenTimeMonths,
        screenTimePercentage,
        actualFreeTimeMonths,
      });
    } catch {
      router.push("/");
    }
  }, [router]);

  function toggleHabit(h: string) {
    const next = new Set(habits);
    if (next.has(h)) next.delete(h);
    else next.add(h);
    setHabits(next);
  }

  async function generatePlan(e: React.FormEvent) {
    e.preventDefault();
    if (!stats) return;
    if (!goal.trim()) {
      setPlanError("Please share your personal goal first — even a sentence helps.");
      return;
    }

    setGenerating(true);
    setPlanError(null);
    setCrisisMessage(null);

    try {
      const res = await fetch("/api/ai/action-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: stats.age,
          dailyScreenHours: stats.dailyScreenHours,
          goal: goal.trim(),
          biggestStruggle,
          currentHabits: Array.from(habits),
        }),
      });

      const data = await res.json();
      if (data?.crisisDetected) {
        setCrisisMessage(data.message);
        return;
      }
      if (!res.ok) {
        setPlanError(data?.error || "Something went wrong generating your plan.");
        return;
      }

      setPlan(data.plan);
      try {
        localStorage.setItem(
          "mindful_life_last_plan",
          JSON.stringify({ generatedAt: Date.now(), plan: data.plan })
        );
      } catch {
        /* ignore */
      }
    } catch {
      setPlanError("Network error. Try again in a moment.");
    } finally {
      setGenerating(false);
    }
  }

  async function subscribeEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !stats) return;
    setEmailLoading(true);
    try {
      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          subscriptionType: "action_plan",
          source: "action-plan",
          metadata: stats,
        }),
      });
      setSubmittedEmail(true);
    } catch {
      setSubmittedEmail(true);
    } finally {
      setEmailLoading(false);
    }
  }

  const evergreenStrategies = [
    {
      icon: Target,
      title: "Set non-negotiable rules",
      description: "Vague intentions fail. Specific rules survive.",
      examples: [
        "No phones in the bedroom, ever.",
        "Make one daily meal screen-free.",
        "Phone goes off after 8pm.",
      ],
      color: "text-blue-400",
    },
    {
      icon: Smartphone,
      title: "Make the worst apps harder to use",
      description: "Friction beats willpower.",
      examples: [
        "Delete from phone, keep on laptop.",
        "Move social apps off the home screen.",
        "Log out so you have to type the password.",
      ],
      color: "text-red-400",
    },
    {
      icon: Bell,
      title: "Turn off non-essential notifications",
      description: "Ask: 'Would I want a knock on my door for this?'",
      examples: [
        "If no, turn it off.",
        "Keep only calls and one messaging app.",
        "Check messages on your schedule.",
      ],
      color: "text-yellow-400",
    },
    {
      icon: Lightbulb,
      title: "Enable grayscale",
      description: "Color is a major source of compulsion. Removing it weakens the pull.",
      examples: [
        "Search 'grayscale' in phone settings.",
        "Some phones have it under accessibility.",
        "Toggle on; the world doesn't end.",
      ],
      color: "text-purple-400",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white p-4 py-12">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Your Action Plan</h1>
          <p className="text-lg text-gray-400">
            A personalized 7-day plan, plus the evergreen strategies that work for everyone.
          </p>
        </motion.div>

        {/* AI Plan Generator */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-950/50 to-blue-950/30 border border-purple-900/40 rounded-2xl p-6 mb-8"
        >
          <header className="mb-5">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-400" /> Generate my 7-day plan
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              We'll use your assessment plus three quick details to write a plan that's about your
              life, not a generic checklist.
            </p>
          </header>

          {!plan && !crisisMessage && (
            <form onSubmit={generatePlan} className="space-y-5">
              <div>
                <label className="block text-sm text-gray-300 mb-1.5" htmlFor="goal">
                  My goal in one sentence
                </label>
                <input
                  id="goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Stop scrolling in bed and read 1 hour at night"
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-600"
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1.5" htmlFor="struggle">
                  My biggest struggle right now
                </label>
                <select
                  id="struggle"
                  value={biggestStruggle}
                  onChange={(e) => setBiggestStruggle(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500"
                >
                  {STRUGGLE_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-sm text-gray-300 mb-2">Honest current habits (tap any that apply)</p>
                <div className="flex flex-wrap gap-2">
                  {HABIT_OPTIONS.map((h) => {
                    const on = habits.has(h);
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => toggleHabit(h)}
                        className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                          on
                            ? "border-purple-600 bg-purple-900/40 text-purple-100"
                            : "border-gray-800 bg-gray-900 text-gray-300 hover:border-gray-700"
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>

              {planError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-900/60 bg-red-900/20 text-red-200 text-sm px-4 py-3"
                >
                  {planError}
                </div>
              )}

              <button
                type="submit"
                disabled={generating}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating your plan…
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate my 7-day plan
                  </>
                )}
              </button>
              <p className="text-xs text-gray-500 text-center">
                Plans are educational, not medical advice.
              </p>
            </form>
          )}

          {crisisMessage && (
            <div className="bg-red-950/50 border border-red-800 rounded-xl p-5 text-red-100 whitespace-pre-wrap text-sm leading-relaxed">
              <div className="flex items-start gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />
                <strong className="font-semibold">A note before we continue</strong>
              </div>
              {crisisMessage}
              <div className="mt-4">
                <button
                  onClick={() => {
                    setCrisisMessage(null);
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-700"
                >
                  I'm safe — let me continue
                </button>
              </div>
            </div>
          )}

          <AnimatePresence>
            {plan && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex items-start gap-3 bg-purple-900/30 border border-purple-800 rounded-xl p-4">
                  <CheckCircle2 className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" />
                  <p className="text-sm text-purple-100">{plan.summary}</p>
                </div>

                <ol className="space-y-3">
                  {plan.days.map((d) => (
                    <li
                      key={d.day}
                      className="bg-gray-950 border border-gray-800 rounded-xl p-4"
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="text-xs uppercase tracking-wider text-purple-300">
                          Day {d.day}
                        </span>
                        <h3 className="font-semibold text-white">{d.theme}</h3>
                      </div>
                      <ul className="mt-2 space-y-1 text-sm text-gray-200 list-disc pl-5">
                        {d.actions.map((a, i) => (
                          <li key={i}>{a}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-yellow-300/90 italic">
                        Tonight: {d.reflection}
                      </p>
                    </li>
                  ))}
                </ol>

                {plan.replacementHabits.length > 0 && (
                  <div className="bg-blue-950/30 border border-blue-900/50 rounded-xl p-4">
                    <h3 className="font-semibold text-blue-200 mb-2">
                      Replacement habits to try
                    </h3>
                    <ul className="text-sm text-gray-200 list-disc pl-5 space-y-1">
                      {plan.replacementHabits.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {plan.warnings.length > 0 && (
                  <div className="bg-yellow-950/40 border border-yellow-900/50 rounded-xl p-4 text-xs text-yellow-200">
                    {plan.warnings.map((w, i) => (
                      <p key={i} className={i > 0 ? "mt-2" : undefined}>
                        {w}
                      </p>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPlan(null)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-800 border border-gray-800"
                  >
                    Generate another plan
                  </button>
                  <a
                    href="/habits"
                    className="text-xs px-3 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-600 font-medium"
                  >
                    Track today's check-in →
                  </a>
                  <a
                    href="/coach"
                    className="text-xs px-3 py-1.5 rounded-lg bg-pink-700 hover:bg-pink-600 font-medium"
                  >
                    Talk to the coach →
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Evergreen strategies */}
        <section className="space-y-5 mb-10">
          <h2 className="text-xl font-bold mb-2 px-1">Strategies that work for almost everyone</h2>
          {evergreenStrategies.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-gray-950 border border-gray-800 rounded-2xl p-5"
            >
              <div className="flex items-start gap-3">
                <s.icon className={`w-7 h-7 ${s.color} shrink-0 mt-1`} />
                <div className="flex-1">
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="text-gray-400 text-sm mt-0.5">{s.description}</p>
                  <ul className="mt-3 space-y-1 text-sm text-gray-200 list-disc pl-5">
                    {s.examples.map((ex, idx) => (
                      <li key={idx}>{ex}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Email signup (secondary) */}
        <section className="bg-gradient-to-br from-blue-950/30 to-purple-950/20 border border-blue-900/40 rounded-2xl p-6 text-center">
          <h2 className="text-xl font-bold mb-2">
            Want a copy of your plan emailed to you?
          </h2>
          <p className="text-sm text-gray-400 mb-4">
            We'll also send the evergreen strategies above. Free, no spam, unsubscribe anytime.
          </p>
          {submittedEmail ? (
            <p className="text-green-300 flex items-center justify-center gap-2 text-sm">
              <CheckCircle2 className="w-4 h-4" /> You're subscribed. Check your inbox.
            </p>
          ) : (
            <form onSubmit={subscribeEmail} className="max-w-md mx-auto flex flex-col gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-2.5 bg-white text-black rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={emailLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {emailLoading ? "Sending…" : "Email me the plan"}
              </button>
            </form>
          )}
        </section>

        <blockquote className="mt-12 text-lg italic text-gray-400 border-l-4 border-purple-500 pl-4 py-2 max-w-2xl mx-auto">
          "You could leave life right now. Let that determine what you do and say and think."
          <footer className="text-xs text-gray-500 mt-2">— Marcus Aurelius, Meditations</footer>
        </blockquote>
      </div>
    </div>
  );
}
