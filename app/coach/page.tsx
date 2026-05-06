"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Trash2, Sparkles, AlertTriangle, MessageCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { coachStore, newId, type CoachMessage } from "@/lib/coachStorage";

const QUICK_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: "I keep doomscrolling at night",
    prompt: "I keep doomscrolling at night and can't fall asleep. What can I try this week?",
  },
  {
    label: "Help me design a phone-free morning",
    prompt: "Help me design a realistic phone-free morning routine for someone with kids and a 9-to-5.",
  },
  {
    label: "Give me a 7-day challenge",
    prompt: "Give me a 7-day digital wellness challenge that escalates gently.",
  },
  {
    label: "I feel lonely without social media",
    prompt: "I feel lonely when I'm not on social media. How do I rebuild real connection without making it weird?",
  },
  {
    label: "Help me reduce TikTok",
    prompt: "TikTok is the app that ruins my evenings. I don't want to delete it forever, just use it less. Concrete steps?",
  },
];

export default function CoachPage() {
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Hydrate from localStorage on mount.
  useEffect(() => {
    setMessages(coachStore.list());
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    const userMsg: CoachMessage = {
      id: newId(),
      role: "user",
      content: trimmed,
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    coachStore.append(userMsg);
    setInput("");
    setSending(true);

    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Something went wrong. Try again.");
        return;
      }
      const assistantMsg: CoachMessage = {
        id: newId(),
        role: "assistant",
        content: data.reply,
        createdAt: Date.now(),
        crisisDetected: data.crisisDetected,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      coachStore.append(assistantMsg);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function clearAll() {
    if (!confirm("Clear all coach conversation history? This cannot be undone.")) return;
    coachStore.clear();
    setMessages([]);
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Mindful Life Coach
            </h1>
            <p className="text-xs text-gray-500">
              Educational coaching · not medical or therapy advice
            </p>
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearAll}
              className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-red-400 transition-colors"
              aria-label="Clear conversation"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Disclaimer banner */}
      <div className="bg-yellow-900/20 border-b border-yellow-900/40 px-4 py-2 text-xs text-yellow-300 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p>
          This AI coach is here for habit and digital wellness support. If you're in crisis,{" "}
          <Link href="/safety" className="underline font-medium">
            see safety resources
          </Link>
          .
        </p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && (
            <EmptyState
              onPick={(prompt) => {
                setInput(prompt);
                inputRef.current?.focus();
              }}
            />
          )}

          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </AnimatePresence>

          {sending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-sm text-gray-500 px-1"
            >
              <span className="inline-flex h-2 w-2 rounded-full bg-purple-400 animate-pulse" />
              Coach is thinking…
            </motion.div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-900/60 bg-red-900/20 text-red-200 text-sm px-4 py-3"
            >
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-gray-800 bg-gray-950/80 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 items-end"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell the coach what's on your mind…"
              rows={2}
              className="flex-1 resize-none bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 placeholder:text-gray-500"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl px-4 py-3 font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
          <p className="text-[10px] text-gray-600 mt-2 text-center">
            Conversation is stored locally in your browser. Clearing it removes it permanently.
          </p>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: CoachMessage }) {
  const isUser = message.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
          isUser
            ? "bg-blue-600 text-white"
            : message.crisisDetected
            ? "bg-red-950/60 border border-red-800 text-red-100"
            : "bg-gray-900 border border-gray-800 text-gray-100"
        }`}
      >
        {message.content}
      </div>
    </motion.div>
  );
}

function EmptyState({ onPick }: { onPick: (prompt: string) => void }) {
  return (
    <div className="text-center py-8">
      <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
        <MessageCircle className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold mb-2">How can I help today?</h2>
      <p className="text-gray-400 mb-6 text-sm max-w-md mx-auto">
        Share what's on your mind. I can help with screen time, focus, habits, sleep, and the
        emotional side of cutting back.
      </p>
      <div className="grid sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p.label}
            onClick={() => onPick(p.prompt)}
            className="text-left text-sm bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-purple-700 rounded-xl px-4 py-3 transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
