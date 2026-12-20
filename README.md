# Munib Ahmad — Full-Stack Portfolio

Editorial portfolio for **Munib Ahmad** (`mistermunib.tech`), inspired by the layout rhythm, typography, motion choreography, and tactile sound design of [baseline.agency](https://www.baseline.agency/). Built with **React 19, TypeScript, Vite, Tailwind CSS v4, Lenis, Express 5**, and Node's built-in **SQLite** (`node:sqlite`).

## Highlights
- **Design & Motion:** Swiss split-rail layout, `#0A0C09` / `#1B1F1A` / `#2D3F0E` / `#8CB31D` palette paired with `#EFF3E8` editorial contrast, `Inter`, `Inter Tight`, `Hedvig Letters Serif`, and `IBM Plex Mono`, Lenis smooth scrolling, preloader curtain, grid-snap hero opening animation (`heroShiftX`, `heroShiftY`, `heroShiftXY`, `heroClip`, `heroShot`), custom pointer pill, and theme-aware frosted header.
- **Interactive Phosphor ASCII Portrait:** Real-time `<canvas>` portrait renderer reacting to pointer movement with feathered moss/acid-lime blocks.
- **Tactile Web Audio Synthesizer:** Toggleable hover ticks, select chimes, drawer transitions, and subtle ambient tone via the Web Audio API (no external audio hotlinks).
- **Content & Bespoke Imagery:** Covers **Web Development (MERN/Next.js/TS/SQL)**, **AI Automation Solutions (RAG, n8n, agentic apps)**, and **Security Research Engineer (Bug Hunter rewarded by Microsoft MSRC)** with bespoke `16:9` generated images in `public/images/`.
- **Express 5 + SQLite Backend:** Schema migration + idempotent seeding, view counter, validated & rate-limited inquiry submissions (`POST /api/inquiries`), constant-time `x-admin-key` verification (`crypto.timingSafeEqual`), defensive HTTP headers, and an authenticated **Admin Inbox** drawer.

## Repository Structure
```text
munib-portfolio/
├── .github/workflows/ci.yml   # CI: install, build client+server, run API tests
├── public/
│   ├── images/                # 5 bespoke 16:9 visuals (Web, AI, Security, Process, Footer)
│   ├── favicon.svg
│   └── munib-portrait.webp
├── server/
│   ├── db.ts                  # SQLite schema, WAL mode, seeding, inquiry CRUD
│   ├── index.ts               # Express 5 API, security headers, static serving
│   ├── seedData.ts            # Single source of truth for portfolio seed content
│   └── validation.ts          # Request validation, timing-safe auth, rate limiter
├── src/
│   ├── components/
│   │   ├── AsciiStage.tsx     # Interactive phosphor ASCII portrait canvas
│   │   ├── Drawers.tsx        # Services, Detail, Contact (API), Admin Inbox & Reel modal
│   │   ├── Icons.tsx          # BrandMark, arrows, equalizer, AI provider icons
│   │   ├── UI.tsx             # RollButton, ScrambleText, Preloader, CustomCursor
│   │   └── Visuals.tsx        # Hero reel, discipline & process image cards
│   ├── data/munib.ts          # Static fallback mirroring server/seedData.ts
│   ├── lib/
│   │   ├── api.ts             # Typed frontend API client
│   │   └── sound.ts           # Web Audio API sound engine
│   ├── App.tsx                # Multi-chapter layout, Lenis, scroll-spy & drawers
│   ├── index.css              # Design tokens, intro keyframes & utility layers
│   └── main.tsx
├── tests/api.test.mjs         # node:test suite covering health, auth, CRUD & rate limit
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.server.json
└── vite.config.ts
```

## Requirements
- **Node.js `>= 22.5.0`** (uses built-in `node:sqlite` `DatabaseSync`; verified on Node `26.13.1`)
- **npm**

## Local Setup

```bash
npm install
cp .env.example .env
# Edit .env and set a strong ADMIN_API_KEY
```

### Build & Run (Production Mode)
```bash
npm run build   # compiles React client (dist/) + Express server (dist-server/)
npm start       # serves frontend + /api/* on http://127.0.0.1:4174
```

### Development Mode
Run the backend in one terminal and the Vite dev server (proxying `/api` → `:4174`) in another:
```bash
npm run build:server && npm run start
npm run dev
```

### Tests
```bash
npm test        # runs pretest (build:server) then node --test tests/api.test.mjs
```

## API Endpoints
| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & SQLite health check |
| `GET` | `/api/portfolio` | Public | Profile, disciplines, skills, FAQs & metrics |
| `POST` | `/api/metrics/view` | Public | Increments persistent page view counter |
| `POST` | `/api/inquiries` | Public (rate-limited) | Validates & stores a contact inquiry in SQLite |
| `GET` | `/api/inquiries` | `x-admin-key` | Lists stored inquiries (optional `?status=new\|read\|archived`) |
| `PATCH` | `/api/inquiries/:id` | `x-admin-key` | Updates inquiry status |
| `DELETE` | `/api/inquiries/:id` | `x-admin-key` | Deletes an inquiry |

## Environment Variables
See [.env.example](./.env.example):
- `PORT` — HTTP port (default `4174`)
- `ADMIN_API_KEY` — Secret required in the `x-admin-key` header for admin routes (if unset, an ephemeral key is generated and logged at startup)
- `DB_PATH` — Optional path to the SQLite database file (default `./server/data/portfolio.db`)

## Deployment & Security Notes
- Never commit `.env` or `server/data/*.db*` (excluded via `.gitignore`).
- Always set a strong `ADMIN_API_KEY` in production and terminate TLS/HTTPS at your reverse proxy.
- HTML responses are served with `Cache-Control: no-cache` so deployments pick up new hashed bundles immediately.
- Mount persistent storage for `server/data/portfolio.db` when deploying to containers or ephemeral hosts.
