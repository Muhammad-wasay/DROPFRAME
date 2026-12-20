import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");
const ENV_PATH = join(ROOT_DIR, ".env.local");
const DATA_DIR = join(__dirname, "data");
const STORE_PATH = join(DATA_DIR, "store.json");
const MAX_BODY_BYTES = 15 * 1024 * 1024;

function loadEnvLocal() {
  if (!existsSync(ENV_PATH)) return;
  try {
    const raw = readFileSync(ENV_PATH, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore unreadable .env.local
  }
}

loadEnvLocal();

const PORT = Number(process.env.PORT || 4000);
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const WORKER_URL = (process.env.VITE_AI_WORKER_URL || "").trim();
const SUPABASE_URL = (process.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_PUBLISHABLE_KEY = (
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY || ""
).trim();

const ALLOWED_ORIGINS = new Set([
  "http://127.0.0.1:5173",
  "http://localhost:5173",
  "http://127.0.0.1:4173",
  "http://localhost:4173",
]);

if (process.env.ALLOWED_ORIGIN) {
  for (const item of process.env.ALLOWED_ORIGIN.split(",")) {
    const trimmed = item.trim();
    if (trimmed) ALLOWED_ORIGINS.add(trimmed);
  }
}

const SAFE_IMAGE_DATA_URL_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

function isSafeImageDataUrl(val, maxLen) {
  return (
    typeof val === "string" &&
    val.length <= maxLen &&
    SAFE_IMAGE_DATA_URL_RE.test(val)
  );
}

// Simple in-memory per-IP sliding window rate limiter
const rateBuckets = new Map();

function checkRateLimit(bucketKey, maxRequests, windowMs = 60_000) {
  const now = Date.now();
  const prev = rateBuckets.get(bucketKey);
  if (!prev || now - prev.start >= windowMs) {
    rateBuckets.set(bucketKey, { count: 1, start: now });
    return true;
  }
  if (prev.count >= maxRequests) {
    return false;
  }
  prev.count += 1;
  return true;
}

function getClientIp(req) {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    return xff.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "127.0.0.1";
}

function setCors(req, res) {
  const origin = req.headers.origin;
  if (typeof origin === "string" && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}

function isOriginAllowedForMutation(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // Direct same-origin/proxy or non-browser request
  return ALLOWED_ORIGINS.has(origin);
}

function sendJson(req, res, status, payload) {
  setCors(req, res);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(payload));
}

async function verifySupabaseToken(req) {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    return { configured: false, userId: null };
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return { configured: true, userId: null };
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return { configured: true, userId: null };
  }
  try {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (!resp.ok) {
      return { configured: true, userId: null };
    }
    const data = await resp.json();
    const verifiedId =
      data && typeof data.id === "string" && data.id.trim()
        ? data.id.trim()
        : null;
    return { configured: true, userId: verifiedId };
  } catch {
    return { configured: true, userId: null };
  }
}

function readJsonBody(req) {
  return new Promise((resolvePromise, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) {
        resolvePromise({});
        return;
      }
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolvePromise(JSON.parse(text));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

async function readStore() {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return {
      profiles:
        parsed && typeof parsed.profiles === "object" && parsed.profiles
          ? parsed.profiles
          : {},
      posters:
        parsed && typeof parsed.posters === "object" && parsed.posters
          ? parsed.posters
          : {},
      stars:
        parsed && typeof parsed.stars === "object" && parsed.stars
          ? parsed.stars
          : {},
    };
  } catch {
    return { profiles: {}, posters: {}, stars: {} };
  }
}

async function writeStore(store) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

function buildPollinationsUrl(prompt, width, height) {
  const safeW = Math.max(256, Math.min(1280, Number(width) || 768));
  const safeH = Math.max(256, Math.min(1280, Number(height) || 1024));
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${safeW}&height=${safeH}&nologo=true`;
}

async function generateWithGemini(prompt) {
  if (!GEMINI_API_KEY) return null;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] },
    }),
  });
  if (!resp.ok) {
    throw new Error(`Gemini image API status ${resp.status}`);
  }
  const json = await resp.json();
  const candidates = Array.isArray(json?.candidates) ? json.candidates : [];
  for (const candidate of candidates) {
    const parts = Array.isArray(candidate?.content?.parts)
      ? candidate.content.parts
      : [];
    for (const part of parts) {
      const inline = part?.inlineData || part?.inline_data;
      if (inline && typeof inline.data === "string" && inline.data.length > 0) {
        const mime =
          typeof inline.mimeType === "string" && inline.mimeType
            ? inline.mimeType
            : typeof inline.mime_type === "string" && inline.mime_type
              ? inline.mime_type
              : "image/png";
        return `data:${mime};base64,${inline.data}`;
      }
    }
  }
  throw new Error("Gemini returned no inline image data");
}

async function generateWithCloudflare(prompt, width, height) {
  if (!WORKER_URL) return null;
  const resp = await fetch(WORKER_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt,
      width: Number(width) || 768,
      height: Number(height) || 1024,
    }),
  });
  if (!resp.ok) {
    throw new Error(`Cloudflare worker status ${resp.status}`);
  }
  const ct = resp.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const data = await resp.json();
    const img =
      typeof data?.imageDataUrl === "string"
        ? data.imageDataUrl
        : typeof data?.image === "string"
          ? data.image
          : "";
    if (!img) throw new Error("Cloudflare JSON missing image field");
    return img.startsWith("data:") ? img : `data:image/png;base64,${img}`;
  }
  const ab = await resp.arrayBuffer();
  const base64 = Buffer.from(ab).toString("base64");
  const mime = ct.startsWith("image/") ? ct.split(";")[0] : "image/png";
  return `data:${mime};base64,${base64}`;
}

async function analyzeWithGemini(imageDataUrl, title, category) {
  if (!GEMINI_API_KEY) {
    return { ok: false, reason: "no-gemini-key" };
  }
  if (!isSafeImageDataUrl(imageDataUrl, 8_000_000)) {
    return { ok: false, reason: "invalid-data-url" };
  }
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(imageDataUrl);
  if (!match) {
    return { ok: false, reason: "invalid-data-url" };
  }
  const mimeType = match[1];
  const base64Data = match[2];

  const promptText = `Analyze this graphic design poster (title: "${String(title || "Untitled").slice(0, 80)}", category: "${String(category || "Poster").slice(0, 40)}"). Return ONLY valid JSON with these exact keys (no markdown fences): {"unique":"short 1-sentence hook on what makes the composition stand out","design":"short 1-sentence breakdown of layout, lighting, texture, and hierarchy","font":"short typography recommendation matching the poster","palette":["#RRGGBB","#RRGGBB","#RRGGBB","#RRGGBB"],"contrastLabel":"High contrast"|"Medium contrast"|"Soft contrast"}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: promptText },
            { inline_data: { mime_type: mimeType, data: base64Data } },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
      },
    }),
  });
  if (!resp.ok) {
    return { ok: false, reason: `gemini-status-${resp.status}` };
  }
  const json = await resp.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  if (!rawText) {
    return { ok: false, reason: "empty-response" };
  }
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
  const parsed = JSON.parse(cleaned);
  return {
    ok: true,
    unique: String(parsed.unique || ""),
    design: String(parsed.design || ""),
    font: String(parsed.font || ""),
    palette: Array.isArray(parsed.palette)
      ? parsed.palette.slice(0, 4).map(String)
      : ["#121210", "#E63B2E", "#F4C430", "#F7F6F2"],
    contrastLabel: String(parsed.contrastLabel || "High contrast"),
    source: "vision-ai",
  };
}

const server = createServer(async (req, res) => {
  const method = req.method || "GET";
  if (method === "OPTIONS") {
    setCors(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (
    (method === "POST" || method === "PUT" || method === "DELETE") &&
    !isOriginAllowedForMutation(req)
  ) {
    sendJson(req, res, 403, { error: "Origin not allowed." });
    return;
  }

  const reqUrl = new URL(
    req.url || "/",
    `http://${req.headers.host || `127.0.0.1:${PORT}`}`
  );
  const pathname = reqUrl.pathname;
  const ip = getClientIp(req);

  try {
    if (method === "GET" && pathname === "/api/health") {
      const hasGemini = Boolean(GEMINI_API_KEY);
      const hasCloudflare = Boolean(WORKER_URL);
      const hasSupabase = Boolean(SUPABASE_URL);
      sendJson(req, res, 200, {
        ok: true,
        providers: {
          gemini: hasGemini,
          cloudflare: hasCloudflare,
          supabase: hasSupabase,
        },
        activeImageProvider: hasGemini
          ? "gemini"
          : hasCloudflare
            ? "cloudflare"
            : "pollinations",
        model: hasGemini
          ? "gemini-2.5-flash-image"
          : hasCloudflare
            ? "flux-1-schnell"
            : "pollinations-free",
      });
      return;
    }

    if (method === "POST" && pathname === "/api/generate-poster") {
      if (!checkRateLimit(`gen:${ip}`, 20, 60_000)) {
        sendJson(req, res, 429, {
          error: "Too many generation requests. Please wait a minute.",
        });
        return;
      }
      const body = await readJsonBody(req);
      const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1200) : "";
      const width = Number(body.width) || 768;
      const height = Number(body.height) || 1024;
      if (!prompt) {
        sendJson(req, res, 400, { error: "Prompt is required." });
        return;
      }

      if (GEMINI_API_KEY) {
        try {
          const imageDataUrl = await generateWithGemini(prompt);
          if (imageDataUrl) {
            sendJson(req, res, 200, { imageDataUrl, provider: "gemini" });
            return;
          }
        } catch (err) {
          console.warn(
            "[dropframe-api] Gemini image generation failed, falling back:",
            err instanceof Error ? err.message : String(err)
          );
        }
      }

      if (WORKER_URL) {
        try {
          const imageDataUrl = await generateWithCloudflare(
            prompt,
            width,
            height
          );
          if (imageDataUrl) {
            sendJson(req, res, 200, { imageDataUrl, provider: "cloudflare" });
            return;
          }
        } catch (err) {
          console.warn(
            "[dropframe-api] Cloudflare worker failed, falling back:",
            err instanceof Error ? err.message : String(err)
          );
        }
      }

      sendJson(req, res, 200, {
        imageUrl: buildPollinationsUrl(prompt, width, height),
        provider: "pollinations",
      });
      return;
    }

    if (method === "POST" && pathname === "/api/analyze-poster") {
      if (!checkRateLimit(`analyze:${ip}`, 20, 60_000)) {
        sendJson(req, res, 429, {
          ok: false,
          reason: "rate-limited",
        });
        return;
      }
      const body = await readJsonBody(req);
      try {
        const result = await analyzeWithGemini(
          body.imageDataUrl,
          body.title,
          body.category
        );
        sendJson(req, res, 200, result);
      } catch (err) {
        console.warn(
          "[dropframe-api] Vision analysis failed:",
          err instanceof Error ? err.message : String(err)
        );
        sendJson(req, res, 200, { ok: false, reason: "analysis-error" });
      }
      return;
    }

    if (method === "GET" && pathname === "/api/profile") {
      const requestedUserId = (reqUrl.searchParams.get("userId") || "").trim();
      const auth = await verifySupabaseToken(req);
      if (auth.configured) {
        if (!auth.userId) {
          sendJson(req, res, 401, { error: "Authentication required." });
          return;
        }
        if (requestedUserId && requestedUserId !== auth.userId) {
          sendJson(req, res, 403, { error: "Forbidden." });
          return;
        }
      }
      const userId = auth.userId || requestedUserId || "default";
      const store = await readStore();
      const profile = store.profiles[userId] || null;
      sendJson(req, res, 200, { ok: true, profile });
      return;
    }

    if (method === "PUT" && pathname === "/api/profile") {
      const body = await readJsonBody(req);
      const requestedUserId = String(body.userId || "").trim();
      const auth = await verifySupabaseToken(req);
      if (auth.configured) {
        if (!auth.userId) {
          sendJson(req, res, 401, { error: "Authentication required." });
          return;
        }
        if (requestedUserId && requestedUserId !== auth.userId) {
          sendJson(req, res, 403, { error: "Forbidden." });
          return;
        }
      }
      const userId = auth.userId || requestedUserId;
      if (!userId) {
        sendJson(req, res, 400, { error: "userId is required." });
        return;
      }

      if (
        body.avatarUrl !== undefined &&
        body.avatarUrl !== null &&
        body.avatarUrl !== "" &&
        !isSafeImageDataUrl(body.avatarUrl, 400_000)
      ) {
        sendJson(req, res, 400, { error: "Invalid avatar image format." });
        return;
      }
      if (
        body.bannerUrl !== undefined &&
        body.bannerUrl !== null &&
        body.bannerUrl !== "" &&
        !isSafeImageDataUrl(body.bannerUrl, 1_200_000)
      ) {
        sendJson(req, res, 400, { error: "Invalid banner image format." });
        return;
      }

      const store = await readStore();
      const existing = store.profiles[userId] || {};
      const record = {
        userId,
        name: String(body.name || existing.name || "").slice(0, 80),
        role: String(body.role || existing.role || "Poster Art Director").slice(
          0,
          80
        ),
        bio: String(body.bio ?? existing.bio ?? "").slice(0, 320),
        website: String(body.website ?? existing.website ?? "").slice(0, 160),
        avatarUrl:
          body.avatarUrl === ""
            ? undefined
            : typeof body.avatarUrl === "string"
              ? body.avatarUrl
              : existing.avatarUrl,
        bannerUrl:
          body.bannerUrl === ""
            ? undefined
            : typeof body.bannerUrl === "string"
              ? body.bannerUrl
              : existing.bannerUrl,
        updatedAt: new Date().toISOString(),
      };
      store.profiles[userId] = record;
      await writeStore(store);
      sendJson(req, res, 200, { ok: true, profile: record });
      return;
    }

    if (method === "GET" && pathname === "/api/posters") {
      const requestedUserId = (reqUrl.searchParams.get("userId") || "").trim();
      const auth = await verifySupabaseToken(req);
      if (auth.configured) {
        if (!auth.userId) {
          sendJson(req, res, 401, { error: "Authentication required." });
          return;
        }
        if (requestedUserId && requestedUserId !== auth.userId) {
          sendJson(req, res, 403, { error: "Forbidden." });
          return;
        }
      }
      const userId = auth.userId || requestedUserId || "default";
      const store = await readStore();
      const items = Array.isArray(store.posters[userId])
        ? store.posters[userId]
        : [];
      sendJson(req, res, 200, { ok: true, posters: items });
      return;
    }

    if (method === "POST" && pathname === "/api/posters") {
      const body = await readJsonBody(req);
      const requestedUserId = String(body.userId || "").trim();
      const auth = await verifySupabaseToken(req);
      if (auth.configured) {
        if (!auth.userId) {
          sendJson(req, res, 401, { error: "Authentication required." });
          return;
        }
        if (requestedUserId && requestedUserId !== auth.userId) {
          sendJson(req, res, 403, { error: "Forbidden." });
          return;
        }
      }
      const userId = auth.userId || requestedUserId;
      if (!userId) {
        sendJson(req, res, 400, { error: "userId is required." });
        return;
      }
      const previewDataUrl = String(body.previewDataUrl || "");
      if (!isSafeImageDataUrl(previewDataUrl, 4_000_000)) {
        sendJson(req, res, 400, { error: "Invalid poster image data URL." });
        return;
      }

      const store = await readStore();
      const existing = Array.isArray(store.posters[userId])
        ? store.posters[userId]
        : [];
      const record = {
        id:
          typeof body.id === "string" && body.id.trim()
            ? body.id.trim().slice(0, 80)
            : `pst_${Date.now()}`,
        styleId: String(body.styleId || "film-grain-action").slice(0, 60),
        headline: String(body.headline || "Untitled Poster").slice(0, 120),
        aspect:
          body.aspect === "2:3" || body.aspect === "1:1" || body.aspect === "4:5"
            ? body.aspect
            : "4:5",
        previewDataUrl,
        savedAt: new Date().toISOString(),
      };
      const updated = [
        record,
        ...existing.filter((p) => p.id !== record.id),
      ].slice(0, 24);
      store.posters[userId] = updated;
      await writeStore(store);
      sendJson(req, res, 201, { ok: true, poster: record, posters: updated });
      return;
    }

    if (method === "GET" && pathname === "/api/stars") {
      const store = await readStore();
      sendJson(req, res, 200, { ok: true, stars: store.stars });
      return;
    }

    if (
      method === "POST" &&
      pathname.startsWith("/api/posters/") &&
      pathname.endsWith("/star")
    ) {
      if (!checkRateLimit(`star:${ip}`, 30, 60_000)) {
        sendJson(req, res, 429, { error: "Too many star toggles. Slow down." });
        return;
      }
      const rawId = pathname.slice(
        "/api/posters/".length,
        pathname.length - "/star".length
      );
      const id = decodeURIComponent(rawId).trim().slice(0, 120);
      if (!id) {
        sendJson(req, res, 400, { error: "Invalid poster id." });
        return;
      }
      const body = await readJsonBody(req);
      const delta = body.delta === -1 ? -1 : 1;
      const store = await readStore();
      const current = Number(store.stars[id] || 0);
      const next = Math.max(0, current + delta);
      store.stars[id] = next;
      await writeStore(store);
      sendJson(req, res, 200, { ok: true, id, stars: next });
      return;
    }

    if (method === "DELETE" && pathname.startsWith("/api/posters/")) {
      const id = decodeURIComponent(
        pathname.slice("/api/posters/".length)
      ).trim();
      const requestedUserId = (reqUrl.searchParams.get("userId") || "").trim();
      const auth = await verifySupabaseToken(req);
      if (auth.configured) {
        if (!auth.userId) {
          sendJson(req, res, 401, { error: "Authentication required." });
          return;
        }
        if (requestedUserId && requestedUserId !== auth.userId) {
          sendJson(req, res, 403, { error: "Forbidden." });
          return;
        }
      }
      const userId = auth.userId || requestedUserId || "default";
      const store = await readStore();
      const existing = Array.isArray(store.posters[userId])
        ? store.posters[userId]
        : [];
      const updated = existing.filter((p) => p.id !== id);
      store.posters[userId] = updated;
      await writeStore(store);
      sendJson(req, res, 200, { ok: true, deletedId: id, posters: updated });
      return;
    }

    sendJson(req, res, 404, { error: "API route not found." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error";
    const status = message === "Payload too large" ? 413 : 500;
    sendJson(req, res, status, { error: message });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(
    `[dropframe-api] listening on http://127.0.0.1:${PORT} (gemini=${Boolean(GEMINI_API_KEY)}, cloudflare=${Boolean(WORKER_URL)}, supabase=${Boolean(SUPABASE_URL)})`
  );
});
