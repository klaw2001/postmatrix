# PostMatrix Project Documentation

## 1. Project Overview

PostMatrix is a full-stack SaaS application for AI-assisted social media management. It helps a business generate, organize, schedule, and publish content across multiple platforms from one dashboard.

The app combines:

- AI text generation for social media posts (OpenAI GPT-4o)
- Optional AI image generation (kie.ai)
- Multi-platform social account connections
- Scheduled and automatic publishing
- Campaign-based "autopilot" content creation
- Performance analytics and post tracking
- Advanced AI tools: content calendar planning, trend detection, and Reels script generation

Supported platforms:

- Instagram
- Facebook
- X/Twitter
- LinkedIn

## 2. Main Use Case

The main use case is helping a founder, marketer, brand, or agency manage social content faster and more consistently.

Typical user journey:

1. A user signs up or logs in (email/password or Google OAuth).
2. The user completes a 4-step onboarding: business name/industry, target audience, brand tone, and optional logo.
3. The user connects one or more social accounts via OAuth.
4. The user generates platform-specific posts with AI, or uses the Tools section for deeper planning.
5. The user edits, saves, schedules, or launches a campaign of posts.
6. A cron-powered publishing worker automatically publishes scheduled posts at the right time.
7. The user reviews analytics and top-performing posts inside the dashboard.

## 3. Product Goals

- Content creation takes too much time
- Social posting is inconsistent
- Teams manage too many tools for writing, scheduling, and publishing
- Brand voice is hard to maintain across platforms
- Businesses want automation without losing control

PostMatrix addresses this by centralizing the workflow into one product.

## 4. Core Features

### AI Content Generation

Users can generate social posts by selecting:

- Platform
- Content type
- Topic
- Additional context
- Optional image generation

The system uses business profile data (industry, tone, audience) to tailor output to the brand voice.

Generated output includes:

- Caption
- Hook
- Hashtags
- Variations
- Image prompt
- Optional generated image (kie.ai)

The generated post is automatically stored as a draft.

Relevant code:

- [app/api/content/generate/route.ts](app/api/content/generate/route.ts)
- [lib/ai/openai.ts](lib/ai/openai.ts)
- [lib/ai/kie.ts](lib/ai/kie.ts)
- [components/content/GenerateForm.tsx](components/content/GenerateForm.tsx)
- [components/content/PostEditor.tsx](components/content/PostEditor.tsx)
- [components/content/PostPreview.tsx](components/content/PostPreview.tsx)
- [components/content/PlatformMockup.tsx](components/content/PlatformMockup.tsx)

### AI Tools

Three standalone AI-powered tools are available under `/tools`:

#### Content Calendar Generator

Generates a 30-day content calendar for a selected platform based on the business profile. Returns daily post ideas aligned with the brand tone and industry.

- [app/(dashboard)/tools/content-calendar/page.tsx](app/(dashboard)/tools/content-calendar/page.tsx)
- [app/api/tools/content-calendar/route.ts](app/api/tools/content-calendar/route.ts)
- [lib/ai/tools.ts](lib/ai/tools.ts) — `generateContentCalendar()`

#### Trend Detection

Identifies 8 trending content opportunities relevant to the business industry. Returns topics, angles, and suggested post ideas based on current trends.

- [app/(dashboard)/tools/trend-detection/page.tsx](app/(dashboard)/tools/trend-detection/page.tsx)
- [app/api/tools/trend-detection/route.ts](app/api/tools/trend-detection/route.ts)
- [lib/ai/tools.ts](lib/ai/tools.ts) — `generateTrendDetection()`

#### Reels Script Generator

Generates viral Reels scripts including shot lists, dialogue, and music suggestions. Optimized for Instagram/TikTok short-form video content.

- [app/(dashboard)/tools/reels-script/page.tsx](app/(dashboard)/tools/reels-script/page.tsx)
- [app/api/tools/reels-script/route.ts](app/api/tools/reels-script/route.ts)
- [lib/ai/tools.ts](lib/ai/tools.ts) — `generateReelsScript()`

### Autopilot Campaigns

The Autopilot flow creates a multi-day campaign for a selected platform. The user provides a topic, campaign duration, start date, and schedule time. The backend generates a sequence of posts stored as scheduled content tied to a campaign.

Useful for:

- Product launches
- Weekly or monthly campaigns
- Promotional sequences
- Always-on brand posting

Relevant code:

- [app/(dashboard)/autopilot/page.tsx](app/(dashboard)/autopilot/page.tsx)
- [app/api/content/campaigns/route.ts](app/api/content/campaigns/route.ts)
- [app/api/content/campaigns/[id]/route.ts](app/api/content/campaigns/[id]/route.ts)

### Social Account Connections

Users connect and disconnect supported social platforms through OAuth-based flows. Access tokens are stored encrypted (AES-256-GCM) in the database. Connected accounts are used for publishing scheduled or manual posts.

Relevant code:

- [app/(dashboard)/accounts/page.tsx](app/(dashboard)/accounts/page.tsx)
- [app/api/social/connect/[platform]/route.ts](app/api/social/connect/[platform]/route.ts)
- [app/api/social/connect/[platform]/callback/route.ts](app/api/social/connect/[platform]/callback/route.ts)
- [app/api/social/disconnect/route.ts](app/api/social/disconnect/route.ts)
- [lib/social/instagram.ts](lib/social/instagram.ts)
- [lib/social/facebook.ts](lib/social/facebook.ts)
- [lib/social/twitter.ts](lib/social/twitter.ts)
- [lib/social/linkedin.ts](lib/social/linkedin.ts)

### Scheduling and Auto-Publishing

Posts can be stored as drafts, scheduled for later, or published immediately. The cron publishing worker:

- Finds due posts
- Acquires a distributed Redis lock per post to prevent duplicate processing
- Retrieves the correct social account and decrypts tokens
- Publishes to the target platform
- Updates post status, retry count, and error state
- Queues failed posts for retry

Relevant code:

- [app/api/cron/publish/route.ts](app/api/cron/publish/route.ts)
- [app/api/social/publish/route.ts](app/api/social/publish/route.ts)
- [lib/queue.ts](lib/queue.ts)

### Analytics Dashboard

The analytics section aggregates post performance and gives users visibility into:

- Total engagement, likes, comments, and shares
- Platform distribution
- Top performing posts
- Engagement trends over time

Relevant code:

- [app/(dashboard)/analytics/page.tsx](app/(dashboard)/analytics/page.tsx)
- [app/api/analytics/route.ts](app/api/analytics/route.ts)
- [components/analytics/EngagementChart.tsx](components/analytics/EngagementChart.tsx)
- [components/analytics/PlatformChart.tsx](components/analytics/PlatformChart.tsx)
- [components/analytics/TopPosts.tsx](components/analytics/TopPosts.tsx)

### Content Templates

Users can create and manage reusable content templates for their business.

Relevant code:

- [app/api/templates/route.ts](app/api/templates/route.ts)

## 5. High-Level Architecture

### Frontend

Built with Next.js 14 App Router and TypeScript. Route groups:

- `(auth)` — login and register pages
- `(dashboard)` — all protected dashboard pages with shared layout and sidebar
- `onboarding` — business setup flow (outside dashboard layout)

Key UI areas:

- Dashboard — stats cards, recent activity, quick actions
- Generate — AI post creation, post editor, platform mockup preview
- Calendar — scheduled content calendar view
- Autopilot — multi-day campaign generation
- Accounts — social platform connections
- Analytics — performance reporting with charts
- Settings — user and business settings
- Tools — content calendar planner, trend detection, Reels script generator
- Onboarding — 4-step business profile setup

### Backend

Next.js route handlers under `app/api`. Handles:

- Authentication (NextAuth v5 with JWT strategy)
- Business CRUD
- Content generation and post CRUD
- Campaign creation and management
- Social account OAuth flows
- Manual and scheduled publishing
- AI tools (calendar, trends, scripts)
- Analytics aggregation
- Cron-based background publishing

### Persistence

Prisma with PostgreSQL (`@prisma/adapter-pg`). The schema stores users, OAuth accounts, sessions, businesses, social accounts, posts, campaigns, and content templates.

### Background Processing

Scheduled publishing is handled by a cron endpoint (`/api/cron/publish`). Upstash Redis is used for:

- Distributed post locks (`acquirePostLock`, `releasePostLock`)
- Platform-level rate limiting (`checkRateLimit`)
- Retry queue for failed posts (`queueRetry`, `getDueRetries`)

### Security

Social account access tokens and refresh tokens are encrypted with AES-256-GCM before storage and decrypted at publish time. Encryption is implemented in [lib/utils.ts](lib/utils.ts).

## 6. Authentication and Access Control

Authentication uses NextAuth v5 (beta) / Auth.js with:

- Credentials provider (email + bcrypt password)
- Google OAuth provider
- Prisma adapter for session/account persistence
- JWT session strategy

`auth.config.ts` is edge-compatible and used by middleware. `lib/auth.ts` extends it with the Prisma adapter and full credentials validation.

The middleware protects: `/dashboard`, `/calendar`, `/generate`, `/accounts`, `/analytics`, `/settings`, `/onboarding`, and `/tools/*`. Unauthenticated users are redirected to `/login` with a `callbackUrl`. Authenticated users visiting `/login` or `/register` are redirected to `/dashboard`.

Relevant code:

- [lib/auth.ts](lib/auth.ts)
- [auth.config.ts](auth.config.ts)
- [middleware.ts](middleware.ts)
- [types/next-auth.d.ts](types/next-auth.d.ts)

## 7. Database Model Summary

Prisma schema: [prisma/schema.prisma](prisma/schema.prisma)

### `User`

Auth identity. Has many businesses.

Fields: `id`, `email` (unique), `name`, `image`, `password`, `emailVerified`, `createdAt`, `updatedAt`

### `Account`

OAuth provider account linked to a user (NextAuth model). Stores `provider`, `providerAccountId`, `access_token`, `refresh_token`, `expires_at`.

### `Session`

NextAuth session. Fields: `sessionToken` (unique), `userId`, `expires`.

### `VerificationToken`

Email verification token. Fields: `identifier`, `token` (unique), `expires`.

### `Business`

Brand or company profile — the central context used for AI generation.

Fields: `name`, `industry`, `description`, `targetAudience`, `tone`, `logo`

Relations: `socialAccounts`, `posts`, `campaigns`, `contentTemplates`

### `SocialAccount`

A connected social platform for a business. Unique per `[businessId, platform]`.

Fields: `platform`, `platformUserId`, `username`, `accessToken` (encrypted), `refreshToken` (encrypted), `expiresAt`, `isActive`

### `Post`

A single piece of generated or manually created content.

Fields:
- Content: `caption`, `hashtags` (array), `imageUrl`, `imagePrompt`, `hook`, `variations`
- Platform: `platform`, `status` (draft/scheduled/published/failed)
- Scheduling: `scheduledFor`, `publishedAt`
- Publishing: `platformPostId`, `errorMessage`, `retryCount`
- Metrics: `likes`, `comments`, `shares`, `impressions`
- AI metadata: `generatedTopic`, `generatedContext`, `contentType`, `tokenUsage`, `estimatedCost`
- Campaign link: `campaignId` (optional)

### `Campaign`

An Autopilot batch of posts for a multi-day schedule.

Fields: `name`, `platform`, `topic`, `durationDays`, `scheduleTime`, `timezone`, `status`, `startDate`, `postCount`

### `ContentTemplate`

Reusable content template for a business.

Fields: `name`, `category`, `template`, `isActive`

## 8. Main Application Flows

### Flow A: First-Time User

1. User registers (credentials) or logs in via Google.
2. User completes 4-step onboarding: business info → target audience → brand tone → logo (optional).
3. Business profile is created via `POST /api/business`.
4. User enters the protected dashboard.

### Flow B: Connect a Platform

1. User opens Accounts page.
2. User initiates OAuth for a platform via `/api/social/connect/[platform]`.
3. Callback exchanges the code for tokens, encrypts them, stores `SocialAccount`.
4. Account becomes available for publishing.

### Flow C: Generate a Single Post

1. User opens Generate page and fills in the form.
2. `POST /api/content/generate` validates input against Zod schema.
3. OpenAI GPT-4o generates caption, hook, hashtags, variations, image prompt.
4. Optionally, kie.ai generates an image from the prompt (polling until complete).
5. Draft post saved to database.
6. User previews in platform mockup, edits, and saves/schedules.

### Flow D: Launch Autopilot Campaign

1. User creates a campaign with topic, duration, platform, start date, and time.
2. Backend generates N posts via `POST /api/content/campaigns`.
3. Posts are stored with individual `scheduledFor` timestamps.
4. Cron worker publishes each post at the right time.

### Flow E: Use AI Tools

1. User opens Tools section (Content Calendar, Trend Detection, or Reels Script).
2. User submits relevant parameters.
3. `lib/ai/tools.ts` calls OpenAI with a specialized system prompt.
4. Structured results (calendar days, trend topics, script sections) are returned and displayed.

### Flow F: Background Publishing (Cron)

1. `/api/cron/publish` is called by a scheduler (e.g., Vercel Cron).
2. Worker queries for posts where `status = scheduled` and `scheduledFor <= now`.
3. For each post, a Redis lock is acquired.
4. Token is decrypted, platform publish function is called.
5. On success: status → `published`, `publishedAt` set.
6. On failure: `retryCount` incremented, post queued for retry, error message stored.

### Flow G: Review Analytics

1. Published posts accumulate engagement metrics.
2. `GET /api/analytics` aggregates totals and platform breakdowns.
3. Dashboard renders charts and top posts.

## 9. Routes Reference

### UI Routes

| Route | Description |
|-------|-------------|
| `/` | Marketing landing page |
| `/login` | Email/Google login |
| `/register` | Account creation |
| `/onboarding` | 4-step business setup |
| `/dashboard` | Stats, recent activity, quick actions |
| `/generate` | AI post creation with editor and preview |
| `/calendar` | Scheduled content calendar |
| `/autopilot` | Multi-day campaign builder |
| `/accounts` | Social platform connections |
| `/analytics` | Performance charts and top posts |
| `/settings` | User and business settings |
| `/tools/content-calendar` | 30-day content calendar generator |
| `/tools/trend-detection` | Trending topic identification |
| `/tools/reels-script` | Viral Reels script generator |

### API Routes

| Route | Method(s) | Description |
|-------|-----------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/auth/register` | POST | Credentials signup |
| `/api/business` | GET/POST/PATCH | Business profile CRUD |
| `/api/content/generate` | POST | Generate AI-assisted post |
| `/api/content/posts` | GET/POST | List or create posts |
| `/api/content/posts/[id]` | GET/PUT/DELETE | Individual post operations |
| `/api/content/campaigns` | GET/POST | List or create campaigns |
| `/api/content/campaigns/[id]` | GET/PUT/DELETE | Individual campaign operations |
| `/api/social/connect/[platform]` | GET | Start OAuth flow |
| `/api/social/connect/[platform]/callback` | GET | Finish OAuth, store tokens |
| `/api/social/disconnect` | POST | Remove connected account |
| `/api/social/publish` | POST | Manually publish a post |
| `/api/tools/content-calendar` | POST | Generate 30-day content calendar |
| `/api/tools/trend-detection` | POST | Detect trending topics |
| `/api/tools/reels-script` | POST | Generate Reels script |
| `/api/analytics` | GET | Aggregated post performance |
| `/api/templates` | GET/POST | Content template CRUD |
| `/api/cron/publish` | GET | Background scheduled publish worker |

## 10. Shared Utilities

### `lib/utils.ts`

| Export | Description |
|--------|-------------|
| `cn()` | Merges Tailwind classes (clsx + tailwind-merge) |
| `PLATFORM_COLORS` | Color scheme per platform |
| `PLATFORM_CHAR_LIMITS` | Character limits (Twitter: 280, etc.) |
| `INDUSTRIES` | 19 industry categories for onboarding |
| `TONES` | 5 brand tone options |
| `CONTENT_TYPES` | 5 content type options |
| `formatNumber()` | Formats large numbers (1.2k, 3.4M) |
| `getEngagementRate()` | Calculates engagement percentage |
| `truncate()` | Truncates a string to a max length |
| `encryptToken()` | AES-256-GCM encrypt an OAuth token |
| `decryptToken()` | AES-256-GCM decrypt a stored token |

### Zod Validation Schemas

| File | Purpose |
|------|---------|
| [lib/validations/business.ts](lib/validations/business.ts) | Business creation/update |
| [lib/validations/post.ts](lib/validations/post.ts) | Post creation/update |
| [lib/validations/generate.ts](lib/validations/generate.ts) | Content generation request |
| [lib/validations/tools.ts](lib/validations/tools.ts) | Content calendar, trend detection, Reels script |

### `lib/queue.ts` — Upstash Redis

| Function | Description |
|----------|-------------|
| `acquirePostLock()` | Acquire distributed lock to prevent double-publishing |
| `releasePostLock()` | Release lock after processing |
| `checkRateLimit()` | Rate limit per platform/account |
| `queueRetry()` | Queue a failed post for retry |
| `getDueRetries()` | Fetch retry-ready posts |

## 11. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| UI | React 18, Tailwind CSS, shadcn/ui |
| Icons | Lucide React |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| State | TanStack React Query |
| Auth | NextAuth v5 (beta) / Auth.js |
| Database | PostgreSQL via Prisma 7 + `@prisma/adapter-pg` |
| AI Text | OpenAI SDK (GPT-4o) |
| AI Images | kie.ai |
| Social APIs | Instagram Graph API, Facebook Graph API, Twitter API v2, LinkedIn API |
| Queue/Cache | Upstash Redis |
| File Upload | UploadThing |
| Drag-and-Drop | @hello-pangea/dnd |
| Toasts | Sonner |
| Deployment | Vercel (vercel.json present) |

Relevant files:

- [package.json](package.json)
- [next.config.mjs](next.config.mjs)
- [tailwind.config.ts](tailwind.config.ts)
- [prisma/schema.prisma](prisma/schema.prisma)
- [vercel.json](vercel.json)

## 12. Component Map

### Dashboard

| Component | Description |
|-----------|-------------|
| [components/dashboard/Sidebar.tsx](components/dashboard/Sidebar.tsx) | Navigation sidebar |
| [components/dashboard/StatsCards.tsx](components/dashboard/StatsCards.tsx) | KPI metric cards |
| [components/dashboard/RecentActivity.tsx](components/dashboard/RecentActivity.tsx) | Activity feed |
| [components/dashboard/QuickActions.tsx](components/dashboard/QuickActions.tsx) | Action shortcuts |

### Content

| Component | Description |
|-----------|-------------|
| [components/content/GenerateForm.tsx](components/content/GenerateForm.tsx) | AI generation form |
| [components/content/PostEditor.tsx](components/content/PostEditor.tsx) | Post editing UI |
| [components/content/PostsList.tsx](components/content/PostsList.tsx) | Posts list view |
| [components/content/PostPreview.tsx](components/content/PostPreview.tsx) | Post preview panel |
| [components/content/PlatformMockup.tsx](components/content/PlatformMockup.tsx) | Platform-specific post mockup |

### Calendar

| Component | Description |
|-----------|-------------|
| [components/calendar/ContentCalendar.tsx](components/calendar/ContentCalendar.tsx) | Calendar grid |
| [components/calendar/PostCard.tsx](components/calendar/PostCard.tsx) | Post card within calendar |

### Analytics

| Component | Description |
|-----------|-------------|
| [components/analytics/EngagementChart.tsx](components/analytics/EngagementChart.tsx) | Engagement over time chart |
| [components/analytics/PlatformChart.tsx](components/analytics/PlatformChart.tsx) | Per-platform breakdown chart |
| [components/analytics/TopPosts.tsx](components/analytics/TopPosts.tsx) | Top performing posts list |

### Shared

| Component | Description |
|-----------|-------------|
| [components/shared/PlatformBadge.tsx](components/shared/PlatformBadge.tsx) | Colored platform indicator badge |
| [components/shared/LoadingSkeleton.tsx](components/shared/LoadingSkeleton.tsx) | Loading placeholder states |
| [components/providers.tsx](components/providers.tsx) | React Query + theme providers |

## 13. Environment Variables

The following environment variables are required (see `.env.example`):

- `DATABASE_URL` — PostgreSQL connection string
- `NEXTAUTH_SECRET` — NextAuth JWT secret
- `NEXTAUTH_URL` — App base URL
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth
- `OPENAI_API_KEY` — OpenAI API key
- `KIE_API_KEY` — kie.ai image generation key
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — Redis for queue/locking
- `TOKEN_ENCRYPTION_KEY` — AES-256-GCM key for social token encryption
- `INSTAGRAM_CLIENT_ID` / `INSTAGRAM_CLIENT_SECRET`
- `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET`
- `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET`
- `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET`

## 14. Why This Project Matters

PostMatrix turns several fragmented tasks into one workflow:

- planning content (Tools: Content Calendar, Trend Detection)
- generating captions and creatives (AI generation with GPT-4o and kie.ai)
- scheduling posts (calendar view, autopilot campaigns)
- publishing automatically (cron worker with Redis locking)
- measuring results (analytics dashboard)

Its strongest use case is for businesses that want consistent social media output without spending hours every day writing and posting manually.
