import { loadImageElement } from "./aiClient";

export interface LivePosterAnalysis {
  unique: string;
  design: string;
  font: string;
  palette: string[];
  contrastLabel: string;
  source: "vision-ai" | "live-canvas";
}

export interface PosterAnalysisFallback {
  title: string;
  category: string;
  concept: string;
  font: string;
  design: string;
  unique: string;
}

function toHex(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === 0) return 0;
  return (max - min) / max;
}

/**
 * Samples the poster on a 48x60 offscreen canvas to extract real dominant
 * colors, luminance mood, saturation profile, and edge density.
 */
export async function analyzePosterImage(
  imageSrc: string,
  fallback: PosterAnalysisFallback
): Promise<LivePosterAnalysis> {
  if (typeof document === "undefined" || !imageSrc) {
    return {
      unique: fallback.unique,
      design: fallback.design,
      font: fallback.font,
      palette: ["#121210", "#E63B2E", "#F4C430", "#F7F6F2"],
      contrastLabel: "Balanced",
      source: "live-canvas",
    };
  }

  // Try real Gemini Vision analysis via backend when image is a data URL
  if (imageSrc.startsWith("data:image/")) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);
    try {
      const resp = await fetch("/api/analyze-poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          imageDataUrl: imageSrc,
          title: fallback.title,
          category: fallback.category,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as {
          ok?: boolean;
          unique?: string;
          design?: string;
          font?: string;
          palette?: string[];
          contrastLabel?: string;
        };
        if (data.ok && data.unique && data.design) {
          return {
            unique: data.unique,
            design: data.design,
            font: data.font || fallback.font,
            palette:
              Array.isArray(data.palette) && data.palette.length > 0
                ? data.palette.slice(0, 4)
                : ["#121210", "#E63B2E", "#F4C430", "#F7F6F2"],
            contrastLabel: data.contrastLabel || "High contrast",
            source: "vision-ai",
          };
        }
      }
    } catch {
      // Fall back silently to client-side pixel scan
    } finally {
      window.clearTimeout(timer);
    }
  }

  try {
    const img = await loadImageElement(imageSrc);
    const w = 48;
    const h = 60;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("No 2D context");

    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    // Quantize pixels into 32-step buckets to find dominant swatches
    const buckets = new Map<
      string,
      { count: number; r: number; g: number; b: number }
    >();
    let lumSum = 0;
    let lumSqSum = 0;
    let satSum = 0;
    let count = 0;
    let edgeHits = 0;

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const a = data[idx + 3] ?? 255;
        if (a < 80) continue;

        const r = data[idx] ?? 0;
        const g = data[idx + 1] ?? 0;
        const b = data[idx + 2] ?? 0;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        lumSum += lum;
        lumSqSum += lum * lum;
        satSum += rgbToSaturation(r, g, b);
        count += 1;

        if (x > 0) {
          const leftIdx = idx - 4;
          const lr = data[leftIdx] ?? 0;
          const lg = data[leftIdx + 1] ?? 0;
          const lb = data[leftIdx + 2] ?? 0;
          const diff =
            Math.abs(r - lr) + Math.abs(g - lg) + Math.abs(b - lb);
          if (diff > 110) edgeHits += 1;
        }

        const br = Math.round(r / 32) * 32;
        const bg = Math.round(g / 32) * 32;
        const bb = Math.round(b / 32) * 32;
        const key = `${br},${bg},${bb}`;
        const existing = buckets.get(key);
        if (existing) {
          existing.count += 1;
          existing.r += r;
          existing.g += g;
          existing.b += b;
        } else {
          buckets.set(key, { count: 1, r, g, b });
        }
      }
    }

    if (count === 0) throw new Error("Transparent canvas");

    const sorted = Array.from(buckets.values()).sort(
      (a, b) => b.count - a.count
    );
    const palette: string[] = [];
    for (const bucket of sorted) {
      const hex = rgbToHex(
        bucket.r / bucket.count,
        bucket.g / bucket.count,
        bucket.b / bucket.count
      );
      if (!palette.includes(hex)) {
        palette.push(hex);
      }
      if (palette.length === 4) break;
    }

    const avgLum = lumSum / count;
    const variance = Math.max(0, lumSqSum / count - avgLum * avgLum);
    const stdDev = Math.sqrt(variance);
    const avgSat = satSum / count;
    const edgeDensity = edgeHits / count;

    const mood =
      avgLum < 95 ? "dark ground" : avgLum > 180 ? "light stock" : "mid-tone field";
    const contrastLabel =
      stdDev > 76
        ? "High contrast"
        : stdDev > 46
          ? "Medium contrast"
          : "Soft contrast";
    const colorVibe =
      avgSat > 0.45
        ? "vivid neon"
        : avgSat > 0.22
          ? "rich pigment"
          : "muted editorial";
    const layoutVibe =
      edgeDensity > 0.24
        ? "dense graphic collage"
        : edgeDensity > 0.12
          ? "layered poster grid"
          : "minimal negative space";

    const swatchA = palette[0] ?? "#121210";
    const swatchB = palette[1] ?? swatchA;
    const design = `${contrastLabel} ${mood} pairing ${swatchA} & ${swatchB} accents`;
    const unique = `${colorVibe} palette organized as ${layoutVibe} (${fallback.category})`;

    return {
      unique,
      design,
      font: fallback.font,
      palette,
      contrastLabel,
      source: "live-canvas",
    };
  } catch {
    return {
      unique: fallback.unique,
      design: fallback.design,
      font: fallback.font,
      palette: ["#121210", "#E63B2E", "#F4C430", "#F7F6F2"],
      contrastLabel: "Curated",
      source: "live-canvas",
    };
  }
}
