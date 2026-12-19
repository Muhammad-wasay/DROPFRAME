import { loadImageElement } from "./aiClient";

function rgbDistance(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Removes a solid backdrop color from an image by flood-filling from all four
 * edges using the dominant corner RGB color. Falls back gracefully to the
 * original imageSrc if canvas access fails (e.g., CORS taint or SSR/tests).
 */
export async function removeSolidBackground(
  imageSrc: string,
  tolerance = 38
): Promise<string> {
  if (typeof document === "undefined" || !imageSrc) {
    return imageSrc;
  }

  try {
    const img = await loadImageElement(imageSrc);
    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (width <= 0 || height <= 0) return imageSrc;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return imageSrc;

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Sample 8 border points (4 corners + 4 edge midpoints) and pick the median RGB
    const midX = Math.floor(width / 2);
    const midY = Math.floor(height / 2);
    const borderCoords: Array<[number, number]> = [
      [0, 0],
      [midX, 0],
      [width - 1, 0],
      [0, midY],
      [width - 1, midY],
      [0, height - 1],
      [midX, height - 1],
      [width - 1, height - 1],
    ];
    const rs: number[] = [];
    const gs: number[] = [];
    const bs: number[] = [];
    for (const [cx, cy] of borderCoords) {
      const idx = (cy * width + cx) * 4;
      rs.push(data[idx] ?? 255);
      gs.push(data[idx + 1] ?? 255);
      bs.push(data[idx + 2] ?? 255);
    }
    const median = (values: number[]): number => {
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      if (sorted.length % 2 === 1) return sorted[mid] ?? 255;
      return ((sorted[mid - 1] ?? 255) + (sorted[mid] ?? 255)) / 2;
    };
    const bgR = median(rs);
    const bgG = median(gs);
    const bgB = median(bs);

    const featherMax = tolerance + 26;
    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const enqueue = (x: number, y: number) => {
      if (x < 0 || x >= width || y < 0 || y >= height) return;
      const pos = y * width + x;
      if (visited[pos] === 1) return;
      visited[pos] = 1;
      queue[tail] = pos;
      tail += 1;
    };

    // Seed flood-fill from all four outer borders
    for (let x = 0; x < width; x += 1) {
      enqueue(x, 0);
      enqueue(x, height - 1);
    }
    for (let y = 1; y < height - 1; y += 1) {
      enqueue(0, y);
      enqueue(width - 1, y);
    }

    while (head < tail) {
      const pos = queue[head] ?? 0;
      head += 1;
      const pIdx = pos * 4;
      const r = data[pIdx] ?? 0;
      const g = data[pIdx + 1] ?? 0;
      const b = data[pIdx + 2] ?? 0;
      const a = data[pIdx + 3] ?? 255;

      if (a === 0) continue;

      const dist = rgbDistance(r, g, b, bgR, bgG, bgB);
      if (dist <= tolerance) {
        data[pIdx + 3] = 0;
        const x = pos % width;
        const y = (pos - x) / width;
        enqueue(x + 1, y);
        enqueue(x - 1, y);
        enqueue(x, y + 1);
        enqueue(x, y - 1);
      } else if (dist <= featherMax) {
        const ratio = (dist - tolerance) / (featherMax - tolerance);
        const nextAlpha = Math.round(a * ratio);
        if (nextAlpha < a) {
          data[pIdx + 3] = nextAlpha;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    return imageSrc;
  }
}
