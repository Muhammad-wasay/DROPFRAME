import type { PosterStyleConfig } from "./posterStyles";

const WORKER_STORAGE_KEY = "dropframe_worker_url";

export type GenerateArtworkResult =
  | { ok: true; dataUrl: string }
  | {
      ok: false;
      code: "NOT_CONFIGURED" | "NETWORK" | "SERVER";
      message: string;
    };

export function getSavedWorkerUrl(): string {
  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem(WORKER_STORAGE_KEY);
    if (stored && stored.trim().length > 0) {
      return stored.trim();
    }
  }
  const envUrl = import.meta.env?.VITE_AI_WORKER_URL;
  return typeof envUrl === "string" ? envUrl.trim() : "";
}

export function saveWorkerUrl(url: string): void {
  if (typeof window === "undefined") return;
  const trimmed = url.trim();
  if (!trimmed) {
    window.localStorage.removeItem(WORKER_STORAGE_KEY);
  } else {
    window.localStorage.setItem(WORKER_STORAGE_KEY, trimmed);
  }
}

export function buildStylePrompt(
  style: PosterStyleConfig,
  userPrompt: string
): string {
  const subject = userPrompt.trim();
  const baseSubject = subject.length > 0 ? subject : "editorial streetwear subject";
  return `${baseSubject}. Style direction: ${style.aiPromptTemplate}. Composition rule: strictly no text, no words, no letters, no typography, no logos, no watermarks.`;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not decode image blob"));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read image response"));
    reader.readAsDataURL(blob);
  });
}

export async function generatePosterArtwork(
  style: PosterStyleConfig,
  userPrompt: string,
  explicitWorkerUrl?: string
): Promise<GenerateArtworkResult> {
  const endpoint = (explicitWorkerUrl ?? getSavedWorkerUrl()).trim();
  if (!endpoint) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message:
        "No Cloudflare AI Worker URL is connected yet. Paste your free Cloudflare Worker URL below, or upload any photo from your device.",
    };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(endpoint);
  } catch {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Worker URL must be a valid https:// address.",
    };
  }

  try {
    const response = await fetch(parsedUrl.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: buildStylePrompt(style, userPrompt),
        width: 768,
        height: 1024,
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        code: "SERVER",
        message: `AI worker returned status ${response.status}. Check your Cloudflare Workers AI binding.`,
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = (await response.json()) as {
        imageDataUrl?: string;
        error?: string;
      };
      if (payload.imageDataUrl) {
        return { ok: true, dataUrl: payload.imageDataUrl };
      }
      return {
        ok: false,
        code: "SERVER",
        message: payload.error ?? "Worker returned JSON without imageDataUrl.",
      };
    }

    const blob = await response.blob();
    const dataUrl = await blobToDataUrl(blob);
    return { ok: true, dataUrl };
  } catch {
    return {
      ok: false,
      code: "NETWORK",
      message: "Could not reach the Cloudflare Worker URL. Verify CORS and network access.",
    };
  }
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:") && !src.startsWith("/")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}
