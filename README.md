# DROPFRAME

Editorial poster studio with style-locked art direction, live typography layout, photo import, and free Cloudflare Workers AI (`FLUX.1 [schnell]`) generation support.

## Quick Start

```bash
npm install
npm run dev
```

## Optional Free AI Artwork Setup (Cloudflare Workers AI)

Cloudflare Workers AI includes 10,000 free Neurons/day (~200+ FLUX.1-schnell images/day):

1. Open Cloudflare Dashboard -> **Workers & Pages** -> **Create Worker**.
2. Paste the contents of `worker/cloudflare-flux-worker.js`.
3. Under **Settings -> Bindings**, add a **Workers AI** binding named `AI`.
4. Deploy and paste your `*.workers.dev` URL into `VITE_AI_WORKER_URL` or directly inside Studio -> AI Generate -> AI Setup.

## Scripts

- `npm run dev` - Start local Vite server
- `npm run build` - Strict TypeScript check + production build
- `npm run test` - Run unit tests with Vitest
