# PostPilot AI

**Create. Schedule. Publish. Grow.**

AI-powered LinkedIn content automation SaaS. Users connect LinkedIn through the
official OAuth API, generate on-brand posts with AI, review/approve them, and
have approved posts published automatically on schedule.

This repo is being built **in phases**, matching the build order in the
product spec. **Phases 1–2 are done**: project foundation, auth, brand
profile / content pillars, and a working OpenAI-backed AI engine. Phases
3–9 (post composer & drafts, LinkedIn OAuth/publishing, scheduler, n8n,
analytics, billing, admin, tests/deploy) are scaffolded as placeholder
routes ready to be filled in.

## ✅ What's implemented in Phase 2

- `BrandProfile` and `ContentPillar` Mongoose models
- `/dashboard/brand` — a real form to set profession, industry, audience,
  tone/style, expertise, banned topics, and preferred CTA style, plus a
  content-pillars manager (add/remove pillars with a % content-mix target)
- `AIService` (`lib/ai/AIService.ts`) — provider-agnostic AI abstraction with:
  `generatePost`, `generateIdeas`, `rewritePost`, `improvePost`, `shortenPost`,
  `expandPost`, `changeTone`, `generateHook`, `generateCTA`, `generateHashtags`,
  `analyzeContent` (AI quality check), `generateContentCalendar`
- `OpenAIProvider` — talks to the OpenAI Chat Completions API; swappable
  behind the `AIProvider` interface without touching `AIService` or any route
- Configurable system prompt (`lib/ai/prompts.ts`) built from the user's real
  Brand Profile — no fabricated stats, no generic AI phrasing, 3–5 hashtags max
- 8 AI API routes, each authenticated, rate-limited (10 req/min/user), and
  Zod-validated: `/api/ai/generate-post`, `generate-ideas`, `rewrite`,
  `improve`, `hook`, `cta`, `hashtags`, `analyze`
- Clean error mapping: missing `OPENAI_API_KEY` → `503 AI_NOT_CONFIGURED`
  (never a fake response); no Brand Profile yet → `412 BRAND_PROFILE_REQUIRED`

## ✅ What's implemented in Phase 1

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- MongoDB/Mongoose connection singleton (`lib/mongodb/connect.ts`)
- `User` model
- Email/password auth: register, login, logout, `me`, forgot/reset password
  - Argon2-strength hashing via bcrypt (12 salt rounds)
  - JWT sessions in **httpOnly, secure, sameSite=lax** cookies (never localStorage)
  - Per-IP rate limiting on auth endpoints
  - Zod validation on every input
  - Consistent `{ success, message, code }` error contract, no leaked stack traces
- AES-256-GCM helper for encrypting LinkedIn OAuth tokens at rest (`lib/encryption/tokenCrypto.ts`) — wired up when the LinkedIn integration lands in Phase 4
- Route protection middleware for `/dashboard` and `/onboarding`
- Landing page, login/register/forgot-password pages
- Dashboard shell with the full sidebar nav from the spec (each linked page is a scaffolded placeholder until its phase)

## 🗺️ Roadmap (matches spec build order)

| Phase | Contents |
|---|---|
| 1 ✅ | Next.js app, auth, MongoDB, dashboard shell |
| 2 ✅ | Brand Profile, Content Pillars, OpenAI-backed AI service |
| 3 | Post composer, drafts, AI rewriting UI, quality scoring UI, content ideas UI |
| 4 | LinkedIn OAuth, account management, publishing adapter |
| 5 | Scheduler, calendar, queue/worker, retries, idempotency |
| 6 | n8n integration, webhooks, automation workflows |
| 7 | Analytics, performance dashboard, notifications |
| 8 | Pricing/billing architecture, AI credits, admin |
| 9 | Tests, security hardening, perf, SEO, deployment docs |

## Tech stack

Next.js · TypeScript · React · Tailwind CSS · MongoDB/Mongoose · JWT · bcrypt · Zod · React Hook Form

(OpenAI, LinkedIn API, and n8n are integrated starting Phase 2/4/6 — see roadmap.)

## Getting started

```bash
npm install
cp .env.example .env
# fill in MONGODB_URI, JWT_SECRET, and OPENAI_API_KEY to use AI generation
npm run dev
```

Once running: register an account → go to **Brand Profile** and fill it in
(required before any AI generation works) → then call the AI endpoints, e.g.:

```bash
curl -X POST http://localhost:3000/api/ai/generate-post \
  -H "Content-Type: application/json" \
  -b "postpilot_session=<your session cookie>" \
  -d '{"topic":"why code reviews matter","postType":"educational","tone":"professional"}'
```

(The Post Composer UI that calls this for you lands in Phase 3.)

App runs at `http://localhost:3000`.

### MongoDB setup

Use a local MongoDB instance or [MongoDB Atlas](https://www.mongodb.com/atlas).
Set `MONGODB_URI` in `.env`, e.g.:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/postpilot
```

### JWT / sessions

Generate a strong random `JWT_SECRET`:

```bash
openssl rand -hex 32
```

### Encryption key (needed once Phase 4 lands)

`ENCRYPTION_KEY` must be a 64-character hex string (32 bytes) for AES-256-GCM:

```bash
openssl rand -hex 32
```

## Project structure

```
postpilot-ai/
├── app/
│   ├── (auth)/            # login, register, forgot-password
│   ├── dashboard/         # protected dashboard + sidebar nav pages
│   ├── onboarding/
│   ├── api/auth/          # register, login, logout, me, password reset
│   └── page.tsx           # landing page
├── components/
│   └── dashboard/         # DashboardSidebar
├── lib/
│   ├── auth/               # password hashing, JWT, session cookie, zod schemas
│   ├── mongodb/            # connection singleton
│   ├── encryption/         # AES-256-GCM token encryption (for LinkedIn tokens)
│   └── utils/               # API response helpers, rate limiter
├── models/
│   └── User.ts
├── middleware.ts           # protects /dashboard and /onboarding
├── .env.example
└── README.md
```

## Security notes

- Passwords are hashed with bcrypt (12 rounds), never stored in plaintext.
- Sessions are httpOnly/secure/sameSite cookies — never in localStorage.
- All API inputs are validated with Zod before touching the database.
- Auth endpoints are rate-limited per IP.
- `OPENAI_API_KEY`, `LINKEDIN_CLIENT_SECRET`, OAuth tokens, and `JWT_SECRET`
  are server-only and never sent to the client.
- LinkedIn OAuth tokens (Phase 4) are encrypted with AES-256-GCM before being
  stored in MongoDB and decrypted only server-side when calling the LinkedIn API.
- No LinkedIn scraping, browser automation, or CAPTCHA bypass is used
  anywhere in this codebase — publishing goes through the official LinkedIn
  API only.

## Testing

Phase 1 ships the build/typecheck pipeline (`npx tsc --noEmit`, `next build`).
Unit/integration tests for the AI service, LinkedIn service, scheduler, and
credit system are added in Phase 9, with all external APIs mocked — real
LinkedIn publishing is never exercised in tests.

## Deployment (target, documented fully in Phase 9)

- **Frontend/API**: Vercel
- **Database**: MongoDB Atlas
- **Automation**: n8n Cloud or self-hosted n8n
- Set all `.env.example` variables as environment variables in your hosting
  provider — never commit `.env`.
