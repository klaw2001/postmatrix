# PostMatrix — AI-Powered Social Media Automation

A full-stack SaaS platform for generating, scheduling, and auto-publishing AI-powered social media content across Instagram, Facebook, X/Twitter, and LinkedIn.

## Tech Stack

- **Next.js 14** (App Router) + TypeScript
- **Prisma 7** + PostgreSQL (via `@prisma/adapter-pg`)
- **NextAuth.js v5** (Auth.js) — Google OAuth + Credentials
- **OpenAI GPT-4o** — AI content generation (captions, hooks, hashtags)
- **kie.ai Nano Banana 2** — AI image generation
- **Upstash Redis** — scheduling queue + distributed locks
- **Tailwind CSS** + shadcn/ui — premium dark theme (deep purple + gold)
- **React Query** — client-side data fetching
- **@hello-pangea/dnd** — drag-and-drop calendar

## Features

- AI-powered content generation (captions, hooks, hashtags, image prompts)
- AI image generation tailored per platform dimensions
- Multi-platform OAuth + publishing: Instagram, Facebook, X/Twitter, LinkedIn
- Auto-publishing via Vercel Cron (every minute, with Redis deduplication)
- Drag-and-drop content calendar (monthly view, reschedule by dragging)
- Analytics dashboard (engagement trends, platform distribution, top posts)
- 4-step onboarding wizard (business profile setup)
- Business profile: industry, tone, target audience context for AI

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in all values. Key ones:

| Variable | How to get it |
|---|---|
| `DATABASE_URL` | Neon / Supabase / Railway / local PostgreSQL |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `AUTH_GOOGLE_ID/SECRET` | Google Cloud Console → OAuth 2.0 credentials |
| `OPENAI_API_KEY` | platform.openai.com |
| `KIE_AI_API_KEY` | kie.ai dashboard |
| `UPSTASH_REDIS_REST_URL/TOKEN` | console.upstash.com |
| `CRON_SECRET` | Any random string |
| `ENCRYPTION_KEY` | `openssl rand -hex 32` |

### 3. Push database schema

```bash
npx prisma generate
npx prisma db push
```

### 4. Run dev server

```bash
npm run dev
```

Visit http://localhost:3000

### 5. Test the cron endpoint locally

```bash
curl -H "Authorization: Bearer YOUR_CRON_SECRET" \
  http://localhost:3000/api/cron/publish
```

## Project Structure

```
app/
  (auth)/login|register/       Auth pages
  (dashboard)/                 Protected routes (checks for business profile)
    dashboard/                 Stats + activity feed
    generate/                  AI content generation
    calendar/                  Drag-and-drop content calendar
    accounts/                  Connect social platforms
    analytics/                 Performance charts
    settings/                  Profile + business settings
  onboarding/                  Business setup wizard
  api/
    auth/[...nextauth]/        NextAuth v5 handlers
    business/                  Business CRUD
    content/generate/          AI generation endpoint (OpenAI + kie.ai)
    content/posts/[id]/        Post CRUD
    social/connect/[platform]/ OAuth initiation + callback
    social/publish/            Manual publish trigger
    analytics/                 Analytics aggregation
    cron/publish/              Scheduled publishing worker

lib/
  auth.ts                      NextAuth v5 config
  prisma.ts                    Prisma singleton (pg adapter for Prisma 7)
  queue.ts                     Upstash Redis locks + rate limiting
  ai/openai.ts                 GPT-4o content generation
  ai/kie.ts                    kie.ai image generation
  social/                      Platform publish + OAuth exchange
  validations/                 Shared Zod schemas
```

## Deployment (Vercel)

1. Connect GitHub repo to Vercel
2. Add all env vars in Vercel dashboard
3. Deploy — vercel.json auto-configures the cron job (every minute)

## Architecture Notes

- **Prisma 7**: DB URL in prisma.config.ts (not schema.prisma). Uses @prisma/adapter-pg.
- **NextAuth v5**: `await auth()` everywhere. Adapter is @auth/prisma-adapter.
- **Scheduling**: Vercel Cron calls /api/cron/publish every minute. Redis locks prevent double-publish.
- **Token security**: OAuth tokens encrypted with AES-256-GCM before DB storage.
- **DnD**: @hello-pangea/dnd (React 18 compatible fork of react-beautiful-dnd).
- **Session strategy**: JWT (no extra DB lookups for session validation).

## Social Platform Setup

| Platform | Required Scopes |
|---|---|
| Instagram | instagram_basic, instagram_content_publish |
| Facebook | pages_manage_posts, pages_show_list |
| X/Twitter | tweet.write, users.read, offline.access |
| LinkedIn | r_liteprofile, w_member_social |
