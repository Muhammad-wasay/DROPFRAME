# DROPFRAME — Editorial Poster Studio

**Design bold, gallery-grade posters without knowing Photoshop.**

DROPFRAME is a creative poster platform where anyone can discover unique design styles (Swiss, Brutalist, Y2K, Pixel, Risograph, Street, Pop-Art), generate posters with AI, remix them in a full editor, and share their work with a community of designers.

---

## What it does

- **Discover styles** — Browse a curated showcase and a reference library of posters. Flip any card to see a detailed, copy-ready recreation prompt.
- **Generate with AI** — Describe your idea, pick a reference style, and get an original poster (Cloudflare Workers AI FLUX, optional Gemini, free Pollinations fallback). Typography-heavy prompts are rendered as sharp, editable vectors instead of garbled AI text.
- **Edit like Canva** — A layer-based studio editor with 24 viral "drop your photo" blueprints, 180+ stickers, 24 shapes, 160+ backgrounds, outline/glow/shadow effects, background cutout, and AI-added objects.
- **Designer community** — Explore posters published by creators, star your favorites, open public profiles (`/profile/@handle`), and remix any piece.
- **Creator profiles** — Upload your own posters, set a custom avatar and cover, save drafts, and collect stars.

## Who it's for

- **Students, small brands, and content creators** who want striking posters fast but don't have design skills.
- **Designers** who want inspiration, ready-made prompts, and a place to showcase their work.
- **Anyone curious about design styles** — DROPFRAME teaches what a style is called and how to recreate it.

---

## Tech stack

- **Frontend:** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, Fabric.js 7
- **Backend:** Zero-dependency Node.js API (`server/index.mjs`) with JWT verification, restricted CORS, rate limiting, and input validation
- **Auth & data:** Supabase (Row Level Security, per-user data isolation)
- **AI:** Cloudflare Workers AI (FLUX.1 schnell), optional Google Gemini, Pollinations fallback
- **Themes:** Paper (light) and Coffee (dark)

## Getting started

```bash
npm install
npm run dev          # frontend on http://127.0.0.1:5173
npm run dev:server   # API on http://127.0.0.1:4000
```

Create a `.env.local` file (never commit it):

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
VITE_AI_WORKER_URL=your_cloudflare_worker_url
GEMINI_API_KEY=optional_gemini_key
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run dev:server` | Start the Node API server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | TypeScript check |
| `npm test` | Run unit tests (Vitest) |

## Deployment

The frontend is ready for Vercel. `vercel.json` includes SPA rewrites so routes like `/community`, `/library`, and `/profile/@handle` work on refresh. Add the `VITE_*` environment variables in the Vercel project settings.

---

Built by **Muhammad Wasay**.
