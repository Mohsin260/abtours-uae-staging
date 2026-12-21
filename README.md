# AB Tours UAE — website and CMS

Brand showcase and enquiry website for AB Tours UAE, built by Beetrix360 with Next.js and Payload CMS 3. Target launch: 7 December 2026.

This repository is prepared for **Antigravity** to build in phases, with **Claude** reviewing each phase.

## Folders
| Folder | Contents |
|---|---|
| `AGENTS.md` | Project rules. Antigravity loads it automatically in every conversation. |
| `design/prototype-c6.html` | Approved design. Open it in a browser; pages use hash links such as `#/uae-experiences/dubai`. |
| `docs/scope.md` | What was committed in the proposal. |
| `docs/decisions.md` | Approved decisions and open questions. |
| `docs/sitemap.md`, `docs/cms-content-model.md` | URL structure and the earlier content model. |
| `docs/content-request-forms/` | The fields AB Tours was asked to supply (Markdown copies of the Word forms). |
| `prompts/` | Phase prompts `01`–`13` and the reviewer checklist. |
| `reports/` | Antigravity's report after each phase. |

## How to build
1. Open this folder in Antigravity.
2. Send: **"Run phase 01. Read prompts/01-Project-Setup.md."**
3. When Antigravity finishes, ask Claude to review it. The review request is at the top of `prompts/REVIEW-Checklist.md`.
4. Send Claude's fix list back to Antigravity. When the phase passes, run the next one.

## Running locally

### Prerequisites
- Node.js (`^22.23.5 || ^24.22.3 || >=26.13.1` — see `.nvmrc`)
- pnpm (`corepack enable` or `npm i -g pnpm`)
- Access to the Neon PostgreSQL `dev` branch (or local PostgreSQL 18 as an optional offline fallback)

### Setup
1. Copy `.env.example` to `.env`, set `DATABASE_URI` to the Neon **`dev`** branch connection string, and set `PAYLOAD_SECRET`:
   ```bash
   cp .env.example .env
   ```
   *(Optional offline fallback: create an `ab_tours_uae` database on a local PostgreSQL 18 server and point `DATABASE_URI` to it.)*
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Start the development server:
   ```bash
   pnpm dev
   ```
4. Open `http://localhost:3000` for the public site and `http://localhost:3000/admin` for the Payload admin panel.

### Useful scripts
- `pnpm dev` — start Next.js + Payload in development mode
- `pnpm build` — production build
- `pnpm start` — start production server
- `pnpm lint` — run ESLint
- `pnpm typecheck` — run TypeScript type checking (`tsc --noEmit`)
- `pnpm generate:types` — regenerate `src/payload-types.ts`
- `pnpm jobs:run` — trigger Payload scheduled-publish and job-runner endpoints locally using `CRON_SECRET`
- `pnpm seed` — run the CMS seed script (populated in Phase 11)
- `pnpm test:e2e` — run Playwright end-to-end tests (uses `pnpm start`, so run `pnpm build` first)

### Scheduled publishing (Vercel Cron)
`vercel.json` configures Vercel Cron jobs every 5 minutes (`*/5 * * * *`) for `/api/payload-jobs/handle-schedules` and `/api/payload-jobs/run`, authenticated with `CRON_SECRET`. **Vercel Pro** (paid team plan) is required for sub-daily cron schedules; Vercel Hobby only allows once per day.
# abtours-uae-staging
