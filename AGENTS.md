# Color Studio

Local-first React 19 color workbench. No backend.
Palette data stays in the browser.

## Stack

- Family: web
- Package manager: pnpm@12.0.0 only.
- Vite+ 1.9 (vp) owns dev, check, lint, fmt, and build.
- Tests run Vitest 5.1.2 through `pnpm run test`.
- React 19, TypeScript 7, Tailwind 4.

## Commands

| Command | Purpose |
| --- | --- |
| pnpm install --frozen-lockfile | Install from the lockfile |
| pnpm run dev | Dev server at http://127.0.0.1:20021 |
| pnpm run check | Format, lint, and types |
| pnpm run test | Tests with coverage |
| pnpm run build | Production build |
| pnpm run clean | Remove generated output |

Wrapped scripts write logs under logs/.

## Boundaries

- Keep the current stack. No manager, bundler, or framework swap.
- No backend, accounts, sync, or telemetry.
- Keep existing localStorage keys compatible.
- Ask before deleting public API or product paths.
- Tickets live in .scratch/color-studio/issues/, never under tracked docs/.
- Never print or commit secrets.
- Preserve unrelated dirty work.

## Context pointers

- Product overview: README.md
- Module layout: docs/architecture.md
- Code map: docs/codemap/codemap.md
- Dependency policy: docs/dependencies.md
- Setup: docs/README.md
- Vulnerability reports: SECURITY.md

## Agent skills

### Issue tracker

GitHub Issues and the linked GitHub Project hold live state. `.scratch/` holds synchronized local mirrors. See `docs/agents/issue-tracker.md`.

### Triage labels

`bug` and `enhancement` are categories. `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix` are triage states. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout. See `docs/agents/domain.md`.
