# PageForge

**AI-powered landing page generator.** Describe your product in plain English → Gemini AI builds a complete, responsive landing page → edit it in a live split-pane editor → publish to a unique public URL in one click.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Authentication](#authentication)
- [Credits & Billing](#credits--billing)
- [AI Generation](#ai-generation)
- [Editor](#editor)
- [Analytics](#analytics)
- [GitHub Push](#github-push)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Architecture Decisions](#architecture-decisions)

---

## Overview

PageForge is a full-stack SaaS application that lets anyone create a professional landing page without writing a single line of code. A user types a product description, the AI generates a complete self-contained HTML page (with embedded CSS and animations), and the page can be edited, refined, and published — all within the same browser tab.

New users receive **5 free credits**. Each AI generation costs 1 credit. Additional credits are purchased via Stripe.

---

## Features

| Area | What's included |
|---|---|
| **Landing page** | Marketing site with hero, features, how-it-works, testimonials, pricing, and CTA |
| **Auth** | Email/password sign-up, Google OAuth, GitHub OAuth |
| **Dashboard** | Project grid with live status, 7-day sparkline analytics, total view counters, credit balance |
| **AI Generation** | Prompt modal → Gemini 2.0 Flash → full HTML page created in ~20 seconds |
| **AI Edit panel** | Chat-style slide-in panel; send natural-language instructions to refine any section; quick-edit chips; undo history; ⌘↵ shortcut |
| **Editor** | Split / code / preview modes; live HTML editing; 1.5 s auto-save; manual save; publish with shareable link |
| **Published pages** | Public `/p/[slug]` renders the full AI-generated page with no dependencies |
| **Page analytics** | Per-project daily view tracking; 7-day sparkline per project card; total views stat |
| **Credits** | 5 free credits on sign-up; real-time balance in header; buy more via Stripe (3 packages) |
| **Stripe billing** | One-time credit purchases; Stripe checkout; webhook confirms payment and adds credits |
| **Splash screen** | Animated logo + progress bar shown once per session |

---

## Tech Stack

### Frontend
- **Next.js 15** — App Router, React Server Components, server actions
- **React 19** — UI library
- **Tailwind CSS v4** — Utility-first CSS (`@import "tailwindcss"` + `@theme {}`)
- **Framer Motion** — Page transitions, modal animations, sparkline entrances
- **Zustand** — Client-side editor state
- **Lucide React** — Icon set
- **Sonner** — Toast notifications

### Backend
- **Next.js API routes** — All product API endpoints (generate, refine, projects, publish, credits, Stripe)
- **Express (API server)** — Separate service for infrastructure-level routes (health check, future extensibility)
- **Better Auth** — Session management, OAuth providers, `databaseHooks` for credit provisioning
- **Drizzle ORM** — Type-safe SQL query builder
- **PostgreSQL** — Primary database

### AI
- **Gemini 2.0 Flash** (`@google/generative-ai`) — Generates and refines full HTML landing pages

### Payments
- **Stripe** — One-time credit purchases, Stripe Checkout, webhook verification

### Infrastructure
- **pnpm workspaces** — Monorepo package management
- **Node.js 24**, **TypeScript 5.9**
- **Replit** — Hosting, secrets management, deployment

---

## Project Structure

```
pageforge/
├── artifacts/
│   ├── landing-gen/              # Next.js 15 app (main product)
│   │   └── src/
│   │       ├── app/
│   │       │   ├── (auth)/       # Sign-in / Sign-up pages
│   │       │   ├── (protected)/  # Dashboard + Editor (auth-gated)
│   │       │   │   ├── dashboard/
│   │       │   │   └── editor/[id]/
│   │       │   ├── p/[slug]/     # Public published pages
│   │       │   └── api/
│   │       │       ├── auth/         # Better Auth handler
│   │       │       ├── credits/      # GET credits balance
│   │       │       ├── generate/     # POST — AI page generation
│   │       │       ├── projects/     # CRUD for user projects
│   │       │       ├── publish/[id]/ # POST — publish a project
│   │       │       ├── refine/[id]/  # POST — AI edit via chat
│   │       │       └── stripe/
│   │       │           ├── checkout/ # POST — create Stripe checkout session
│   │       │           └── webhook/  # POST — handle Stripe events
│   │       ├── components/
│   │       │   ├── sparkline.tsx     # SVG sparkline chart component
│   │       │   └── ui/               # shadcn/ui component stubs
│   │       ├── lib/
│   │       │   ├── auth.ts           # Better Auth server config + DB hooks
│   │       │   ├── auth-client.ts    # Better Auth browser client
│   │       │   ├── db.ts             # DB client re-export
│   │       │   ├── gemini.ts         # Gemini AI: generate + refine
│   │       │   ├── stripe.ts         # Stripe client + credit packages config
│   │       │   └── utils.ts          # generateId, timeAgo, cn helpers
│   │       └── store/
│   │           └── editor.ts         # Zustand store for editor state
│   └── api-server/                   # Express API server (port 8080)
│       └── src/
│           ├── app.ts
│           ├── index.ts
│           └── routes/
├── lib/
│   └── db/                           # @workspace/db — shared DB package
│       └── src/
│           ├── index.ts              # Drizzle client + schema exports
│           └── schema/
│               ├── auth.ts           # Better Auth tables (user, session, account, verification)
│               ├── projects.ts       # Projects table
│               ├── page-views.ts     # Daily page view counters
│               └── user-credits.ts   # Per-user credit balance + Stripe customer ID
├── scripts/
│   └── src/
│       └── seed-stripe-products.ts   # Creates credit packages in Stripe
├── scripts/
│   └── push-to-github.sh             # One-time script to push to GitHub
└── pnpm-workspace.yaml
```

---

## Getting Started

### Prerequisites
- Node.js 24+
- pnpm 9+
- PostgreSQL database
- Gemini API key
- (Optional) Google OAuth credentials
- (Optional) GitHub OAuth credentials
- (Optional) Stripe account

### 1. Install dependencies
```bash
pnpm install
```

### 2. Set environment variables
Copy the variables listed in [Environment Variables](#environment-variables) into your `.env` or Replit Secrets.

### 3. Push the database schema
```bash
pnpm --filter @workspace/db run push
```

### 4. Start development servers
Both servers are managed as Replit Workflows and start automatically. To start manually:

```bash
# Next.js app (main product)
pnpm --filter @workspace/landing-gen run dev

# Express API server
pnpm --filter @workspace/api-server run dev
```

The Next.js app is available at **port 23245** (proxied at `/` in Replit).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | ✅ | Random secret for Better Auth session signing |
| `GEMINI_API_KEY` | ✅ | Google Gemini API key |
| `GOOGLE_CLIENT_ID` | OAuth | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth | Google OAuth client secret |
| `GITHUB_CLIENT_ID` | OAuth | GitHub OAuth app client ID |
| `GITHUB_CLIENT_SECRET` | OAuth | GitHub OAuth app client secret |
| `BETTER_AUTH_URL` | Production | Full origin URL (e.g. `https://pageforge.replit.app`) |
| `STRIPE_SECRET_KEY` | Billing | Stripe secret key (fallback if not using Replit connector) |
| `STRIPE_WEBHOOK_SECRET` | Billing | Stripe webhook signing secret |
| `STRIPE_PRICE_STARTER` | Billing | Stripe price ID for 10-credit pack ($5) |
| `STRIPE_PRICE_POPULAR` | Billing | Stripe price ID for 25-credit pack ($10) |
| `STRIPE_PRICE_PRO` | Billing | Stripe price ID for 60-credit pack ($20) |
| `GITHUB_PAT` | GitHub push | Personal Access Token for pushing to GitHub |

---

## Database

Managed via **Drizzle ORM** with a PostgreSQL backend. Schema lives in `lib/db/src/schema/`.

### Tables

#### `user` (Better Auth managed)
| Column | Type | Notes |
|---|---|---|
| `id` | text PK | |
| `name` | text | |
| `email` | text unique | |
| `email_verified` | boolean | |
| `image` | text | Avatar URL |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

#### `projects`
| Column | Type | Notes |
|---|---|---|
| `id` | text PK | `generateId()` |
| `user_id` | text FK → user | Cascade delete |
| `title` | text | AI-generated title |
| `prompt` | text | User's original description |
| `html_content` | text | Full self-contained HTML |
| `status` | text | `draft` or `published` |
| `published_slug` | text unique | URL-safe slug for public page |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | Auto-updated |

#### `page_views`
Tracks daily view counts per published project for sparkline analytics.

| Column | Type | Notes |
|---|---|---|
| `id` | text PK | |
| `project_id` | text FK → projects | Cascade delete |
| `viewed_on` | date | ISO date string |
| `count` | integer | Incremented on each visit |
| `updated_at` | timestamptz | |

Unique constraint on `(project_id, viewed_on)` — upsert increments count.

#### `user_credits`
| Column | Type | Notes |
|---|---|---|
| `user_id` | text PK FK → user | Cascade delete |
| `credits` | integer | Default: 5 |
| `stripe_customer_id` | text | Created on first checkout |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

### Schema commands
```bash
# Push schema changes to DB (dev only — no migration files)
pnpm --filter @workspace/db run push

# Generate migration files (if needed)
pnpm --filter @workspace/db run generate
```

---

## Authentication

Powered by **Better Auth** with three providers:

| Method | Route |
|---|---|
| Email + Password | `POST /api/auth/sign-up/email`, `POST /api/auth/sign-in/email` |
| Google OAuth | `/api/auth/sign-in/social?provider=google` |
| GitHub OAuth | `/api/auth/sign-in/social?provider=github` |

Sessions are stored in HTTP-only cookies. The Next.js middleware at `src/middleware.ts` protects all `/dashboard` and `/editor/*` routes — unauthenticated requests are redirected to `/sign-in`.

**New user hook:** `databaseHooks.user.create.after` in `src/lib/auth.ts` automatically inserts a `user_credits` row with 5 credits when any new account is created (email, Google, or GitHub).

---

## Credits & Billing

### Free tier
Every new user starts with **5 free credits**. 1 credit = 1 AI-generated page.

### Purchasing credits
Credits are sold in three one-time packages via Stripe Checkout:

| Package | Credits | Price | Per credit |
|---|---|---|---|
| Starter | 10 | $5 | 50¢ |
| Popular ⭐ | 25 | $10 | 40¢ |
| Pro | 60 | $20 | 33¢ |

### Payment flow
1. User clicks **Buy Credits** → selects a package
2. `POST /api/stripe/checkout` creates a Stripe Checkout Session (one-time payment mode)
3. User completes payment on Stripe's hosted page
4. Stripe sends `checkout.session.completed` to `POST /api/stripe/webhook`
5. Webhook verifies signature and atomically increments `user_credits.credits`
6. User is redirected back to `/dashboard?credits=success` with updated balance

### Setting up Stripe products (one-time)
After connecting Stripe, run the seed script to create products and get price IDs:
```bash
STRIPE_SECRET_KEY=sk_test_... pnpm --filter @workspace/scripts exec tsx src/seed-stripe-products.ts
```
Copy the printed price IDs into your environment secrets (`STRIPE_PRICE_STARTER`, etc.).

---

## AI Generation

Powered by **Gemini 2.0 Flash** via `@google/generative-ai`.

### Page generation (`POST /api/generate`)
1. Validates user is authenticated and has ≥ 1 credit
2. Sends the user's prompt to `generateLandingPage()` in `src/lib/gemini.ts`
3. Gemini returns a JSON object `{ title, html }` — the HTML is a complete self-contained document with embedded CSS, fonts, and optional JavaScript
4. Atomically decrements credits by 1
5. Saves the project to the DB and returns it
6. Client redirects to the editor

### AI refinement (`POST /api/refine/[id]`)
Used by the AI Edit panel in the editor:
1. Takes the current full HTML + a natural-language instruction (e.g. "make the hero darker")
2. Sends both to `refineLandingPage()` which instructs Gemini to return an updated version of the full HTML with only the requested change applied
3. Saves and returns the new HTML — no additional credit charge

---

## Editor

The editor (`/editor/[id]`) is a full-screen split-pane code editor with three modes:

| Mode | Description |
|---|---|
| **Split** | Code on the left, live preview on the right |
| **Code** | Full-width code editor |
| **Preview** | Full-width iframe preview |

### Features
- **Auto-save** — changes debounced 1.5 s then persisted via `PATCH /api/projects/[id]`
- **Manual save** — `⌘S` or Save button
- **Publish** — generates a unique slug and makes the page publicly accessible at `/p/[slug]`
- **Copy link** — copies the live URL to clipboard
- **AI Edit panel** — 360 px slide-in panel on the right with:
  - Chat-style interface (user + AI message bubbles)
  - Quick-edit chips for common transformations
  - Undo history (reverts to previous HTML snapshot)
  - `⌘↵` to send instruction
  - Animated "thinking" indicator during generation

---

## Analytics

Page views are tracked server-side using Next.js 15's `after()` API — the tracking runs after the response is sent and never blocks page load.

Each visit to `/p/[slug]` upserts a row in `page_views` for that day's date, incrementing the count. The dashboard fetches the last 7 days of data per project and renders:

- **Sparkline chart** — SVG polyline with gradient fill (custom `<Sparkline>` component, no library)
- **Total views** label with today's delta (green/red trend indicator)
- **Top-line stats** — total pages, total published, total views across all projects

---

## GitHub Push

The project is connected to GitHub at [github.com/namondomukete-lab/pageforge](https://github.com/namondomukete-lab/pageforge).

To push the latest code, run the provided script in the **Shell tab**:
```bash
bash scripts/push-to-github.sh
```

This configures the `github` remote using your saved `GITHUB_PAT` secret and force-pushes `main`.

---

## API Reference

All routes are in `artifacts/landing-gen/src/app/api/`.

### Auth
| Method | Route | Description |
|---|---|---|
| `ALL` | `/api/auth/[...all]` | Better Auth catch-all handler |

### Projects
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/projects` | ✅ | List all user projects |
| `POST` | `/api/projects` | ✅ | Create empty project |
| `PATCH` | `/api/projects/[id]` | ✅ | Update project content |
| `DELETE` | `/api/projects/[id]` | ✅ | Delete project |
| `POST` | `/api/publish/[id]` | ✅ | Publish project → assign slug |

### AI
| Method | Route | Auth | Credits | Description |
|---|---|---|---|---|
| `POST` | `/api/generate` | ✅ | −1 | Generate new page from prompt |
| `POST` | `/api/refine/[id]` | ✅ | free | Refine existing page with instruction |

### Credits & Billing
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/credits` | ✅ | Get current credit balance |
| `POST` | `/api/stripe/checkout` | ✅ | Create Stripe Checkout session |
| `POST` | `/api/stripe/webhook` | — | Handle Stripe webhook events |

### Public
| Method | Route | Description |
|---|---|---|
| `GET` | `/p/[slug]` | Render published landing page |

---

## Deployment

PageForge is deployed via **Replit Deployments**.

### Before deploying
1. Set `BETTER_AUTH_URL` to your production domain (e.g. `https://pageforge.replit.app`)
2. Configure Stripe with **live** API keys (not test keys)
3. Ensure `DATABASE_URL` points to your production PostgreSQL instance
4. Run the Stripe seed script against your live Stripe account to create products

### Deploying
Click **Publish** in the Replit workspace. Replit builds the Next.js app, runs health checks, and serves it over HTTPS on your `.replit.app` domain (or a custom domain if configured).

---

## Architecture Decisions

### Why self-contained HTML?
Gemini generates a single HTML file with all CSS embedded. This means:
- No build step for published pages
- No runtime dependencies (no React, no Tailwind)
- The page works forever even if PageForge shuts down
- `dangerouslySetInnerHTML` is safe here because only the owner's AI-generated content is rendered

### Why Next.js App Router for API routes?
All product logic (auth, generation, projects, Stripe) lives in Next.js API routes rather than the Express API server. This keeps auth context (Better Auth sessions) available in every route handler without an additional auth layer on the Express side.

### Why Drizzle over Prisma?
Drizzle produces zero-overhead SQL, gives full TypeScript inference from the schema, and works well with the Replit Postgres instance. The schema-first approach (`drizzle-kit push`) fits rapid iteration without migration files.

### Why `after()` for analytics?
Next.js 15's `after()` runs code after the streaming response is fully flushed. This lets page views be tracked without any latency penalty — the user receives the page immediately and the DB write happens in the background.

### Credit system design
Credits live in a separate `user_credits` table (not on the `user` row) so the Stripe customer ID can co-locate with credits. The atomic SQL `credits - 1` in the generate route prevents double-spending under concurrent requests.
