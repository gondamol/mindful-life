# Mindful Life · Ubuntu Wisdom Academy

> An AI-powered digital wellness school. Calculate the time your phone is taking. Get a personalized 7-day plan. Chat with an AI coach. Take real courses. Build the habits.

A **Next.js 15** PWA with TypeScript, Tailwind v4, and a pluggable AI provider layer (NVIDIA NIM, OpenAI-compatible, or a local mock). The whole app runs end-to-end with **zero API keys** thanks to the mock provider — you only add keys for the features you actually want to turn on.

## What's inside

| Surface | Route | What it does |
|---|---|---|
| Landing | `/` | Problem framing, CTA into the calculator |
| Assessment | `/assess` | Captures age + screen time |
| Results | `/results` | Progressive-revelation visualization of lost time |
| Action plan | `/action-plan` | AI-generated personalized 7-day plan |
| Coach | `/coach` | AI wellness coach — chat with quick-start prompts |
| Habits | `/habits` | Daily check-in, streak, last-7-days view |
| Academy | `/academy/courses` | 3 free courses (Stoicism, Ubuntu, Deep Work) with quizzes |
| Academy progress | `/academy/progress` | Per-course completion dashboard |
| Pricing | `/pricing` | Free / Premium (waitlist) / Supporter |
| Privacy / Terms / Safety | `/privacy` `/terms` `/safety` | Policy + crisis-safety resources |

| AI endpoint | Method | Purpose |
|---|---|---|
| `/api/ai/action-plan` | POST | Personalized 7-day plan as strict JSON |
| `/api/ai/coach` | POST | Coaching chat with crisis-safety routing |
| `/api/ai/lesson-helper` | POST | `mode: "summarize" \| "quiz" \| "reflect"` for any lesson |
| `/api/ai/ebook-outline` | POST | Generate ebook outlines as JSON |

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app works immediately with the **mock** AI provider — no keys needed.

## Configure AI

Copy `.env.example` to `.env.local` and set whichever provider you want:

### NVIDIA NIM (recommended)

```bash
AI_PROVIDER=nvidia
NVIDIA_API_KEY=your_nvidia_key
NVIDIA_BASE_URL=https://integrate.api.nvidia.com/v1     # default
NVIDIA_MODEL=meta/llama-3.3-70b-instruct                 # default
```

Get a key at [build.nvidia.com](https://build.nvidia.com). Self-hosted NIM endpoints work too — just point `NVIDIA_BASE_URL` at your deployment.

### Any OpenAI-compatible provider (OpenAI, Together, Groq, Fireworks, vLLM…)

```bash
AI_PROVIDER=openai-compatible
OPENAI_COMPATIBLE_API_KEY=your_key
OPENAI_COMPATIBLE_BASE_URL=https://api.together.xyz/v1
OPENAI_COMPATIBLE_MODEL=meta-llama/Llama-3.3-70B-Instruct-Turbo
```

### Mock (default — for local dev with no keys)

```bash
AI_PROVIDER=mock
```

The mock returns deterministic, useful responses (real coaching-style replies, valid JSON action plans, valid quiz JSON). You can build the entire UI without ever hitting a real provider.

If `AI_PROVIDER` is set to a real provider but the keys are missing, the app **falls back to mock** automatically rather than crashing. This is intentional.

## Configure other features (all optional)

| Feature | Enable by setting | Behavior when unset |
|---|---|---|
| Sign-in | `NEXTAUTH_URL` + `NEXTAUTH_SECRET` (+ Google OAuth or email server) | App still works fully without sign-in; everything is local-storage backed |
| Email subscriptions | `RESEND_API_KEY` (+ `RESEND_FROM_EMAIL`) | `/api/subscribe` accepts the address but doesn't send mail |
| Database | `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` (+ `SUPABASE_SERVICE_ROLE_KEY`) | Sign-in disabled; subscription persistence disabled |
| Payments | (env vars reserved) | Pricing page shows waitlist UI only |

See `.env.example` for the full list.

## Architecture

### `lib/ai/`

```
lib/ai/
  types.ts             # ChatMessage, ChatRequest, ChatResponse, AIProvider
  provider.ts          # readAIConfig() + getAIProvider() — env-driven, cached
  nvidia.ts            # NVIDIA NIM (OpenAI-compatible)
  openaiCompatible.ts  # generic OpenAI-compatible client
  mock.ts              # deterministic local mock
  prompts.ts           # all system prompts + crisis-detection patterns
  rateLimit.ts         # in-memory token-bucket per IP
  validation.ts        # input validators (no Zod dep)
```

To add a new provider: implement `AIProvider` and wire it in `getAIProvider()`. Everything downstream uses the abstract `chat({ messages, temperature, maxTokens, json })` contract.

### Local-first state

By default, the app stores user data on the device:

| Concern | localStorage key |
|---|---|
| Last assessment inputs | `mindful_life_last_calc` |
| Last AI plan | `mindful_life_last_plan` |
| Habit check-ins | `mindful_life_habit_checkins` |
| Course progress | `mindful_life_course_progress` |
| Coach conversation | `mindful_life_coach_history` |
| Gamification (XP, streak) | `mindful_life_progress` |

Each storage layer is wrapped in a small `Store` interface (`lib/coachStorage.ts`, `lib/habits.ts`, `lib/courseProgress.ts`) so a future Supabase-backed implementation can swap in by changing one import.

### Safety

- The coach and action-plan endpoints run a regex-based crisis filter (`CRISIS_PATTERNS` in `lib/ai/prompts.ts`). Matches short-circuit to `CRISIS_REPLY` and never reach the AI provider.
- All AI system prompts include explicit "not medical advice" framing.
- The user-facing `/safety` page lists Befrienders Kenya, Befrienders Worldwide, and IASP.

### PWA

`next-pwa` wraps `next.config.ts` and writes the service worker into `public/`. Disabled in development (`process.env.NODE_ENV === "development"`). Cache rules: `NetworkFirst` for `/api/*` with 10-second timeout, `StaleWhileRevalidate` for static assets.

## Scripts

```bash
npm run dev      # Next.js dev server with Turbopack (PWA disabled in dev)
npm run build    # Production build with Turbopack — generates the service worker
npm start        # Serve the production build
npm run lint     # ESLint (next/core-web-vitals + next/typescript)
```

There is no test runner configured for the MVP.

## Deploying to Vercel

1. Push to GitHub.
2. Import the repo in Vercel (it auto-detects Next.js).
3. Set environment variables in **Project Settings → Environment Variables**:
   - At minimum, leave it on `AI_PROVIDER=mock` to ship with no keys.
   - Or set `AI_PROVIDER=nvidia` + `NVIDIA_API_KEY` for live coaching.
4. Deploy.

The repo's `vercel.json` already pins the framework, build/dev commands, and a single region (`iad1`). Adjust the region if your AI provider has a closer presence — NVIDIA NIM has global endpoints, so latency is rarely a deciding factor.

### Notes for production

- The in-memory rate limiter in `lib/ai/rateLimit.ts` resets per cold start. For real abuse protection, swap it for Upstash, Vercel KV, or the Vercel Runtime Cache.
- The legacy `app/api/subscribe/route.ts` and `app/api/auth/[...nextauth]/route.ts` use a **service-role** Supabase client. Never ship that key to the client; it's read only inside server route handlers.
- The new AI routes use `runtime = "nodejs"`, not Edge — Fluid Compute supports that natively on Vercel.

## Repository structure (high level)

```
app/
  page.tsx                                       # landing
  assess/                                        # calculator input
  results/                                       # progressive revelation
  action-plan/                                   # AI-personalized plan + email
  coach/                                         # AI coaching hub
  habits/                                        # daily check-in
  academy/
    courses/                                     # course list
    courses/[slug]/                              # course detail
    courses/[slug]/lessons/[lessonSlug]/         # lesson runtime + quiz
    progress/                                    # cross-course dashboard
  pricing/                                       # tiers + premium waitlist
  privacy/ terms/ safety/                        # policy + crisis resources
  api/
    ai/action-plan/                              # POST → personalized 7-day plan
    ai/coach/                                    # POST → coach reply
    ai/lesson-helper/                            # POST → summarize/quiz/reflect
    ai/ebook-outline/                            # POST → ebook outline
    subscribe/                                   # legacy: Resend + Supabase
    send-email/                                  # legacy: raw Resend fetch
    auth/[...nextauth]/                          # NextAuth handler
lib/
  ai/                                            # AI provider abstraction
  courses.ts                                     # canonical course catalog (3 free courses)
  courseProgress.ts                              # localStorage course progress
  habits.ts                                      # localStorage habit check-ins + streak
  coachStorage.ts                                # localStorage coach conversation
  calculations.ts                                # life-stats math (existing)
  gamification.ts                                # XP/streak/achievements (existing)
  env.ts                                         # safe env getters
components/
  LessonContent.tsx                              # tiny markdown-ish renderer
  …existing components (DotMatrix, ShareButtons, InstallPrompt, etc.)
```

## Contributing

The MVP intentionally leaves several hooks unfilled:

- DB-backed mirrors of the local-first stores (Supabase tables exist in `supabase/schema.sql`).
- Streaming AI responses (current API is non-streaming JSON).
- Stripe / M-Pesa wiring (env vars exist; no integration).
- Community / accountability circles UI (schema is in place).
- Logged-in sync of the `/coach` and `/habits` data.

The priorities are documented in `IMPLEMENTATION_PLAN.md`.

## License

MIT.
