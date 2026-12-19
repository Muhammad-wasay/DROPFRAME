import {
  type PosterAspect,
  type PosterCopyState,
  type PosterStyleConfig,
  getPosterDimensions,
} from "./posterStyles";

export interface RenderPosterOptions {
  canvas: HTMLCanvasElement;
  image: HTMLImageElement | null;
  style: PosterStyleConfig;
  copy: PosterCopyState;
  aspect: PosterAspect;
  accentHex: string;
  grainAmount: number;
  showTypography: boolean;
}

let cachedGrainCanvas: HTMLCanvasElement | null = null;
let cachedHalftoneCanvas: HTMLCanvasElement | null = null;

function getGrainPatternCanvas(): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (cachedGrainCanvas) return cachedGrainCanvas;
  const size = 180;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;
  const imgData = tctx.createImageData(size, size);
  const data = imgData.data;
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 256;
    const isSpeckle = v > 224 || v < 26;
    data[i] = v;
    data[i + 1] = Math.max(0, v - 6);
    data[i + 2] = Math.max(0, v - 14);
    data[i + 3] = isSpeckle ? 54 : 26;
  }
  tctx.putImageData(imgData, 0, 0);
  cachedGrainCanvas = tile;
  return tile;
}

function getHalftonePatternCanvas(): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (cachedHalftoneCanvas) return cachedHalftoneCanvas;
  const size = 10;
  const tile = document.createElement("canvas");
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;
  tctx.fillStyle = "rgba(18, 18, 16, 0.24)";
  tctx.beginPath();
  tctx.arc(size / 2, size / 2, 1.45, 0, Math.PI * 2);
  tctx.fill();
  cachedHalftoneCanvas = tile;
  return tile;
}

function drawScanlines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  alpha = 0.09,
  step = 6
): void {
  ctx.save();
  ctx.fillStyle = `rgba(18, 18, 16, ${alpha})`;
  for (let y = 0; y < h; y += step) {
    ctx.fillRect(0, y, w, 2);
  }
  ctx.restore();
}

function drawRegistrationMarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  inset: number,
  color: string,
  accentHex: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.55;
  const len = 18;
  const corners: Array<[number, number, number, number]> = [
    [inset, inset, 1, 1],
    [w - inset, inset, -1, 1],
    [inset, h - inset, 1, -1],
    [w - inset, h - inset, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * len, cy);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + dy * len);
    ctx.stroke();
  }
  // Tiny CMYK / ink registration strip at right edge
  const sw = 10;
  const sx = w - inset - sw;
  const sy = Math.round(h * 0.46);
  const inks = [color, accentHex, "#1D4ED8", "#F4C430"];
  inks.forEach((ink, idx) => {
    ctx.fillStyle = ink;
    ctx.fillRect(sx, sy + idx * (sw + 4), sw, sw);
  });
  ctx.restore();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
): void {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const imgRatio = iw / ih;
  const boxRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (imgRatio > boxRatio) {
    sw = ih * boxRatio;
    sx = (iw - sw) / 2;
  } else {
    sh = iw / boxRatio;
    sy = (ih - sh) * 0.25;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function splitHeadlineLines(raw: string, maxLines = 2): string[] {
  const clean = raw.trim().toUpperCase();
  if (!clean) return ["DROPFRAME"];
  const words = clean.split(/\s+/);
  if (words.length === 1 || clean.length <= 10 || maxLines === 1) {
    return [clean];
  }
  const mid = Math.ceil(words.length / 2);
  const line1 = words.slice(0, mid).join(" ");
  const line2 = words.slice(mid).join(" ");
  return line2 ? [line1, line2] : [line1];
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontTemplate: (size: number) => string,
  startSize: number,
  minSize: number,
  maxWidth: number
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = fontTemplate(size);
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 4;
  }
  return minSize;
}

function drawGlobe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  strokeColor: string
): void {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(2, r * 0.08);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx - r * 0.86, cy - r * 0.48);
  ctx.lineTo(cx + r * 0.86, cy - r * 0.48);
  ctx.moveTo(cx - r * 0.86, cy + r * 0.48);
  ctx.lineTo(cx + r * 0.86, cy + r * 0.48);
  ctx.stroke();
  ctx.restore();
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - size, cy);
  ctx.lineTo(cx + size, cy);
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx, cy + size);
  ctx.stroke();
  ctx.restore();
}

function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  const widths = [4, 2, 6, 2, 3, 7, 2, 5, 3, 2, 6, 4, 2, 5, 2, 7, 3, 4];
  let cursor = x;
  let idx = 0;
  while (cursor < x + w) {
    const barW = widths[idx % widths.length] ?? 3;
    const gap = widths[(idx + 3) % widths.length] ?? 3;
    if (cursor + barW <= x + w) {
      ctx.fillRect(cursor, y, barW, h);
    }
    cursor += barW + gap;
    idx++;
  }
  ctx.restore();
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPixelSmiley(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillRect(cx - r * 0.36, cy - r * 0.32, r * 0.14, r * 0.24);
  ctx.fillRect(cx + r * 0.22, cy - r * 0.32, r * 0.14, r * 0.24);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.04, r * 0.45, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
}

export function renderPoster({
  canvas,
  image,
  style,
  copy,
  aspect,
  accentHex,
  grainAmount,
  showTypography,
}: RenderPosterOptions): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { width: w, height: h } = getPosterDimensions(aspect);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;

  ctx.save();
  ctx.fillStyle = style.paperHex;
  ctx.fillRect(0, 0, w, h);

  // Base image geometry by style
  if (style.id === "film-grain-action") {
    const pad = Math.round(w * 0.075);
    const topY = Math.round(h * 0.22);
    const boxW = w - pad * 2;
    const boxH = h - topY - Math.round(h * 0.12);
    if (image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, topY, boxW, boxH);
      ctx.clip();
      drawImageCover(ctx, image, pad, topY, boxW, boxH);
      ctx.restore();
    }
  } else if (style.id === "collage-slice") {
    const imgX = Math.round(w * 0.34);
    const imgY = Math.round(h * 0.06);
    const imgW = Math.round(w * 0.62);
    const imgH = Math.round(h * 0.88);
    if (image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(imgX, imgY, imgW, imgH);
      ctx.clip();
      drawImageCover(ctx, image, imgX, imgY, imgW, imgH);
      ctx.restore();
    }
  } else if (style.id === "editorial-minimal") {
    if (image) {
      drawImageCover(ctx, image, 0, 0, w, h);
    }
  } else if (style.id === "streetwear-anime") {
    const pad = Math.round(w * 0.045);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, w, h);
    if (image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.clip();
      drawImageCover(ctx, image, pad, pad, w - pad * 2, h - pad * 2);
      ctx.restore();
    }
  } else if (style.id === "die-cut-sticker") {
    const pad = Math.round(w * 0.065);
    if (image) {
      ctx.save();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(pad - 14, pad - 14, w - pad * 2 + 28, h - pad * 2 + 28);
      ctx.strokeStyle = "#121210";
      ctx.lineWidth = 5;
      ctx.strokeRect(pad - 14, pad - 14, w - pad * 2 + 28, h - pad * 2 + 28);
      ctx.beginPath();
      ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.clip();
      drawImageCover(ctx, image, pad, pad, w - pad * 2, h - pad * 2);
      ctx.restore();
    }
  } else {
    if (image) {
      drawImageCover(ctx, image, 0, 0, w, h);
    }
  }

  // Print-grade overlays: halftone dot matrix, subtle wash, and tactile grain
  const halftoneTile = getHalftonePatternCanvas();
  if (halftoneTile) {
    const htPattern = ctx.createPattern(halftoneTile, "repeat");
    if (htPattern) {
      ctx.save();
      ctx.globalAlpha =
        style.id === "swiss-manifesto" || style.id === "streetwear-anime"
          ? 0.42
          : 0.2;
      ctx.fillStyle = htPattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  if (style.id === "y2k-pixel-pop" || style.id === "brutalist-glitch") {
    drawScanlines(ctx, w, h, style.id === "brutalist-glitch" ? 0.14 : 0.08, 6);
  }

  if (style.id === "editorial-minimal") {
    ctx.save();
    ctx.fillStyle = "rgba(234, 226, 214, 0.14)";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = style.inkHex;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    const frameInset = Math.round(w * 0.035);
    ctx.strokeRect(frameInset, frameInset, w - frameInset * 2, h - frameInset * 2);
    ctx.restore();
  }

  // Tactile print grain overlay (cached offscreen pattern)
  if (grainAmount > 0) {
    const tile = getGrainPatternCanvas();
    if (tile) {
      const pattern = ctx.createPattern(tile, "repeat");
      if (pattern) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.82, (grainAmount / 100) * 0.82);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
  }

  if (
    style.id === "swiss-manifesto" ||
    style.id === "collage-slice" ||
    style.id === "film-grain-action"
  ) {
    drawRegistrationMarks(ctx, w, h, Math.round(w * 0.03), style.inkHex, accentHex);
  }

  if (!showTypography) {
    ctx.restore();
    return;
  }

  const lines = splitHeadlineLines(copy.headline);
  const margin = Math.round(w * 0.075);

  if (style.id === "editorial-minimal") {
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = accentHex;
    ctx.font = 'italic 600 54px "Playfair Display", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText(copy.subline || "Building", w / 2, Math.round(h * 0.135));

    ctx.fillStyle = style.inkHex;
    const maxW = w - margin * 2;
    let yCursor = Math.round(h * 0.245);
    for (const ln of lines) {
      const sz = fitFontSize(
        ctx,
        ln,
        (s) => `700 ${s}px "Anton", sans-serif`,
        158,
        64,
        maxW
      );
      ctx.font = `700 ${sz}px "Anton", sans-serif`;
      ctx.fillText(ln, w / 2, yCursor);
      yCursor += sz * 0.96;
    }

    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillStyle = style.inkHex;
    ctx.textAlign = "left";
    ctx.fillText(copy.metaLeft.toUpperCase(), margin, Math.round(h * 0.055));
    ctx.textAlign = "right";
    ctx.fillText(copy.metaRight.toUpperCase(), w - margin, Math.round(h * 0.055));

    drawGlobe(ctx, w / 2, Math.round(h * 0.945), 22, style.inkHex);
    ctx.font = '500 17px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(copy.stamp.toUpperCase(), margin, Math.round(h * 0.95));
    ctx.restore();
  } else if (style.id === "film-grain-action") {
    ctx.save();
    ctx.fillStyle = accentHex;
    const maxW = Math.round(w * 0.66);
    let yPos = Math.round(h * 0.16);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    for (const ln of lines) {
      const sz = fitFontSize(
        ctx,
        ln,
        (s) => `700 ${s}px "Anton", sans-serif`,
        166,
        72,
        maxW
      );
      ctx.font = `700 ${sz}px "Anton", sans-serif`;
      ctx.fillStyle = "#151513";
      ctx.fillText(ln, margin + 5, yPos + 5);
      ctx.fillStyle = accentHex;
      ctx.fillText(ln, margin, yPos);
      yPos += sz * 0.92;
    }

    drawStarburst(
      ctx,
      Math.round(w * 0.835),
      Math.round(h * 0.135),
      118,
      26,
      14,
      "#151513"
    );

    ctx.fillStyle = accentHex;
    ctx.font = '700 28px "Space Grotesk", sans-serif';
    ctx.fillText(copy.subline.toUpperCase(), margin + 18, Math.round(h * 0.44));

    ctx.fillStyle = "#151513";
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(copy.metaLeft, margin, Math.round(h * 0.94));

    drawGlobe(ctx, w - margin - 52, Math.round(h * 0.875), 34, "#151513");
    ctx.font = '700 54px "Space Grotesk", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(copy.stamp.toUpperCase(), w - margin, Math.round(h * 0.955));
    ctx.restore();
  } else if (style.id === "die-cut-sticker") {
    ctx.save();
    // Angled masking tape headline badge
    ctx.translate(margin + 220, Math.round(h * 0.72));
    ctx.rotate(-0.045);
    ctx.fillStyle = accentHex;
    ctx.fillRect(-190, -56, 380, 112);
    ctx.strokeStyle = "#121210";
    ctx.lineWidth = 4;
    ctx.strokeRect(-190, -56, 380, 112);

    ctx.fillStyle = "#121210";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const tapeSize = fitFontSize(
      ctx,
      copy.headline.toUpperCase(),
      (s) => `700 ${s}px "Space Grotesk", sans-serif`,
      44,
      22,
      330
    );
    ctx.font = `700 ${tapeSize}px "Space Grotesk", sans-serif`;
    ctx.fillText(copy.headline.toUpperCase(), 0, -4);
    ctx.restore();

    ctx.save();
    // Top right stamp sticker
    ctx.translate(w - margin - 135, Math.round(h * 0.165));
    ctx.rotate(0.05);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-105, -42, 210, 84);
    ctx.strokeStyle = "#121210";
    ctx.lineWidth = 4;
    ctx.strokeRect(-105, -42, 210, 84);
    ctx.fillStyle = "#121210";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 28px "IBM Plex Mono", monospace';
    ctx.fillText(copy.stamp.toUpperCase(), 0, 0);
    ctx.restore();

    drawBarcode(ctx, w - margin - 190, h - margin - 72, 160, 44, "#FFFFFF");
    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '700 20px "IBM Plex Mono", monospace';
    ctx.fillText(copy.subline.toUpperCase(), margin + 12, h - margin - 34);
    ctx.restore();
  } else if (style.id === "y2k-pixel-pop") {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const topWords = lines[0] ?? "UNBOTHERED";
    const botWords = lines[1] ?? "";
    const maxW = w - margin * 2;
    const sz1 = fitFontSize(
      ctx,
      topWords,
      (s) => `700 ${s}px "Silkscreen", monospace`,
      96,
      44,
      maxW
    );
    ctx.font = `700 ${sz1}px "Silkscreen", monospace`;
    ctx.fillStyle = accentHex;
    ctx.fillText(topWords, w / 2 + 5, Math.round(h * 0.19) + 5);
    ctx.fillStyle = "#121210";
    ctx.fillText(topWords, w / 2, Math.round(h * 0.19));

    if (botWords) {
      const sz2 = fitFontSize(
        ctx,
        botWords,
        (s) => `700 ${s}px "Silkscreen", monospace`,
        118,
        48,
        maxW
      );
      ctx.font = `700 ${sz2}px "Silkscreen", monospace`;
      ctx.fillStyle = "#121210";
      ctx.fillText(botWords, w / 2 + 6, Math.round(h * 0.30) + 6);
      ctx.fillStyle = accentHex;
      ctx.fillText(botWords, w / 2, Math.round(h * 0.30));
    }

    drawPixelSmiley(ctx, w - margin - 46, Math.round(h * 0.105), 42, "#121210");

    ctx.fillStyle = "#121210";
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(copy.metaLeft.toUpperCase(), margin, Math.round(h * 0.055));
    ctx.textAlign = "right";
    ctx.fillText(copy.stamp.toUpperCase(), w - margin, Math.round(h * 0.055));

    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(copy.subline.toUpperCase(), margin, Math.round(h * 0.56));
    ctx.restore();
  } else if (style.id === "swiss-manifesto") {
    ctx.save();
    // Translucent paper scrim in center-left for readability
    ctx.fillStyle = "rgba(244, 242, 236, 0.72)";
    ctx.fillRect(margin - 24, Math.round(h * 0.28), w - margin * 2 + 48, Math.round(h * 0.44));

    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    const line1 = lines[0] ?? "BUILT";
    const line2 = lines[1] ?? "NOISE";
    const maxW = w - margin * 2;
    const sz1 = fitFontSize(
      ctx,
      line1,
      (s) => `700 ${s}px "Space Grotesk", sans-serif`,
      152,
      62,
      maxW
    );
    ctx.font = `700 ${sz1}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = "#121210";
    ctx.fillText(line1, margin, Math.round(h * 0.41));

    // Highlight pill bar
    ctx.fillStyle = accentHex;
    ctx.fillRect(margin, Math.round(h * 0.445), Math.round(w * 0.48), 72);
    ctx.fillStyle = "#121210";
    ctx.font = 'italic 600 44px "Playfair Display", Georgia, serif';
    ctx.fillText(copy.subline || "FROM THE", margin + 22, Math.round(h * 0.496));

    const sz2 = fitFontSize(
      ctx,
      line2,
      (s) => `700 ${s}px "Anton", sans-serif`,
      196,
      78,
      maxW
    );
    ctx.font = `700 ${sz2}px "Anton", sans-serif`;
    ctx.fillStyle = "#121210";
    ctx.fillText(line2, margin, Math.round(h * 0.675));

    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText(copy.metaLeft.toUpperCase(), margin, Math.round(h * 0.065));
    ctx.textAlign = "right";
    ctx.fillText(copy.stamp.toUpperCase(), w - margin, Math.round(h * 0.065));
    ctx.restore();
  } else if (style.id === "collage-slice") {
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const words = copy.headline.trim().toUpperCase().split(/\s+/);
    const stacked = words.length ? words : ["GREAT", "STORY"];
    const colMaxW = Math.round(w * 0.30);
    let yCursor = Math.round(h * 0.25);
    stacked.slice(0, 4).forEach((word, i) => {
      const sz = fitFontSize(
        ctx,
        word,
        (s) => `700 ${s}px "Anton", sans-serif`,
        118,
        46,
        colMaxW
      );
      ctx.font = `700 ${sz}px "Anton", sans-serif`;
      ctx.fillStyle = i % 2 === 1 ? accentHex : style.inkHex;
      ctx.fillText(word, margin, yCursor);
      yCursor += sz * 1.04;
    });

    ctx.fillStyle = style.inkHex;
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText(copy.subline.toUpperCase(), margin, yCursor + 20);
    ctx.fillRect(margin, Math.round(h * 0.14), 140, 4);
    ctx.fillText(copy.stamp.toUpperCase(), margin, Math.round(h * 0.915));
    ctx.restore();
  } else if (style.id === "streetwear-anime") {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const title = copy.headline.trim().toUpperCase() || "RAREVISION";
    const sz = fitFontSize(
      ctx,
      title,
      (s) => `700 ${s}px "Space Grotesk", sans-serif`,
      138,
      54,
      w - margin * 2
    );
    ctx.font = `700 ${sz}px "Space Grotesk", sans-serif`;
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#121210";
    ctx.strokeText(title, w / 2, Math.round(h * 0.18));
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(title, w / 2, Math.round(h * 0.18));

    // Bottom street zine spec bar
    ctx.fillStyle = "rgba(18, 18, 16, 0.88)";
    ctx.fillRect(margin, h - Math.round(h * 0.105), w - margin * 2, 68);
    ctx.fillStyle = accentHex;
    ctx.font = '700 22px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(copy.subline.toUpperCase(), margin + 24, h - Math.round(h * 0.105) + 42);
    ctx.textAlign = "right";
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(copy.stamp.toUpperCase(), w - margin - 24, h - Math.round(h * 0.105) + 42);
    ctx.restore();
  } else {
    // brutalist-glitch
    ctx.save();
    // Subtle dark gradient top scrim
    const grad = ctx.createLinearGradient(0, 0, 0, Math.round(h * 0.34));
    grad.addColorStop(0, "rgba(18, 18, 16, 0.82)");
    grad.addColorStop(1, "rgba(18, 18, 16, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, Math.round(h * 0.34));

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const title = copy.headline.trim().toUpperCase() || "DISRUPT";
    const sz = fitFontSize(
      ctx,
      title,
      (s) => `700 ${s}px "Anton", sans-serif`,
      210,
      78,
      w - margin * 2
    );
    ctx.font = `700 ${sz}px "Anton", sans-serif`;
    ctx.fillStyle = "rgba(34, 211, 238, 0.72)";
    ctx.fillText(title, w / 2 - 6, Math.round(h * 0.215) - 2);
    ctx.fillStyle = accentHex;
    ctx.fillText(title, w / 2 + 6, Math.round(h * 0.215) + 2);
    ctx.fillStyle = "#F5F3EE";
    ctx.fillText(title, w / 2, Math.round(h * 0.215));

    // Translucent chromatic accent block matching brutalist prism aesthetic
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = accentHex;
    ctx.fillRect(Math.round(w * 0.52), Math.round(h * 0.44), Math.round(w * 0.22), Math.round(w * 0.22));
    ctx.globalAlpha = 1;

    drawCrosshair(ctx, w - margin, Math.round(h * 0.08), 14, "#F5F3EE");
    drawCrosshair(ctx, w - margin, Math.round(h * 0.12), 14, "#F5F3EE");

    ctx.strokeStyle = "#F5F3EE";
    ctx.lineWidth = 2;
    ctx.strokeRect(margin, h - margin - 64, 150, 56);
    ctx.fillStyle = "#F5F3EE";
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText(copy.stamp.toUpperCase(), margin + 16, h - margin - 28);
    ctx.textAlign = "right";
    ctx.fillText(copy.subline.toUpperCase(), w - margin, h - margin - 28);
    ctx.restore();
  }

  ctx.restore();
}

export function exportPosterPng(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}
