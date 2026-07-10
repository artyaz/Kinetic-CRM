# Kinetic-CRM Architecture

## System overview

```
┌──────────────────────────────────────────────────────────────┐
│                         Browser (User)                         │
│  Svelte 5 SPA (≤14KB gz/route) + Convex reactive client       │
└────────────┬───────────────────────────────────┬──────────────┘
             │ HTTPS (static)                    │ WebSocket (realtime)
             ▼                                    ▼
┌─────────────────────────┐         ┌────────────────────────────┐
│      Vercel (Hobby)     │         │     Convex Cloud (Free)     │
│  - Static SPA hosting   │         │  - Reactive queries         │
│  - Preview deploys/PR   │         │  - Mutations & actions      │
│  - Edge CDN             │         │  - Auth (password + OAuth)  │
└─────────────────────────┘         │  - File storage             │
                                    │  - Full-text + vector search│
                                    │  - Cron jobs                │
                                    │  - HTTP endpoints (webhooks)│
                                    │  - Postgres-backed store    │
                                    └────────────────────────────┘
```

## Frontend (Svelte 5 + Vite)

- **No SvelteKit.** SvelteKit's runtime is ~18KB — blows our 14KB/route budget. We use plain Vite + Svelte 5 with a custom ~1KB router.
- **Runes mode** (`$state`, `$derived`, `$props`). Svelte stores (`writable`/`readable`) only for spring/tweened motion.
- **Lazy-loaded routes** via `import()`. Each route is its own chunk.
- **Hover-prefetch** on internal links — Linear-style "instant" navigation.
- **Critical CSS inlined in `index.html`** — theme bootstrap prevents FOUC.

### Bundle budget

| Chunk type | Gzipped budget | Notes                                              |
| ---------- | -------------- | -------------------------------------------------- |
| Shell      | 6 KB           | Svelte runtime + Convex client + router + tokens   |
| Route      | 14 KB          | Per-route chunk (contacts list, deal detail, etc.) |
| Total FP   | 100 KB         | Sum of all chunks loaded on first paint            |

Enforced by `scripts/check-bundle.mjs` in CI.

### Custom router

`src/lib/router.svelte.ts` — ~1KB gzipped. History API + reactive `$state`. Delegated click handler on `<a>` tags. Hover-prefetch via 100ms debounce. Scroll restoration on back/forward.

### State management

- **Server state** → Convex reactive queries (`useQuery` from `convex-svelte`). Never duplicated into local state.
- **Local UI state** → `$state` in components.
- **Form state** → local `$state`, validated on submit.
- **Optimistic updates** → call Convex mutation, update local cache, Convex reconciles.

## Backend (Convex)

Convex is database + backend + realtime in one. No separate Postgres/Redis/WebSocket layer.

### Schema

22 tables (see `convex/schema.ts`):

- **Tenancy:** `workspaces`, `users`, `memberships`, `sessions`, `apiKeys`
- **Core CRM:** `companies`, `contacts`, `pipelines`, `stages`, `deals`, `dealContacts`, `stageTransitions`
- **Activity:** `activities`, `notes`, `tasks`
- **Tagging:** `tags`, `taggings`
- **Custom schema:** `customObjects`, `customFields`, `customFieldValues`
- **Relations:** `relations`
- **Views:** `views`
- **Integrations:** `integrations`, `webhooks`, `webhookDeliveries`
- **Realtime:** `notifications`, `presence`
- **Audit:** `auditLog`
- **Files:** `uploads`
- **Analytics:** `rollups`

Every tenant-scoped table carries `workspaceId`, `deletedAt` (soft delete), and audit fields (`createdAt`, `updatedAt`, `createdBy`, `updatedBy`).

### Multi-tenancy

Convex has no RLS. We enforce isolation in every query/mutation via a shared `assertMembership(ctx)` helper that:

1. Reads the authenticated user from `ctx.auth`
2. Looks up their membership in the target workspace
3. Throws `Unauthorized` if not a member
4. Returns the `{ workspaceId, userId, role }` context

Every list query filters by `workspaceId` first (compound index).

### Realtime

Every Convex `query` is reactive. When a Svelte component calls `useQuery(api.contacts.list, args)`, it subscribes. Any mutation that touches a returned document triggers a re-emission to all connected clients. **No event bus, no WebSocket plumbing, no Redis.**

- List views (contacts, deals, tasks) update instantly when any user creates/edits/deletes a record.
- Detail views update instantly when any user edits the record.
- Notifications table powers the bell + toasts.
- Presence table (with TTL cleanup via cron) powers "who's viewing this record".

### Auth

Convex Auth provides:

- Password (email + password)
- Google OAuth
- Magic link (future)

Session is stored in a cookie. Convex client automatically picks it up.

### File storage

Convex's built-in file storage. Used for:

- Contact avatars
- Activity attachments
- E-sign documents
- Call recordings

### Search

Convex `searchIndex` provides full-text search. We denormalize a `searchText` field on each searchable record (contacts, companies, deals, activities). Global search queries across all tables in parallel.

For semantic search (AI), Convex `vectorIndexes` embed activities/notes/emails and support nearest-neighbor queries.

### Cron & background work

Convex `cron` registers scheduled jobs:

- Daily revenue forecast rollup
- Weekly digest email
- Webhook delivery scanner (every 30s)
- Presence cleanup (every 10s)
- OAuth token refresh (every 10 min)
- Stale-deal detection (daily)

### HTTP endpoints (inbound webhooks)

Convex `httpEndpoint` receives external webhooks:

- Stripe (`/webhooks/stripe`)
- Slack (`/webhooks/slack`)
- Postmark inbound email (`/webhooks/email`)
- Twilio (`/webhooks/twilio`)

Each verifies signature, dedupes by event id, routes to handler.

### AI features

Convex `action`s call external AI APIs (OpenAI, Anthropic) — secrets stored in Convex env. SSE streaming via `httpEndpoint`. Per-user quota tracked in Convex table.

## Design system

Inspired by Intercom's [design.md](https://getdesign.md/intercom/design-md) — trademark-clean.

- **Cool off-white canvas** (`#FAFAFB` / `#0E1014` dark)
- **Kinetic Cyan** (`#0BBFC2`) — primary
- **Electric Indigo** (`#7C5CFF`) — reserved for AI features
- **Inter** (body) / **Sora** (display) / **JetBrains Mono** (code) — all OFL-1.1
- **4-px spacing base**, t-shirt-sized radius/shadow scales
- **Material 3 motion** (90/140/200/320ms, 4 easings)
- **Only `transform` & `opacity` animated** (3 sanctioned exceptions)

All tokens in `src/lib/styles/tokens.css` as CSS custom properties. Dark mode via `[data-theme="dark"]`. Reduced motion collapses all durations to near-zero.

## Animation system

Every interaction has a subtle, tasteful animation. No animation libraries — pure Svelte transitions (`in:fade`, `in:fly`, `in:scale`, `transition:slide`) + CSS + `svelte/motion` (spring, tweened) + `svelte/animate` (FLIP).

| Component | Hover     | Press      | Focus      | Loading | Success    |
| --------- | --------- | ---------- | ---------- | ------- | ---------- |
| Button    | 90ms lift | 60ms scale | 200ms ring | spinner | check draw |
| Input     | border    | —          | 200ms ring | —       | check      |
| Modal     | —         | —          | trap       | —       | —          |
| Toast     | —         | —          | —          | —       | progress   |

See `research/04-subtle-animations.md` for the full per-component spec.

## Deployment

### Vercel (frontend)

- Framework preset: Vite
- Build: `npm run build`
- Output: `dist/`
- Env: `VITE_CONVEX_URL` (Convex deployment URL)
- Preview deploys on every PR (automatic)
- Production deploy on merge to `main`

### Convex (backend)

- `npx convex dev` for local development
- `npx convex deploy --prod` for production (run from CI after merge to main)
- Secrets: `npx convex envadd VAR=xxx`
- Multiple environments via Convex deployments + branches

### CI/CD

GitHub Actions (`.github/workflows/ci.yml`):

1. **lint-typecheck** — ESLint, Prettier, svelte-check, tsc
2. **unit-test** — Vitest with coverage (70% lines, 75% functions threshold)
3. **bundle-size** — Vite build + `check-bundle.mjs` (fails if any route >14KB)
4. **e2e** (future) — Playwright against Vercel preview

Branch protection on `main`:

- Require PR review
- Require all status checks
- Squash-merge only
- Linear history

## Free tier

| Service        | Free tier                                      | Adequate for |
| -------------- | ---------------------------------------------- | ------------ |
| Vercel Hobby   | 100GB bandwidth, unlimited static deploys      | ~1k MAU      |
| Convex Free    | 1M function calls/mo, 1GB storage, 1k sessions | ~1k MAU      |
| GitHub Actions | 2k min/mo (private), unlimited (public)        | ~170 PRs/mo  |

Total monthly cost at launch: **$0**. First paid upgrade (~$25/mo) when approaching 1k MAU.

## Roadmap

See `research/` for the full feature spec. Highlights:

- **v1:** Contacts, companies, deals (kanban), tasks, activities, dashboard, basic reporting, CSV import, Google/MS OAuth, webhooks, public API, 8 AI features, e-sign, basic email send/receive
- **v1.5:** Email sequences, calling transcription, two-way calendar sync, multi-recipient e-sign, custom report builder
- **v2:** Zapier app, Python SDK, Salesforce importer, marketplace, mobile apps (PWA covers ~95% in v1)

## Clean-room

This codebase is a clean-room reimplementation. See `CLEAN_ROOM.md`. No code, schema, or assets are copied from Twenty or any other CRM.
