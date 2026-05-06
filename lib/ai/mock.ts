/**
 * Deterministic mock provider. Used as the default so the app runs locally
 * with zero API keys. Mock output is intentionally useful (not "lorem ipsum")
 * so the UX feels real during development.
 */

import type { AIProvider, ChatRequest, ChatResponse } from "./types";

export function createMockProvider(): AIProvider {
  return {
    name: "mock",
    label: "Mock (no AI provider configured)",
    async chat(req: ChatRequest): Promise<ChatResponse> {
      const lastUser = [...req.messages]
        .reverse()
        .find((m) => m.role === "user")?.content ?? "";
      const systemHint = req.messages.find((m) => m.role === "system")?.content ?? "";

      const content = req.json
        ? mockJsonReply(systemHint, lastUser)
        : mockTextReply(lastUser);

      // Tiny artificial latency to mimic network feel during dev.
      await new Promise((r) => setTimeout(r, 250));

      return {
        content,
        model: "mock-llama-3-8b",
        provider: "mock",
      };
    },
  };
}

function mockTextReply(userMessage: string): string {
  const trimmed = userMessage.trim().toLowerCase();
  if (!trimmed) {
    return "Hi — I'm the Mindful Life coach (mock). Ask me about screen time, focus, or building a phone-free morning.";
  }

  if (/doomscroll|scroll/.test(trimmed)) {
    return [
      "Doomscrolling at night is usually a coping habit, not a personality trait — which means it's changeable.",
      "",
      "Try this for 3 nights:",
      "1. Plug your phone in across the room before brushing your teeth.",
      "2. Keep a paperback or a notebook on the bed instead.",
      "3. If your brain still wants stimulation, do 10 slow box-breaths (4 in, 4 hold, 4 out, 4 hold) and notice the urge fade.",
      "",
      "One small step tonight: charge your phone outside the bedroom. That's it. Reply tomorrow and tell me how it felt.",
      "",
      "_(Educational coaching, not medical advice.)_",
    ].join("\n");
  }

  if (/morning|phone[- ]?free/.test(trimmed)) {
    return [
      "A phone-free morning is the highest-leverage habit you can build. The first 30 minutes set the attention default for the day.",
      "",
      "Tomorrow morning:",
      "- Do not unlock your phone until you have done one small thing — drink water, step outside, write 2 lines, or stretch.",
      "- Keep the phone face-down or in another room until then.",
      "- If you slip, no shame. Just notice and try again the next day.",
      "",
      "Pick *one* of those four anchors and commit to it tomorrow.",
      "",
      "_(Educational coaching, not medical advice.)_",
    ].join("\n");
  }

  if (/lonely|loneliness|connection/.test(trimmed)) {
    return [
      "What you're feeling is real. Social media is a poor substitute for connection, and using less of it can make the hunger more visible at first — that's a healthy signal, not a setback.",
      "",
      "Three small practices this week:",
      "- Send one voice note (not a text) to someone you actually like.",
      "- Eat at least one meal in a public place, no phone on the table.",
      "- Schedule one in-person hangout, even 20 minutes.",
      "",
      "You're not broken. You're under-connected — and connection rebuilds with practice.",
      "",
      "_(Educational coaching, not medical advice.)_",
    ].join("\n");
  }

  if (/tiktok|youtube|instagram|reels/.test(trimmed)) {
    return [
      "Short-video apps are engineered for compulsive use. Willpower is the wrong tool — design is the right one.",
      "",
      "Pick the highest-pain one and do this today:",
      "1. Move it to the *last* page of your home screen.",
      "2. Turn off notifications fully.",
      "3. Set a 30-minute daily limit in your phone's screen-time settings.",
      "4. If you can stand it: log out so you have to type the password each time.",
      "",
      "You are not weak for struggling with this. Billions of dollars are spent making it hard to stop.",
      "",
      "_(Educational coaching, not medical advice.)_",
    ].join("\n");
  }

  if (/challenge|7[- ]?day/.test(trimmed)) {
    return [
      "Here's a 7-day starter challenge:",
      "",
      "- **Day 1** — Charge your phone outside the bedroom.",
      "- **Day 2** — No phone for the first 30 minutes after waking.",
      "- **Day 3** — Turn off all non-essential notifications.",
      "- **Day 4** — One screen-free meal.",
      "- **Day 5** — One 25-minute deep-work block.",
      "- **Day 6** — A 20-minute walk without earbuds.",
      "- **Day 7** — Reflect: what surprised you?",
      "",
      "Don't aim for perfect. Aim for honest.",
      "",
      "_(Educational coaching, not medical advice.)_",
    ].join("\n");
  }

  return [
    "Thanks for sharing. I'm running in mock mode right now (no AI key configured), so this reply is generic — but here's a real-coach-style starting point:",
    "",
    "1. Name the specific behavior you want to change (e.g., 'I check Instagram in bed').",
    "2. Identify the cue (boredom? loneliness? habit?).",
    "3. Pick a tiny replacement (read 1 page, do 5 squats, message a friend).",
    "4. Make the old behavior physically harder (phone in another room, app deleted, grayscale).",
    "",
    "If you want a personalized 7-day plan, head to the assessment and try the action plan generator.",
    "",
    "_(Educational coaching, not medical advice.)_",
  ].join("\n");
}

function mockJsonReply(systemHint: string, userMessage: string): string {
  const lowerHint = systemHint.toLowerCase();

  if (lowerHint.includes("7-day plan") || lowerHint.includes("planner")) {
    return JSON.stringify(extractActionPlan(userMessage));
  }

  if (lowerHint.includes("quick comprehension quizzes")) {
    return JSON.stringify({
      questions: [
        {
          question: "Which idea best captures the lesson's core point?",
          choices: [
            "Willpower alone breaks compulsive habits.",
            "Designing the environment is more reliable than relying on willpower.",
            "Apps are addictive because users are weak.",
            "You should never use technology.",
          ],
          correctIndex: 1,
          explanation:
            "Behavioral science consistently shows environment design outperforms willpower for sustainable change.",
        },
        {
          question: "Which is a good first step toward a phone-free morning?",
          choices: [
            "Delete every social app immediately.",
            "Set 50 alarms.",
            "Charge the phone in another room overnight.",
            "Tell yourself to be stronger.",
          ],
          correctIndex: 2,
          explanation:
            "Adding a small physical barrier between you and the trigger is the highest-leverage first move.",
        },
        {
          question: "Why does the lesson recommend reflection prompts?",
          choices: [
            "To fill time.",
            "Because journaling is mandatory in Stoicism.",
            "Because reflection turns experience into insight you can act on.",
            "Because it's traditional.",
          ],
          correctIndex: 2,
          explanation:
            "The lesson frames reflection as the loop that converts raw experience into a usable lesson.",
        },
      ],
    });
  }

  if (lowerHint.includes("ebook outline")) {
    return JSON.stringify({
      title: "The Reclaimed Hour",
      subtitle: "How to win your attention back in a world built to steal it",
      audience:
        "Adults who feel their phone is winning, but who don't want to delete the modern world.",
      promise:
        "By chapter 12 you will have a quiet morning, a focused work block, and a screen-time number you're proud of.",
      chapters: [
        { number: 1, title: "Why willpower keeps failing you", summary: "The economics of attention and why the deck is stacked.", keyIdeas: ["Attention is the product", "Variable rewards", "Why shame doesn't work"] },
        { number: 2, title: "What 4 hours a day actually costs", summary: "Translating screen time into months and years of your life.", keyIdeas: ["Lifetime math", "Opportunity cost", "What you'd do instead"] },
        { number: 3, title: "Designing your phone like a tool", summary: "Settings, layout, and grayscale.", keyIdeas: ["Home screen surgery", "Notifications audit", "Grayscale toggle"] },
        { number: 4, title: "The phone-free morning", summary: "Why the first 30 minutes set the day.", keyIdeas: ["Anchor habits", "Default mode network", "Dopamine baseline"] },
        { number: 5, title: "Deep work, in real life", summary: "Cal Newport's framework, adapted for messy schedules.", keyIdeas: ["Block scheduling", "Shutdown rituals", "Single-tasking"] },
        { number: 6, title: "Stoic practices for screens", summary: "Marcus Aurelius would have hated TikTok.", keyIdeas: ["Premeditatio malorum", "View from above", "Voluntary discomfort"] },
        { number: 7, title: "Ubuntu and connection", summary: "Why community is the antidote to compulsive scrolling.", keyIdeas: ["Loneliness vs. solitude", "Embodied presence", "Reciprocity"] },
        { number: 8, title: "Sleep, the foundation", summary: "Sleep before strategy.", keyIdeas: ["Phone-out-of-bedroom", "Wind-down routines", "Caffeine cutoff"] },
        { number: 9, title: "Replacement habits", summary: "What goes in the empty hours.", keyIdeas: ["Reading", "Walking", "Real conversation"] },
        { number: 10, title: "Relapse and self-compassion", summary: "Most people slip. The skill is returning.", keyIdeas: ["Identity vs. failure", "The two-day rule", "Quiet repair"] },
        { number: 11, title: "Designing a year, not a sprint", summary: "How to keep gains past the 7-day plan.", keyIdeas: ["Quarterly resets", "Friction audits", "Yearly reviews"] },
        { number: 12, title: "What you'll do with the time", summary: "The whole point.", keyIdeas: ["Bucket-list calculus", "People over feeds", "Living before leaving"] },
      ],
    });
  }

  return JSON.stringify({ result: "mock", note: "No JSON template matched the system prompt." });
}

function extractActionPlan(userMessage: string): unknown {
  const m = userMessage.match(/screenTime[:\s]+(\d+(?:\.\d+)?)/i);
  const screenHours = m ? Number(m[1]) : 4;
  const target = Math.max(1, Math.round(screenHours * 0.6));

  return {
    summary: `A 7-day reset to bring your screen time from about ${screenHours}h/day toward ${target}h/day, building one small habit at a time.`,
    days: [
      {
        day: 1,
        theme: "Make it visible",
        actions: [
          "Check your current screen time in your phone settings — write the number down.",
          "Delete the most distracting app from your phone (you can still use it on a laptop).",
        ],
        reflection: "Which app surprised you the most when you saw the numbers?",
      },
      {
        day: 2,
        theme: "Reset your mornings",
        actions: [
          "Charge your phone outside the bedroom tonight.",
          "Tomorrow, do one small thing (water, walk, journal) before unlocking it.",
        ],
        reflection: "How did the first 15 minutes of your day feel without the phone?",
      },
      {
        day: 3,
        theme: "Quiet your phone",
        actions: [
          "Turn off notifications for everything except calls and one messaging app.",
          "Move all social apps off your home screen.",
        ],
        reflection: "What did you keep, and why?",
      },
      {
        day: 4,
        theme: "One real meal",
        actions: [
          "Eat at least one meal today with no phone, no TV, no screen.",
          "Notice the food. Notice your speed.",
        ],
        reflection: "How long did the meal feel?",
      },
      {
        day: 5,
        theme: "One block of focus",
        actions: [
          "Pick one task that matters.",
          "Set a 25-minute timer. Phone in another room. Work on the task only.",
        ],
        reflection: "What got done that wouldn't have, otherwise?",
      },
      {
        day: 6,
        theme: "Move your body, no earbuds",
        actions: [
          "Walk 20 minutes outside without earbuds, headphones, or a podcast.",
          "Just walk. Just notice.",
        ],
        reflection: "What did you hear that you usually miss?",
      },
      {
        day: 7,
        theme: "Honest reflection",
        actions: [
          "Recheck your screen-time number.",
          "Pick one habit from this week to keep going.",
        ],
        reflection: "What's the one habit you want to keep — and what will protect it next week?",
      },
    ],
    replacementHabits: [
      "10 minutes of reading a paper book before bed",
      "A 20-minute walk after lunch with no audio",
      "One voice note per day to a friend instead of texting",
      "5 minutes of slow breathing instead of opening a feed",
      "Cooking a real meal once a week with no screens",
    ],
    warnings: [
      "This plan is educational, not medical advice. If you experience severe distress, please consult a qualified professional.",
    ],
  };
}
