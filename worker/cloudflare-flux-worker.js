/**
 * DROPFRAME Cloudflare Workers AI endpoint (FLUX.1 [schnell] - Free 10,000 Neurons/day)
 *
 * Deploy steps:
 * 1. Create a free Cloudflare account -> Workers & Pages -> Create Worker.
 * 2. Paste this file into worker.js.
 * 3. Under Worker Settings -> Bindings -> Add -> Workers AI (Variable name: AI).
 * 4. Copy the deployed https://<your-worker>.workers.dev URL into DROPFRAME Studio -> AI Setup (or VITE_AI_WORKER_URL).
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "POST required" }), {
        status: 405,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    try {
      const body = await request.json();
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (!prompt) {
        return new Response(JSON.stringify({ error: "Prompt is required" }), {
          status: 400,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        });
      }

      const result = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
        prompt,
        steps: 4,
      });

      // FLUX.1-schnell returns { image: "<base64>" }
      if (result && typeof result.image === "string") {
        return new Response(
          JSON.stringify({ imageDataUrl: `data:image/jpeg;base64,${result.image}` }),
          {
            status: 200,
            headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(result, {
        status: 200,
        headers: { ...CORS_HEADERS, "Content-Type": "image/png" },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: err instanceof Error ? err.message : "Generation failed" }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }
  },
};
