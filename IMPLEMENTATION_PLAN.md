# Implementation Plan — Mindful Life / Ubuntu Wisdom Academy MVP

This is a focused, MVP-first plan. We are **not** rewriting what already works. We are **layering** AI coaching, a habit system, a real lesson runtime, monetization scaffolding, and policy pages onto the existing Next.js 15 / React 19 / Tailwind v4 / next-pwa codebase.

## What already exists (do not rebuild)

- Calculator funnel: `/` → `/assess` → `/results` → `/action-plan` (works end-to-end with localStorage + sessionStorage; results step has 19 progressive-revelation slides).
- Gamification: XP, levels, streaks, achievements (`lib/gamification.ts`).
- Email subscribe API: `/api/subscribe` (Resend SDK + Supabase persistence; degrades gracefully when unconfigured).
- Auth scaffolding: NextAuth with Google + Email providers, JWT session, Supabase user upsert (`app/api/auth/[...nextauth]/route.ts`).
- Academy listing page (`/academy`) and one course detail page (`/academy/courses/digital-stoicism`) plus content blobs in `lib/courseContent.ts` and `lib/modules5-8.ts`.
- PWA wrapping with offline cache in `next.config.ts`.
- Blog system with content in `lib/blogPosts.ts` etc.

## Gaps the MVP must close

1. **No AI layer.** The whole "AI school" is missing.
2. **No coaching surface.** No `/coach`, no chat UI, no conversation persistence.
3. **No habit check-in.** Streak counter exists but there's no daily check-in, no trend.
4. **No real lesson runtime.** `/academy` lists courses but only digital-stoicism has a static page; lessons aren't navigable.
5. **No `/academy/progress`.**
6. **`/action-plan` is hard-coded.** The 4 strategies are static; nothing personalizes from the assessment.
7. **No `/pricing`, `/privacy`, `/terms`, `/safety` pages.**
8. **Homepage carries unverifiable copy** ("500+ students" etc.). Needs to be cleaned up.
9. **No global navigation surface.** Users can't reach features without typing URLs.
10. **No `.env.example`.** Only `env.template` exists, and it predates the AI work.
11. **Build/lint may not be clean** after our changes — must verify.

## MVP scope (in build order)

### 1. AI provider abstraction (`lib/ai/`)

```
lib/ai/
  types.ts          # ChatMessage, ChatRequest, ChatResponse, AIProvider interface
  provider.ts       # getProvider() — switches on AI_PROVIDER env var
  nvidia.ts         # OpenAI-compatible client (NVIDIA NIM / build.nvidia.com)
  openaiCompatible.ts  # generic OpenAI-compatible (also covers OpenAI itself)
  mock.ts           # deterministic mock that always works without keys
  prompts.ts        # system prompts for action plan, coach, lesson helper, ebook
```

Env vars:
- `AI_PROVIDER` — `nvidia | openai-compatible | mock` (default `mock`)
- `NVIDIA_API_KEY`, `NVIDIA_BASE_URL` (default `https://integrate.api.nvidia.com/v1`), `NVIDIA_MODEL` (default `meta/llama-3.3-70b-instruct`)
- `OPENAI_COMPATIBLE_API_KEY`, `OPENAI_COMPATIBLE_BASE_URL`, `OPENAI_COMPATIBLE_MODEL`

The provider exposes `chat({ messages, temperature?, maxTokens?, json? })`. Streaming is **not** required for the MVP; we keep responses simple JSON.

### 2. AI API routes

| Route | Purpose | Output shape |
|---|---|---|
| `POST /api/ai/action-plan` | personalized 7-day plan | `{ days: [{day,theme,actions,reflection}], replacementHabits, warnings }` |
| `POST /api/ai/coach` | coaching chat | `{ reply, crisisDetected }` |
| `POST /api/ai/lesson-helper` | summary / quiz / reflection | `{ result }` |
| `POST /api/ai/ebook-outline` | ebook outline generator | `{ outline }` |

Cross-cutting:
- Validate input shapes (Zod is already not a dep — use lightweight manual validators).
- Inject the relevant system prompt server-side; never accept it from the client.
- Crisis guard on `/coach` and `/action-plan`: detect self-harm phrases and short-circuit with a safe-routing reply that points to crisis resources.
- Simple per-process token-bucket rate limit keyed by IP (`x-forwarded-for`); resets every minute.
- Disclaimer: "not medical advice" embedded in every coach reply via the system prompt.

### 3. Coaching Hub (`/coach`)

- Chat UI with quick-prompt chips (doomscrolling at night, phone-free morning, 7-day challenge, loneliness without social media, reduce TikTok).
- Maintains conversation in `localStorage` (`mindful_life_coach_history`).
- Disclaimer banner at top.
- "Clear conversation" button.
- Empty-state and loading states.

### 4. Habit system (`/habits`)

`lib/habits.ts` exposes a typed interface:

```ts
type HabitCheckIn = {
  date: string; // YYYY-MM-DD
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
};

interface HabitStore {
  list(): Promise<HabitCheckIn[]>;
  upsert(c: HabitCheckIn): Promise<void>;
  getStreak(): Promise<{ current: number; longest: number }>;
}
```

Default implementation = `LocalStorageHabitStore`. A `SupabaseHabitStore` stub goes in the same file as a TODO so a future swap is trivial.

UI: today's check-in form, current streak display, last-7-days strip showing each day's status, encouraging copy.

### 5. Academy upgrade

- New `lib/courses.ts` with a canonical typed course definition (3 free courses):
  1. Digital Stoicism — Ancient Wisdom for Modern Distraction (5 lessons)
  2. Ubuntu and Community — Rebuilding Real Connection (5 lessons)
  3. Deep Work and Digital Minimalism (5 lessons)
- Each lesson has: `slug, title, summary, body (markdown), reflectionPrompt, exercise, quiz: {questions[]}`.
- New routes:
  - `/academy/courses` — list (replaces some of the static cards in `/academy`)
  - `/academy/courses/[slug]` — overview + lesson list
  - `/academy/courses/[slug]/lessons/[lessonSlug]` — reading + reflection + exercise + quiz + completion
  - `/academy/progress` — completion dashboard
- `lib/courseProgress.ts` — localStorage-backed lesson progress tracker, DB-ready interface like habits.
- The existing `/academy` landing page stays but its CTAs route to `/academy/courses`. The legacy `/academy/courses/digital-stoicism` page stays untouched (not the canonical route — we use `/academy/courses/[slug]`).

### 6. AI-personalized action plan

Update `/action-plan`:
- Add a small form: goal, biggest struggle (select), current habits (multi-select).
- Button: "Generate my 7-day plan" → `POST /api/ai/action-plan`.
- Render the returned plan inline (per-day cards with theme, actions, reflection).
- Existing 4-strategy cards stay below the AI-generated plan as evergreen content.
- The Resend email subscribe form stays as a secondary action.

### 7. Pricing + safety pages

- `/pricing` — three tiers (Free, Premium, Supporter). Free is the only one with a real CTA. Premium says "Coming soon" with a "Notify me" form posting to existing `/api/subscribe`. Supporter links to `/support`.
- `/privacy` — what we store, what we don't, how localStorage works, opt-in email collection, Supabase only when logged in.
- `/terms` — basic terms, "use at your own risk", not medical advice.
- `/safety` — explicit non-medical disclaimer + crisis guidance (Kenya-specific where reasonable, plus international: Befrienders Worldwide).

### 8. Navigation + homepage cleanup

- New `components/Navbar.tsx` with links: Home, Assess, Coach, Habits, Academy, Pricing.
- Add it to homepage and key new routes; existing pages opt in incrementally.
- Homepage hero CTAs: primary "Calculate My Lost Time" → `/assess`, secondary "Start Free Course" → `/academy/courses`.
- Audit homepage copy for unverifiable claims; drop or move behind a "preview/coming soon" label.

### 9. `.env.example` + env validation + README

- `.env.example` (committed) listing every var the codebase reads, grouped by feature.
- `lib/env.ts` — typed safe getters: `getAIConfig()`, `getSupabaseConfig()`, `getResendConfig()`. Each returns `null` when unconfigured rather than throwing, which matches the existing graceful-degradation pattern.
- README: rewrite the "Getting Started" + "Configuration" + "Deployment" sections so a new dev can run the app with zero keys (mock AI, no DB, no email) and progressively add features.

### 10. Verify

- `npm run lint`.
- `npm run build`.
- Document any necessary `npm install` for new packages.

## Deliberately deferred

- Real auth gating of premium features (the `subscriptionStatus` exists but pricing buttons are placeholders).
- Streaming AI responses (non-streaming JSON is fine for MVP).
- DB persistence of habits/coach/progress (interfaces are designed so swap is one file).
- Community/forum UI (schema exists; UI is post-MVP).
- Stripe/M-Pesa webhooks (env vars referenced but no integration in MVP — the user explicitly said "do not implement payment unless already configured").
- Admin dashboard, certificate generation, video embeds, analytics dashboard — all post-MVP.

## Acceptance gate

Before declaring done:
- App runs with `AI_PROVIDER=mock` and zero keys.
- `/coach` returns useful (mock) replies.
- `/assess` → `/results` → `/action-plan` flow generates a (mock) AI plan inline.
- `/habits` accepts a check-in and shows a streak.
- `/academy/courses` lists 3 courses; user can complete a lesson and see progress on `/academy/progress`.
- `npm run build` is clean.
