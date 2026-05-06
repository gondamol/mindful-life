"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Sparkles, Heart } from "lucide-react";

export default function PricingPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function notifyMe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setLoading(true);
    try {
      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          subscriptionType: "newsletter",
          source: "pricing-premium-waitlist",
        }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-lg font-bold">Pricing</h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <section className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Simple plans, no tricks</h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            Start free. Upgrade only if and when premium features actually serve you.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {/* Free */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-950 border border-gray-800 rounded-2xl p-6 flex flex-col"
          >
            <div className="text-purple-300 text-xs uppercase tracking-wider mb-1">Free</div>
            <h3 className="text-2xl font-bold mb-1">Mindful Life</h3>
            <p className="text-gray-400 text-sm mb-4">Everything you need to get started.</p>
            <p className="text-3xl font-bold mb-4">$0</p>
            <ul className="space-y-2 text-sm text-gray-300 flex-1">
              <Bullet>Time-loss calculator + visualization</Bullet>
              <Bullet>Personalized 7-day AI action plan</Bullet>
              <Bullet>3 free academy courses</Bullet>
              <Bullet>Daily habit check-in + streaks</Bullet>
              <Bullet>AI coach (rate-limited)</Bullet>
              <Bullet>Local-first privacy</Bullet>
            </ul>
            <Link
              href="/assess"
              className="mt-6 block text-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-2.5 rounded-lg"
            >
              Start free
            </Link>
          </motion.article>

          {/* Premium */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-gradient-to-br from-purple-950/50 to-pink-950/30 border border-purple-700 rounded-2xl p-6 flex flex-col relative"
          >
            <div className="absolute top-3 right-3 text-[10px] uppercase tracking-wider bg-purple-700 text-white px-2 py-0.5 rounded-full">
              Coming soon
            </div>
            <div className="text-purple-200 text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Premium
            </div>
            <h3 className="text-2xl font-bold mb-1">Wisdom Academy</h3>
            <p className="text-gray-300 text-sm mb-4">For people committed to the long work.</p>
            <p className="text-3xl font-bold mb-4">
              $9 <span className="text-base font-normal text-gray-400">/ month</span>
            </p>
            <ul className="space-y-2 text-sm text-gray-200 flex-1">
              <Bullet>Everything in Free</Bullet>
              <Bullet>Unlimited AI coach conversations</Bullet>
              <Bullet>Advanced courses + new content monthly</Bullet>
              <Bullet>Habit analytics + weekly review</Bullet>
              <Bullet>Community accountability circles</Bullet>
              <Bullet>Live coaching sessions (group)</Bullet>
            </ul>

            {submitted ? (
              <p className="mt-6 text-center text-sm text-green-300">
                Got it — we'll email you when premium opens.
              </p>
            ) : (
              <form onSubmit={notifyMe} className="mt-6 space-y-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-black/40 border border-purple-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-400"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-700 hover:bg-purple-600 text-white py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {loading ? "Adding you…" : "Notify me when it launches"}
                </button>
                <p className="text-[10px] text-purple-200/70 text-center">
                  No charge today. Payment integration is not yet wired up.
                </p>
              </form>
            )}
          </motion.article>

          {/* Supporter */}
          <motion.article
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-950 border border-gray-800 rounded-2xl p-6 flex flex-col"
          >
            <div className="text-pink-300 text-xs uppercase tracking-wider mb-1 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" /> Supporter
            </div>
            <h3 className="text-2xl font-bold mb-1">Pay it forward</h3>
            <p className="text-gray-400 text-sm mb-4">
              If the free version helps you, you can keep the lights on for someone else.
            </p>
            <p className="text-3xl font-bold mb-4">Any amount</p>
            <ul className="space-y-2 text-sm text-gray-300 flex-1">
              <Bullet>One-time or recurring</Bullet>
              <Bullet>Goes to keeping AI free for users in low-income regions</Bullet>
              <Bullet>Public thank-you (optional)</Bullet>
            </ul>
            <Link
              href="/support"
              className="mt-6 block text-center bg-pink-600 hover:bg-pink-500 text-white font-medium py-2.5 rounded-lg"
            >
              Support the project
            </Link>
          </motion.article>
        </section>

        <section className="mt-12 max-w-2xl mx-auto text-sm text-gray-400 space-y-3">
          <h3 className="text-base font-semibold text-white">A note on payment</h3>
          <p>
            We're holding off on charging until the premium experience is genuinely worth paying
            for. Stripe and M-Pesa scaffolding exists in the code, but it's deliberately not
            wired up yet — when it is, it'll be obvious and you'll get plenty of warning.
          </p>
          <p>
            In the meantime, the free tier is the real product. Use it. Tell us what's missing.
          </p>
        </section>
      </main>
    </div>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Check className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
      <span>{children}</span>
    </li>
  );
}
