# Contributing to Kinetic-CRM

Thanks for contributing! This doc covers the workflow.

## Workflow — PR-based

All code lands via **Pull Request**. Nothing is pushed directly to `main`.

1. **Create a feature branch** from `main`:
   ```bash
   git checkout main
   git pull
   git checkout -b feat/short-kebab-name
   ```
2. **Make your changes.** Keep commits atomic and well-described.
3. **Run local checks** before pushing:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build && npm run bundle:check
   ```
4. **Push and open a PR** against `main`. Fill in the PR template.
5. **CI must pass** before merge: lint, typecheck, unit tests, bundle size.
6. **Squash-merge** into `main`. Conventional Commits enforced.

## Branch naming

| Prefix      | Use for                                    |
| ----------- | ------------------------------------------ |
| `feat/`     | New features or enhancements               |
| `fix/`      | Bug fixes                                  |
| `chore/`    | Tooling, deps, configs, refactor           |
| `docs/`     | Documentation only                         |
| `test/`     | Test-only changes                          |
| `perf/`     | Performance improvements                   |
| `ci/`       | CI/CD changes                              |
| `refactor/` | Code restructuring without behavior change |

Example: `feat/contacts-list-view`, `fix/deal-drag-drop`, `chore/update-deps`.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/) enforced via commitlint + Husky.

```
feat: add contacts list view with virtualization
fix: prevent deal card drag on touch devices
chore: bump svelte to 5.1.12
docs: update CONTRIBUTING with PR template
```

- Header ≤100 chars
- Imperative mood ("add", not "added" or "adds")
- Lowercase first word
- No period at end

## Authoring

Use your own Git identity for commits — proper attribution matters. Configure it once globally:

```bash
git config --global user.email "you@example.com"
git config --global user.name "Your Name"
```

If you're contributing on behalf of the maintainer (Artem Azmiev) and need commits attributed to `achmilenko58@gmail.com`, override per-repo:

```bash
git config user.email "achmilenko58@gmail.com"
git config user.name "Artem Azmiev"
```

Maintainers enforce authorship integrity via **signed commits** (GPG / SSH / Sigstore) rather than requiring a single email address. See [`CONTRIBUTING.md` → Signed commits](#signed-commits) below for setup instructions.

## Code style

- **TypeScript strict** — no `any`, no `// @ts-ignore`
- **Svelte 5 runes** — `$state`, `$derived`, `$props`, `$effect` (sparingly), `{#snippet}` / `{@render}` over slots
- **ESLint + Prettier** — configs in repo root
- **No unused exports** — every export must be imported somewhere
- **JSDoc on exported functions** — describe what, why, params, returns
- **No barrel files** (`index.ts` re-exporting everything) — kills tree-shaking
- **Only animate `transform` & `opacity`** — see `research/04-subtle-animations.md`
- **≤14KB gzipped per route** — see `scripts/budget.json`

## Clean-room

Kinetic-CRM is a clean-room reimplementation. Before opening a PR, verify:

- [ ] Did I write this code myself? (yes)
- [ ] Did I copy from any proprietary CRM source? (no)
- [ ] Did I copy from Twenty's source code? (no)
- [ ] Did I check all new dependencies' licenses? (yes — MIT/Apache/BSD/ISC only)
- [ ] Are assets licensed for reuse? (yes — OFL fonts, MIT icons)

See [`CLEAN_ROOM.md`](./CLEAN_ROOM.md) for full guidelines.

## Testing

- **Unit tests:** Vitest + `@testing-library/svelte` — `*.test.ts` next to the file
- **E2E tests:** Playwright — `tests/e2e/`
- **Convex function tests:** `convex-test` — `convex/**/*.test.ts`
- **Coverage thresholds:** 70% lines, 75% functions (enforced in CI)

## Bundle budget

Every route must be ≤14KB gzipped JS. CI fails if any chunk exceeds `scripts/budget.json`. If you add a feature that pushes a route over budget:

1. Code-split further (lazy-load modals, charts, heavy components)
2. Reduce deps (use native APIs instead of libraries)
3. If genuinely necessary, update `budget.json` with justification in the PR description

## Running locally

```bash
npm install
npx convex dev          # First-time: creates Convex project, saves URL to .env.local
npm run dev             # Vite dev server
npm run convex:dev      # Convex dev (run in parallel terminal)
```

## Deployment

- **Frontend:** Vercel auto-deploys on push to `main` (production) and on every PR (preview)
- **Backend:** `npx convex deploy` — run locally or via CI after merge to `main`
- **Secrets:** Set via `npx convex envadd VAR=xxx` (Convex) or Vercel dashboard (frontend)

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full deployment topology.

## Signed commits

All commits to `main` (via PR merge) should be **cryptographically signed**. This proves authorship without requiring a single shared email address. Any of these methods works:

**SSH signing (recommended — reuses your GitHub SSH key):**

```bash
# Tell git to sign with SSH
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true

# Upload the same public key to GitHub → Settings → SSH and GPG keys → "Signing keys"
```

**GPG signing:**

```bash
# Generate a GPG key (if you don't have one)
gpg --full-generate-key

# Tell git to sign with it
git config --global user.signingkey <KEY_ID>
git config --global commit.gpgsign true

# Upload the public key to GitHub → Settings → SSH and GPG keys
```

**Sigstore / 1Password / browser-based signing** also work — use whatever fits your workflow.

Verify a commit is signed:

```bash
git log --show-signature -1
```

GitHub shows a "Verified" badge on signed commits. PRs with unsigned commits will be flagged for review.
