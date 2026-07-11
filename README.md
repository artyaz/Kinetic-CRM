# Kinetic-CRM

A blazing-fast, realtime CRM built with **Svelte 5 + Vite + Convex**, deployed on **Vercel**.

> **Status:** Early-stage build. Project scaffold complete; feature modules ship in subsequent PRs.

## Why Kinetic-CRM?

Every existing CRM has at least one of these problems:

- **Slow.** Salesforce Lightning pages take 30+ seconds. HubSpot and Pipedrive aren't much better.
- **Cluttered.** Too many menus, too many clicks to do one thing.
- **No realtime.** Multiple users see stale data until they refresh.
- **Expensive.** Real features (reporting, VOIP, e-sign) locked behind $50–$100/user/mo tiers.
- **Mobile parity broken.** Universally.

Kinetic-CRM bets on three things:

1. **Blazing fast.** Every route ≤14KB gzipped JS. Svelte compiler = no runtime framework tax. Convex reactive queries = instant updates for all users.
2. **Realtime by default.** Built on Convex — every list, every detail, every dashboard updates the moment data changes, for every connected user.
3. **Free tier that's actually usable.** Vercel Hobby + Convex Free = $0/mo for a small team. No paywalled reporting, no paywalled e-sign, no paywalled automations.

## Stack

| Layer      | Tech                                       | Why                                                                                             |
| ---------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Frontend   | Svelte 5 (runes) + Vite 6                  | Compiler-based, ~2.5KB shared runtime, perfect for ≤14KB/route                                  |
| Backend    | Convex                                     | Reactive queries, file storage, auth, search, cron — all in one. Free tier covers a small team. |
| Database   | Convex (Postgres-backed, fully managed)    | No RLS to configure, no Drizzle migrations to run.                                              |
| Realtime   | Convex reactive queries                    | Every query auto-subscribes; clients get push deltas.                                           |
| Auth       | Convex Auth (password + Google OAuth)      | Built-in, no separate auth service.                                                             |
| Hosting    | Vercel (frontend) + Convex Cloud (backend) | Both have generous free tiers; both deploy via CLI/GitHub.                                      |
| Animations | Svelte transitions + spring + CSS          | Zero animation libraries; fits the 14KB budget.                                                 |

## Quick start

```bash
# 1. Clone
git clone https://github.com/artyaz/Kinetic-CRM.git
cd Kinetic-CRM

# 2. Install
npm install

# 3. Set up Convex (creates a free Convex deployment)
npx convex dev
# → This opens the Convex dashboard, creates a project, and saves the URL to .env.local

# 4. Run the frontend + Convex in parallel
npm run dev          # Vite dev server on http://localhost:5173
npm run convex:dev   # Convex dev (hot-reloads functions)
```

Open <http://localhost:5173>.

## Project structure

```
.
├── convex/                       # Backend (Convex functions + schema)
│   ├── schema.ts                 # 22-table Convex schema
│   ├── auth.config.ts            # Convex Auth config
│   ├── helpers/                  # Shared query/mutation helpers
│   └── modules/                  # Feature modules (contacts, deals, ...)
├── src/
│   ├── main.ts                   # App entry
│   ├── App.svelte                # Root component
│   ├── app.css                   # Global styles + reset + fonts
│   ├── lib/
│   │   ├── styles/tokens.css     # Design tokens (CSS custom properties)
│   │   ├── router.svelte.ts      # Custom ~1KB router (runes)
│   │   ├── components/
│   │   │   ├── buttons/          # Button.svelte
│   │   │   ├── inputs/           # Input, Select, Textarea, ...
│   │   │   ├── menus/            # Dropdown, ContextMenu, ...
│   │   │   ├── modals/           # Modal, Drawer, ...
│   │   │   ├── data/             # Table, VirtualList, ...
│   │   │   ├── feedback/         # Toast, Skeleton, Empty, ...
│   │   │   ├── crm/              # CRM-specific: ContactCard, DealCard, ...
│   │   │   ├── icons/            # SVG icon components
│   │   │   └── layout/           # Sidebar, Topbar, Link, ...
│   │   ├── stores/               # Runes modules (session, theme, ...)
│   │   ├── utils/                # Pure helpers (clsx, format, validate, ...)
│   │   └── types/                # Shared TypeScript types
│   └── routes/                   # One folder per route, lazy-loaded
│       ├── dashboard/
│       ├── contacts/
│       ├── companies/
│       ├── deals/
│       ├── tasks/
│       ├── activities/
│       ├── reports/
│       ├── settings/
│       └── auth/
├── scripts/
│   ├── check-bundle.mjs          # CI bundle size enforcement
│   └── budget.json               # Per-chunk size budgets
├── tests/
├── .github/workflows/ci.yml      # Lint, typecheck, unit, bundle, e2e
├── index.html                    # Inlined critical CSS + font preload
├── vite.config.ts
├── svelte.config.js
├── tsconfig.json
├── eslint.config.js
├── vercel.json
└── package.json
```

## Design system

Kinetic-CRM's design system is **inspired by Intercom's [design.md](https://getdesign.md/intercom/design-md)** but trademark-clean:

- **Cool off-white canvas** (`#FAFAFB` light / `#0E1014` dark)
- **Kinetic Cyan** (`#0BBFC2`) — primary brand, signals "realtime/live"
- **Electric Indigo** (`#7C5CFF`) — reserved exclusively for AI features
- **Inter** (body), **Sora** (display), **JetBrains Mono** (code) — all OFL-1.1
- **4-px spacing base**, t-shirt-sized radius/shadow scales
- **Material 3 motion timings** (90/140/200/320ms) with 4 easings
- **Only `transform` & `opacity` animated** (3 sanctioned exceptions)

All tokens live in `src/lib/styles/tokens.css` as CSS custom properties. Dark mode via `[data-theme="dark"]`. Reduced motion collapses all durations to near-zero.

## Bundle budget

Every route must ship ≤ **14KB gzipped JS** for first paint. CI enforces this via `scripts/check-bundle.mjs`.

- **Shell budget:** 6KB (Svelte runtime + Convex client + router + tokens)
- **Route budget:** 14KB per route chunk
- **Total first paint:** ≤100KB

If a route exceeds budget, CI fails. Options: code-split further, lazy-load heavy components, or update `scripts/budget.json` if the budget genuinely changed.

## Clean-room

Kinetic-CRM is a **clean-room reimplementation** — see [`CLEAN_ROOM.md`](./CLEAN_ROOM.md). No code, schema, design tokens, or assets are copied from Twenty, HubSpot, Salesforce, or any other CRM. We study their public docs and feature behavior for inspiration; we write every line ourselves.

License: **Apache-2.0**.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). All code lands via **Pull Request** — nothing is pushed directly to `main`.

- Branch naming: `feat/<short-kebab-name>`, `fix/<short-kebab-name>`, `chore/<short-kebab-name>`
- Commit messages: [Conventional Commits](https://www.conventionalcommits.org/)
- All commits authored by `achmilenko58@gmail.com`
- CI must pass: lint, typecheck, unit tests, bundle size check

## Architecture

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full system design.

## License

Apache-2.0 — see [`LICENSE`](./LICENSE).
