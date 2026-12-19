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
  userPrompt: string,
  referenceHint?: string
): string {
  const subject = userPrompt.trim();
  const baseSubject = subject.length > 0 ? subject : "bold abstract graphic poster";
  const hint = referenceHint?.trim();

  if (hint) {
    // Strip human/portrait words from referenceHint when the user did NOT ask for a human
    const asksForHuman =
      /\b(person|portrait|human|girl|boy|man|woman|model|face|fashion|athlete|skater|runner|character|anime)\b/i.test(
        baseSubject
      );
    const cleanedHint = asksForHuman
      ? hint
      : hint
          .replace(
            /\b(street\s+fashion\s+portrait|flash\s+portrait|streetwear\s+portrait|editorial\s+portrait|studio\s+portrait|portrait|fashion\s+model|model|human|face|woman|man|girl|boy|athlete|skater|runner|character)\b/gi,
            "graphic composition"
          )
          .replace(/\s+/g, " ")
          .trim();
    const noHumanRule = asksForHuman
      ? ""
      : " Do NOT add any human, person, face, portrait, or silhouette unless explicitly requested.";
    return `Create a 100% original, unique poster artwork featuring: ${baseSubject}. Take only loose visual inspiration (mood, color palette, texture, and lighting) from: ${cleanedHint}.${noHumanRule} Do NOT copy, recreate, or duplicate the reference scene or layout — invent a fresh composition. Composition rule: strictly no text, no words, no letters, no typography, no logos, no watermarks.`;
  }
  return `${baseSubject}. Style direction: ${style.aiPromptTemplate}. Composition rule: strictly no text, no words, no letters, no typography, no logos, no watermarks.`;
}

export async function generateObjectGraphic(
  objectPrompt: string
): Promise<GenerateArtworkResult> {
  const clean = objectPrompt.trim();
  if (!clean) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Describe the object or sticker you want AI to add.",
    };
  }
  const fullPrompt = `Single isolated graphic design sticker object: ${clean}. Centered on a clean solid white background, bold graphic illustration style, crisp edges, strictly no text, no words, no watermarks.`;
  try {
    const response = await fetch("/api/generate-poster", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: fullPrompt,
        width: 512,
        height: 512,
      }),
    });
    if (response.ok) {
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        const payload = (await response.json()) as {
          imageDataUrl?: string;
          imageUrl?: string;
        };
        const resolvedSrc = payload.imageDataUrl ?? payload.imageUrl;
        if (resolvedSrc) {
          const { removeSolidBackground } = await import("./bgRemove");
          const cutout = await removeSolidBackground(resolvedSrc);
          return { ok: true, dataUrl: cutout };
        }
      }
    }
  } catch {
    // Fall through to Pollinations free fallback
  }

  const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=512&height=512&nologo=true`;
  const { removeSolidBackground } = await import("./bgRemove");
  const cutout = await removeSolidBackground(fallbackUrl);
  return { ok: true, dataUrl: cutout };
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
  explicitWorkerUrl?: string,
  referenceHint?: string,
  aspect: "2:3" | "4:5" | "1:1" = "2:3",
  transparentCutout = false
): Promise<GenerateArtworkResult> {
  let targetEndpoint = "/api/generate-poster";

  if (explicitWorkerUrl !== undefined) {
    const trimmed = explicitWorkerUrl.trim();
    if (!trimmed) {
      return {
        ok: false,
        code: "NOT_CONFIGURED",
        message: "AI artwork service is not configured yet.",
      };
    }
    try {
      targetEndpoint = new URL(trimmed).toString();
    } catch {
      return {
        ok: false,
        code: "NOT_CONFIGURED",
        message: "AI service endpoint must be a valid URL.",
      };
    }
  }

  const basePrompt = buildStylePrompt(style, userPrompt, referenceHint);
  const finalPrompt = transparentCutout
    ? `Isolated single subject cutout: ${userPrompt.trim() || "stylized character"}. Pure flat solid #FFFFFF white background only, zero background scenery, zero studio gradient, zero floor shadow, crisp high-contrast subject silhouette, strictly no text, no words, no watermarks.`
    : basePrompt;

  const sizeMap: Record<"2:3" | "4:5" | "1:1", { width: number; height: number }> = {
    "2:3": { width: 768, height: 1024 },
    "4:5": { width: 768, height: 960 },
    "1:1": { width: 896, height: 896 },
  };
  const { width, height } = sizeMap[aspect];

  const maybeCutout = async (src: string): Promise<string> => {
    if (!transparentCutout) return src;
    const { removeSolidBackground } = await import("./bgRemove");
    return removeSolidBackground(src, 52);
  };

  try {
    const response = await fetch(targetEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: finalPrompt,
        width,
        height,
      }),
    });

    if (!response.ok) {
      if (explicitWorkerUrl === undefined) {
        const rawUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=${width}&height=${height}&nologo=true`;
        return {
          ok: true,
          dataUrl: await maybeCutout(rawUrl),
        };
      }
      return {
        ok: false,
        code: "SERVER",
        message: `Artwork generator returned status ${response.status}. Please try again.`,
      };
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const payload = (await response.json()) as {
        imageDataUrl?: string;
        imageUrl?: string;
        error?: string;
      };
      const resolvedSrc = payload.imageDataUrl ?? payload.imageUrl;
      if (resolvedSrc) {
        return { ok: true, dataUrl: await maybeCutout(resolvedSrc) };
      }
      return {
        ok: false,
        code: "SERVER",
        message: payload.error ?? "Worker returned JSON without imageDataUrl.",
      };
    }

    const blob = await response.blob();
    const dataUrl = await blobToDataUrl(blob);
    return { ok: true, dataUrl: await maybeCutout(dataUrl) };
  } catch {
    if (explicitWorkerUrl === undefined) {
      const rawUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=${width}&height=${height}&nologo=true`;
      return {
        ok: true,
        dataUrl: await maybeCutout(rawUrl),
      };
    }
    return {
      ok: false,
      code: "NETWORK",
      message: "Could not reach the AI artwork service. Please try again in a moment.",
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
