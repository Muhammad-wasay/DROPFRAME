export type ComposedLayer =
  | {
      kind: "text";
      text: string;
      x: number;
      y: number;
      fontSize: number;
      fontFamily: string;
      fontWeight?: "normal" | "bold";
      fill: string;
      originX?: "left" | "center" | "right";
      originY?: "top" | "center" | "bottom";
      charSpacing?: number;
      lineHeight?: number;
      angle?: number;
      textAlign?: "left" | "center" | "right";
      backgroundColor?: string;
    }
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
      rx?: number;
      angle?: number;
      originX?: "left" | "center" | "right";
      originY?: "top" | "center" | "bottom";
    }
  | {
      kind: "circle";
      x: number;
      y: number;
      radius: number;
      fill: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      kind: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      strokeWidth: number;
    };

export interface ComposedPosterResult {
  svgDataUrl: string;
  headline: string;
  subline: string;
  palette: string[];
  bgHex: string;
  layers: ComposedLayer[];
}

export function getLogicalCanvasSize(aspect: "2:3" | "4:5" | "1:1"): {
  width: number;
  height: number;
} {
  if (aspect === "2:3") return { width: 600, height: 900 };
  if (aspect === "1:1") return { width: 600, height: 600 };
  return { width: 600, height: 750 };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractQuotedStrings(prompt: string): string[] {
  const results: string[] = [];
  const regex = /[“"']([^“”"']{2,64})[”"']/g;
  let match = regex.exec(prompt);
  while (match !== null) {
    const clean = (match[1] ?? "").trim();
    if (clean.length >= 2) {
      results.push(clean);
    }
    match = regex.exec(prompt);
  }
  return results;
}

export function isTypographicPosterPrompt(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  const hasPhotoSubject =
    /\b(photo|photograph|portrait|person|woman|man|girl|boy|model|human|face|athlete|skater|anime|character|bust|sculpture|cat|dog|car)\b/.test(
      lower
    );
  if (hasPhotoSubject) return false;

  const quoted = extractQuotedStrings(prompt);
  if (quoted.length >= 2) return true;

  const typographicKeywords =
    /\b(swiss international|typographic style|typography poster|uppercase typography|stacked vertically|impact lines|display lettering|minimalist.*poster.*text|edge to edge.*typography)\b/;
  return typographicKeywords.test(lower);
}

function pickColorFromPrompt(
  lower: string,
  fallbackBg: string,
  fallbackInk: string,
  fallbackAccent: string
): { bgHex: string; inkHex: string; accentHex: string } {
  let bgHex = fallbackBg;
  let inkHex = fallbackInk;
  let accentHex = fallbackAccent;

  const hexMatches = lower.match(/#[0-9a-f]{6}\b/gi);
  if (hexMatches && hexMatches.length > 0) {
    accentHex = (hexMatches[0] ?? fallbackAccent).toUpperCase();
  } else if (/\b(vermilion|red-orange|orange-red)\b/.test(lower)) {
    accentHex = "#FF3300";
  } else if (/\b(acid|lime)\b/.test(lower)) {
    accentHex = "#DDF542";
  } else if (/\b(cobalt|electric blue|royal blue)\b/.test(lower)) {
    accentHex = "#1D4ED8";
  } else if (/\b(hot pink|magenta|bubblegum)\b/.test(lower)) {
    accentHex = "#FF4DA6";
  } else if (/\b(canary|yellow|gold)\b/.test(lower)) {
    accentHex = "#F4C430";
  } else if (/\b(crimson|red)\b/.test(lower)) {
    accentHex = "#E63B2E";
  }

  if (/\b(cream|off-white|natural paper|warm.*paper|ivory|sand)\b/.test(lower)) {
    bgHex = "#F4F0E6";
    inkHex = "#121210";
  } else if (/\b(pure black|matte black|charcoal|dark.*background|black background)\b/.test(lower)) {
    bgHex = "#141412";
    inkHex = "#F7F6F2";
  } else if (/\b(white background|clean white)\b/.test(lower)) {
    bgHex = "#FDFCFA";
    inkHex = "#121210";
  } else if (/\b(pink background|hot pink backdrop)\b/.test(lower)) {
    bgHex = "#FF4DA6";
    inkHex = "#121210";
  } else if (/\b(yellow background|canary backdrop)\b/.test(lower)) {
    bgHex = "#F4C430";
    inkHex = "#121210";
  } else if (/\b(cobalt background|blue background)\b/.test(lower)) {
    bgHex = "#1D4ED8";
    inkHex = "#FDFCFA";
  }

  return { bgHex, inkHex, accentHex };
}

export function renderLayersToSvgDataUrl(
  layers: ComposedLayer[],
  bgHex: string,
  width: number,
  height: number,
  withGrain = true
): string {
  const shapes: string[] = [];

  for (const layer of layers) {
    if (layer.kind === "rect") {
      const ox =
        layer.originX === "center"
          ? layer.x - layer.width / 2
          : layer.originX === "right"
            ? layer.x - layer.width
            : layer.x;
      const oy =
        layer.originY === "center"
          ? layer.y - layer.height / 2
          : layer.originY === "bottom"
            ? layer.y - layer.height
            : layer.y;
      const transform = layer.angle
        ? ` transform="rotate(${layer.angle} ${layer.x} ${layer.y})"`
        : "";
      const strokeAttr = layer.stroke
        ? ` stroke="${layer.stroke}" stroke-width="${layer.strokeWidth ?? 2}"`
        : "";
      const rxAttr = layer.rx ? ` rx="${layer.rx}"` : "";
      shapes.push(
        `<rect x="${ox}" y="${oy}" width="${layer.width}" height="${layer.height}" fill="${layer.fill}"${strokeAttr}${rxAttr}${transform}/>`
      );
    } else if (layer.kind === "circle") {
      const strokeAttr = layer.stroke
        ? ` stroke="${layer.stroke}" stroke-width="${layer.strokeWidth ?? 2}"`
        : "";
      shapes.push(
        `<circle cx="${layer.x}" cy="${layer.y}" r="${layer.radius}" fill="${layer.fill}"${strokeAttr}/>`
      );
    } else if (layer.kind === "line") {
      shapes.push(
        `<line x1="${layer.x1}" y1="${layer.y1}" x2="${layer.x2}" y2="${layer.y2}" stroke="${layer.stroke}" stroke-width="${layer.strokeWidth}"/>`
      );
    } else {
      const anchor =
        layer.originX === "left"
          ? "start"
          : layer.originX === "right"
            ? "end"
            : "middle";
      const baseline =
        layer.originY === "top"
          ? "hanging"
          : layer.originY === "bottom"
            ? "alphabetic"
            : "central";
      const ls =
        layer.charSpacing && layer.charSpacing !== 0
          ? ` letter-spacing="${(layer.charSpacing / 1000) * layer.fontSize}px"`
          : "";
      const transform = layer.angle
        ? ` transform="rotate(${layer.angle} ${layer.x} ${layer.y})"`
        : "";
      const weight = layer.fontWeight === "normal" ? "500" : "800";
      const lines = layer.text.split("\n");
      if (lines.length === 1) {
        shapes.push(
          `<text x="${layer.x}" y="${layer.y}" font-family="${escapeXml(layer.fontFamily)}" font-size="${layer.fontSize}" font-weight="${weight}" fill="${layer.fill}" text-anchor="${anchor}" dominant-baseline="${baseline}"${ls}${transform}>${escapeXml(layer.text)}</text>`
        );
      } else {
        const lh = (layer.lineHeight ?? 1.02) * layer.fontSize;
        const startY = layer.y - ((lines.length - 1) * lh) / 2;
        const tspans = lines
          .map(
            (ln, idx) =>
              `<tspan x="${layer.x}" y="${startY + idx * lh}">${escapeXml(ln)}</tspan>`
          )
          .join("");
        shapes.push(
          `<text font-family="${escapeXml(layer.fontFamily)}" font-size="${layer.fontSize}" font-weight="${weight}" fill="${layer.fill}" text-anchor="${anchor}" dominant-baseline="${baseline}"${ls}${transform}>${tspans}</text>`
        );
      }
    }
  }

  const grainDefs = withGrain
    ? `<defs>
        <pattern id="dfGrain" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="2" r="0.6" fill="#121210" fill-opacity="0.05"/>
          <circle cx="4.5" cy="4.5" r="0.55" fill="#121210" fill-opacity="0.04"/>
        </pattern>
      </defs>`
    : "";
  const grainRect = withGrain
    ? `<rect width="${width}" height="${height}" fill="url(#dfGrain)" pointer-events="none"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${grainDefs}<rect width="${width}" height="${height}" fill="${bgHex}"/>${shapes.join("")}${grainRect}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function composeTypographicPoster(
  prompt: string,
  aspect: "2:3" | "4:5" | "1:1",
  paletteHexes: string[]
): ComposedPosterResult {
  const { width, height } = getLogicalCanvasSize(aspect);
  const lower = prompt.toLowerCase();

  const fallbackBg = "#F4F0E6";
  const fallbackInk = "#121210";
  const fallbackAccent = paletteHexes[1] ?? "#FF3300";
  const { bgHex, inkHex, accentHex } = pickColorFromPrompt(
    lower,
    fallbackBg,
    fallbackInk,
    fallbackAccent
  );

  const quoted = extractQuotedStrings(prompt);
  const captions = quoted.filter((q) => q.length > 18);
  let impactLines = quoted.filter((q) => q.length <= 18);

  if (impactLines.length === 0) {
    const words = prompt
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4)
      .slice(0, 3);
    impactLines = words.length > 0 ? words : ["DESIGN", "STUDIO", "SERIES"];
  }

  const maxLines = Math.min(impactLines.length, 4);
  const lines = impactLines.slice(0, maxLines).map((l) => l.toUpperCase());
  const topCaption = (
    captions[0] ?? "DROP FRAME STUDIO — POSTER SERIES N°01"
  ).toUpperCase();

  const padX = 40;
  const layers: ComposedLayer[] = [
    // Subtle precision editorial frame rules
    {
      kind: "line",
      x1: padX,
      y1: 58,
      x2: width - padX,
      y2: 58,
      stroke: inkHex,
      strokeWidth: 2,
    },
    // Top-left understated editorial caption
    {
      kind: "text",
      text: topCaption,
      x: padX,
      y: 34,
      fontSize: 12,
      fontFamily: "IBM Plex Mono, monospace",
      fontWeight: "bold",
      fill: inkHex,
      originX: "left",
      originY: "center",
      charSpacing: 110,
    },
  ];

  // Pick focal middle line index for the accent color
  const accentIdx = lines.length >= 3 ? 1 : lines.length - 1;
  const longestLen = Math.max(...lines.map((l) => l.length), 5);
  const usableH = height - 210;
  const lineSpacing = usableH / lines.length;
  const widthBasedSize = Math.floor(((width - padX * 2) / longestLen) * 1.92);
  const heightBasedSize = Math.floor(lineSpacing * 0.86);
  const fontSize = Math.max(54, Math.min(168, widthBasedSize, heightBasedSize));

  const startY = 112 + lineSpacing / 2;

  lines.forEach((word, idx) => {
    layers.push({
      kind: "text",
      text: word,
      x: padX - 2,
      y: Math.round(startY + idx * lineSpacing),
      fontSize,
      fontFamily: "Anton, Impact, sans-serif",
      fontWeight: "bold",
      fill: idx === accentIdx ? accentHex : inkHex,
      originX: "left",
      originY: "center",
      charSpacing: -20,
    });
  });

  // Minimal requested geometric accent in negative space
  const wantsCircle = /\b(circle|dot|disc|sphere)\b/.test(lower) || !/\bblock\b/.test(lower);
  if (wantsCircle) {
    layers.push({
      kind: "circle",
      x: width - padX - 38,
      y: height - 88,
      radius: 38,
      fill: accentHex,
    });
  } else {
    layers.push({
      kind: "rect",
      x: width - padX - 96,
      y: height - 112,
      width: 96,
      height: 44,
      fill: accentHex,
      originX: "left",
      originY: "top",
    });
  }

  // Bottom editorial Swiss index bar
  layers.push(
    {
      kind: "line",
      x1: padX,
      y1: height - 144,
      x2: width - padX,
      y2: height - 144,
      stroke: inkHex,
      strokeWidth: 2,
    },
    {
      kind: "text",
      text: `SWISS GRID // ${aspect}`,
      x: padX,
      y: height - 96,
      fontSize: 13,
      fontFamily: "IBM Plex Mono, monospace",
      fontWeight: "bold",
      fill: inkHex,
      originX: "left",
      originY: "center",
      charSpacing: 120,
    },
    {
      kind: "text",
      text: `PALETTE ${accentHex}`,
      x: padX,
      y: height - 70,
      fontSize: 11,
      fontFamily: "IBM Plex Mono, monospace",
      fontWeight: "normal",
      fill: inkHex,
      originX: "left",
      originY: "center",
      charSpacing: 100,
    }
  );

  const svgDataUrl = renderLayersToSvgDataUrl(layers, bgHex, width, height, true);

  return {
    svgDataUrl,
    headline: lines.join(" "),
    subline: topCaption,
    palette: [bgHex, inkHex, accentHex],
    bgHex,
    layers,
  };
}
