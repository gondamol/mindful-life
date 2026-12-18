# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Next.js dev server with Turbopack (PWA service worker disabled here)
npm run build    # Production build with Turbopack — also generates the service worker via next-pwa
npm start        # Serve the production build
npm run lint     # ESLint (next/core-web-vitals + next/typescript)
```

There is no test runner configured — `package.json` exposes no `test` script and no test files exist in the repo. Don't fabricate one.

Notes:
- `next.config.ts` sets `eslint.ignoreDuringBuilds: true`, so `npm run build` will not fail on lint errors. Run `npm run lint` explicitly to surface them.
- `typescript.ignoreBuildErrors: false` — TypeScript errors *do* fail the build.
- Path alias: `@/*` maps to the repo root (see `tsconfig.json`). Imports like `@/components/Footer` and `@/lib/calculations` are standard.

## Architecture

This is a Next.js 15 **App Router** app (React 19, TypeScript strict, Tailwind v4) wrapped as a PWA. It serves two interconnected products:

1. **Mindful Life calculator** — a screen-time-impact assessment that ends with an emailed action plan. The funnel is `app/page.tsx` → `app/assess` → `app/results` → `app/action-plan`.
2. **Ubuntu Wisdom Academy / Digital Stoicism** — a course product under `app/academy/` with module/lesson content sourced from `lib/courseContent.ts` and `lib/modules5-8.ts`, quizzes from `lib/quizData.ts`, and a blog under `app/blog/` whose posts come from `lib/blogPosts.ts`, `lib/blogPostsExtended.ts`, and `lib/additionalBlogPosts.ts`.

These two products share the same auth, database, and email infrastructure. Be aware that branding/strings switch between "Mindful Life" and "Ubuntu Wisdom Academy" throughout — that's intentional, not a bug.

### PWA wrapping (`next.config.ts`)

`next-pwa` wraps the Next config and writes the service worker into `public/`. It is **disabled when `NODE_ENV === "development"`**, so PWA behavior (install prompts, offline cache, runtime caching strategies) only activates against a production build. The runtime cache rules in `next.config.ts` matter: API routes use `NetworkFirst` with a 10s timeout, static assets use `StaleWhileRevalidate`, fonts use `CacheFirst`. If you change request behavior or cache semantics, check whether a rule needs updating.

The PWA manifest lives at `public/manifest.json` and is wired up via `<link rel="manifest">` in `app/layout.tsx`, alongside Apple-specific meta tags.

### Auth

`app/api/auth/[...nextauth]/route.ts` configures NextAuth with **JWT session strategy** and two providers: Google OAuth (always on) and Email magic links (only enabled when `EMAIL_SERVER_HOST` and `EMAIL_SERVER_PORT` are set — guard this when adding env-dependent logic). The `signIn` callback upserts the user into the Supabase `users` table using the **service role key**, and the `session` callback hydrates `session.user.id` and `session.user.subscriptionStatus` from that table on every request.

The custom session shape (`id`, `subscriptionStatus`) is declared in `types/next-auth.d.ts`. If you add session fields, augment that file too.

### Supabase

Schema lives in `supabase/schema.sql` — apply it manually in the Supabase SQL editor (no migration tooling is configured). All user-scoped tables have **Row Level Security** policies that key off `auth.uid()`. The schema covers: `users`, `course_progress`, `quiz_attempts`, `certificates`, `forum_posts`, `forum_comments`, `transactions`, `achievements`, `coaching_sessions`, `session_registrations`, `email_subscriptions`.

Two distinct Supabase clients exist:
- `lib/supabase.ts` — browser/anon client using `NEXT_PUBLIC_SUPABASE_ANON_KEY`. RLS applies. Use this from client components and helpers.
- API route files (`app/api/auth/...`, `app/api/subscribe/...`) — server-side service-role client using `SUPABASE_SERVICE_ROLE_KEY`. RLS is bypassed. Use this only inside route handlers, never ship it to the client.

### Email

`app/api/subscribe/route.ts` is the only email-sending endpoint. It uses the official `resend` SDK, reads `RESEND_API_KEY` and `RESEND_FROM_EMAIL`, pulls templates from `lib/emailTemplates.ts`, and upserts into `email_subscriptions`. It sends the fixed action-plan email only when `subscriptionType === 'action_plan'`, only to a newly inserted address, and within per-IP / per-recipient / global rate limits. All user values must be HTML-escaped (`escapeHtml` in `lib/emailTemplates.ts`). The old `/api/send-email` route was removed (unused open email relay with unescaped HTML) — don't reintroduce an endpoint that emails caller-chosen addresses.

Unsubscribe (`DELETE /api/subscribe`) requires an HMAC token from `lib/unsubscribeToken.ts` (`UNSUBSCRIBE_SECRET`); without the secret it fails closed.

The endpoint degrades gracefully when `RESEND_API_KEY` or Supabase is missing — it returns success without sending. The product is designed to ship without email configured.

### Client-side state

User progress, streaks, achievements, and assessment inputs are stored in **localStorage on the device** (see `lib/gamification.ts`, `lib/notifications.ts`). The Supabase tables (`course_progress`, `quiz_attempts`, `achievements`) exist for the future logged-in flow but the calculator/funnel does not require an account. Don't assume server state for the assessment funnel.

### Calculations

`lib/calculations.ts` is the core business logic — life expectancy is **80 years**, retirement is **65**, and there's an opportunity-cost figure in **KES** (`HOURLY_VALUE_KES = 2000`). The README quotes older constants (65-year life expectancy); trust the code, not the README. `screenTimePercentage` can exceed 100% by design when screen time exceeds free time — preserve that.

### Deployment

`vercel.json` pins the framework to Next.js with a single region (`iad1`). Env vars are documented in `env.template`; the minimum to run real auth + persistence is the three Supabase keys plus `NEXTAUTH_URL` / `NEXTAUTH_SECRET`. Everything else (Google OAuth, Resend, Stripe, M-Pesa) is optional and the code paths are guarded for absence.
