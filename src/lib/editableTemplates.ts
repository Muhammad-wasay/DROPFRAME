import {
  type ComposedLayer,
  renderLayersToSvgDataUrl,
} from "./posterComposer";

export interface EditablePosterTemplate {
  id: string;
  name: string;
  category: string;
  bgHex: string;
  previewSvgUrl: string;
  layers: ComposedLayer[];
}

function makeTemplate(
  id: string,
  name: string,
  category: string,
  bgHex: string,
  layers: ComposedLayer[]
): EditablePosterTemplate {
  return {
    id,
    name,
    category,
    bgHex,
    previewSvgUrl: renderLayersToSvgDataUrl(layers, bgHex, 600, 750, true),
    layers,
  };
}

export const EDITABLE_TEMPLATES: EditablePosterTemplate[] = [
  // ---------- 6 VIRAL "DROP YOUR PHOTO" BLUEPRINTS ----------
  makeTemplate("tpl-viral-id-pass", "Designer ID Pass", "Viral", "#6B2CF5", [
    { kind: "rect", x: 300, y: 58, width: 72, height: 140, fill: "#A6E800", originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 120, width: 22, height: 22, rx: 11, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 422, width: 396, height: 530, rx: 28, fill: "#F7F5EE", stroke: "#121210", strokeWidth: 4, originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 186, width: 92, height: 18, rx: 9, fill: "#6B2CF5", originX: "center", originY: "center" },
    { kind: "text", text: "PRO CREATIVE", x: 146, y: 234, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 100 },
    { kind: "text", text: "graphic", x: 144, y: 276, fontSize: 52, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "designer.", x: 144, y: 320, fontSize: 38, fontFamily: "Figtree, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "rect", x: 300, y: 458, width: 272, height: 214, rx: 20, fill: "#A6E800", stroke: "#121210", strokeWidth: 3, originX: "center", originY: "center" },
    { kind: "text", text: "DROP PHOTO", x: 300, y: 458, fontSize: 18, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 120 },
    { kind: "text", text: "Your Name", x: 164, y: 596, fontSize: 28, fontFamily: "Figtree, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "rect", x: 234, y: 618, width: 142, height: 10, fill: "#A6E800", originX: "center", originY: "center" },
    { kind: "text", text: "DIRECTOR OF ART", x: 164, y: 642, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#52504A", originX: "left", originY: "center", charSpacing: 90 },
    { kind: "rect", x: 184, y: 668, width: 6, height: 16, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 196, y: 668, width: 3, height: 16, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 206, y: 668, width: 8, height: 16, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 222, y: 668, width: 4, height: 16, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 232, y: 668, width: 7, height: 16, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 248, y: 668, width: 3, height: 16, fill: "#121210", originX: "center", originY: "center" },
  ]),

  makeTemplate("tpl-viral-meet-designer", "Meet the Designer", "Viral", "#DF6592", [
    { kind: "line", x1: 36, y1: 42, x2: 564, y2: 42, stroke: "#FFFFFF", strokeWidth: 2 },
    { kind: "text", text: "@DROPFRAME.STUDIO  •  MEET THE CREATOR", x: 300, y: 62, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#FFFFFF", originX: "center", originY: "center", charSpacing: 110 },
    { kind: "line", x1: 36, y1: 82, x2: 564, y2: 82, stroke: "#FFFFFF", strokeWidth: 2 },
    { kind: "rect", x: 170, y: 206, width: 232, height: 52, fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "meet the", x: 170, y: 206, fontSize: 34, fontFamily: "Figtree, sans-serif", fontWeight: "bold", fill: "#FFFFFF", originX: "center", originY: "center" },
    { kind: "text", text: "DESIGNER", x: 300, y: 310, fontSize: 108, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#FFFFFF", originX: "center", originY: "center", charSpacing: 20 },
    { kind: "line", x1: 48, y1: 378, x2: 552, y2: 378, stroke: "#FFFFFF", strokeWidth: 3 },
    { kind: "rect", x: 256, y: 544, width: 280, height: 268, rx: 14, fill: "#241C18", stroke: "#FFFFFF", strokeWidth: 4, originX: "center", originY: "center" },
    { kind: "text", text: "DROP B&W PHOTO", x: 256, y: 544, fontSize: 16, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#FFFFFF", originX: "center", originY: "center", charSpacing: 90 },
    { kind: "circle", x: 462, y: 572, radius: 66, fill: "#FFFFFF", stroke: "#121210", strokeWidth: 4 },
    { kind: "text", text: "★", x: 462, y: 576, fontSize: 64, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "line", x1: 36, y1: 706, x2: 564, y2: 706, stroke: "#FFFFFF", strokeWidth: 2 },
  ]),

  makeTemplate("tpl-viral-mixed-media", "Mixed Media Portrait", "Viral", "#F1EFEA", [
    { kind: "text", text: "MIXED", x: 300, y: 162, fontSize: 168, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#FF5B1F", originX: "center", originY: "center", charSpacing: -15 },
    { kind: "text", text: "MEDIA", x: 300, y: 332, fontSize: 168, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#FF5B1F", originX: "center", originY: "center", charSpacing: -15 },
    { kind: "rect", x: 300, y: 422, width: 320, height: 340, rx: 10, fill: "#1E1D1B", stroke: "#121210", strokeWidth: 4, originX: "center", originY: "center" },
    { kind: "text", text: "DROP PORTRAIT", x: 300, y: 422, fontSize: 16, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#F1EFEA", originX: "center", originY: "center", charSpacing: 110 },
    { kind: "rect", x: 300, y: 356, width: 256, height: 36, fill: "#9B5CFF", angle: -4, originX: "center", originY: "center" },
    { kind: "rect", x: 472, y: 610, width: 146, height: 30, fill: "#9B5CFF", angle: -18, originX: "center", originY: "center" },
    { kind: "text", text: "HAND DRAWN // STUDIO 26", x: 300, y: 694, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 130 },
  ]),

  makeTemplate("tpl-viral-shape-soul", "Shape of a Soul", "Viral", "#0E0E0D", [
    { kind: "circle", x: 300, y: 375, radius: 220, fill: "#E5D8C1" },
    { kind: "text", text: "THE", x: 48, y: 122, fontSize: 116, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#E5D8C1", originX: "left", originY: "center" },
    { kind: "text", text: "SHAPE", x: 300, y: 266, fontSize: 116, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#0E0E0D", originX: "center", originY: "center" },
    { kind: "text", text: "OF A", x: 300, y: 446, fontSize: 112, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#0E0E0D", originX: "center", originY: "center" },
    { kind: "text", text: "SOUL", x: 48, y: 610, fontSize: 128, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#E5D8C1", originX: "left", originY: "center" },
    { kind: "text", text: "CANNOT BE DEFINED", x: 548, y: 678, fontSize: 11, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#E5D8C1", originX: "right", originY: "center", charSpacing: 110 },
  ]),

  makeTemplate("tpl-viral-brutalist-concrete", "Brutalist Concrete", "Viral", "#EDEBE4", [
    { kind: "rect", x: 204, y: 375, width: 196, height: 750, fill: "#FFD200", originX: "center", originY: "center" },
    { kind: "circle", x: 382, y: 370, radius: 190, fill: "#0044CC" },
    { kind: "line", x1: 36, y1: 42, x2: 564, y2: 42, stroke: "#121210", strokeWidth: 2 },
    { kind: "text", text: "2027 // VISUAL DIRECTIONS", x: 42, y: 74, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 90 },
    { kind: "text", text: "BRUTALIST", x: 38, y: 192, fontSize: 112, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "GRAPHICS", x: 38, y: 300, fontSize: 112, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "rect", x: 274, y: 556, width: 296, height: 244, fill: "#181816", originX: "center", originY: "center" },
    { kind: "text", text: "DROP ARCHITECTURE", x: 274, y: 556, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#EDEBE4", originX: "center", originY: "center", charSpacing: 90 },
    { kind: "circle", x: 492, y: 604, radius: 64, fill: "#FFD200", stroke: "#121210", strokeWidth: 3 },
  ]),

  makeTemplate("tpl-viral-genz-street", "Gen-Z Streetwear", "Viral", "#F6F7FA", [
    { kind: "rect", x: 34, y: 470, width: 42, height: 42, fill: "#1255CC", originX: "center", originY: "center" },
    { kind: "rect", x: 34, y: 554, width: 42, height: 42, fill: "#1255CC", originX: "center", originY: "center" },
    { kind: "rect", x: 34, y: 638, width: 42, height: 42, fill: "#1255CC", originX: "center", originY: "center" },
    { kind: "rect", x: 256, y: 122, width: 320, height: 64, fill: "#DDF542", originX: "center", originY: "center", angle: -1.5 },
    { kind: "text", text: "don't be", x: 256, y: 122, fontSize: 44, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "LIKE REST", x: 300, y: 222, fontSize: 64, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#1255CC", originX: "center", originY: "center" },
    { kind: "text", text: "OF THEM", x: 248, y: 298, fontSize: 58, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#1255CC", originX: "center", originY: "center" },
    { kind: "rect", x: 332, y: 544, width: 330, height: 290, rx: 16, fill: "#E5E7EB", stroke: "#121210", strokeWidth: 3, originX: "center", originY: "center" },
    { kind: "text", text: "DROP CUTOUT PHOTO", x: 332, y: 544, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 90 },
    { kind: "circle", x: 112, y: 616, radius: 34, fill: "#FFFFFF", stroke: "#121210", strokeWidth: 2 },
    { kind: "text", text: "BE YOU", x: 112, y: 616, fontSize: 10, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
  ]),

  makeTemplate("tpl-swiss-identity", "Swiss Identity", "Swiss", "#F4F0E6", [
    { kind: "text", text: "DROP FRAME STUDIO — POSTER SERIES N°01", x: 40, y: 36, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 110 },
    { kind: "line", x1: 40, y1: 58, x2: 560, y2: 58, stroke: "#121210", strokeWidth: 2 },
    { kind: "text", text: "CREATIVE", x: 38, y: 185, fontSize: 132, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: -15 },
    { kind: "text", text: "DESIGN", x: 38, y: 350, fontSize: 146, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#FF3300", originX: "left", originY: "center", charSpacing: -15 },
    { kind: "text", text: "IDENTITY", x: 38, y: 515, fontSize: 132, fontFamily: "Anton, Impact, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: -15 },
    { kind: "line", x1: 40, y1: 618, x2: 560, y2: 618, stroke: "#121210", strokeWidth: 2 },
    { kind: "text", text: "SWISS GRID // 2026", x: 40, y: 668, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 120 },
    { kind: "text", text: "SERIES EDITION", x: 40, y: 694, fontSize: 11, fontFamily: "IBM Plex Mono, monospace", fontWeight: "normal", fill: "#52504A", originX: "left", originY: "center", charSpacing: 100 },
    { kind: "circle", x: 516, y: 678, radius: 38, fill: "#FF3300" },
  ]),

  makeTemplate("tpl-bubblegum-y2k", "Bubblegum Y2K", "Y2K", "#FF4DA6", [
    { kind: "rect", x: 300, y: 60, width: 170, height: 34, rx: 17, fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "8-BIT EDITION", x: 300, y: 60, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#DDF542", originX: "center", originY: "center", charSpacing: 120 },
    { kind: "text", text: "HYPER", x: 300, y: 158, fontSize: 98, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#FDFCFA", originX: "center", originY: "center" },
    { kind: "circle", x: 300, y: 390, radius: 170, fill: "#1D4ED8", stroke: "#121210", strokeWidth: 6 },
    { kind: "circle", x: 300, y: 390, radius: 108, fill: "#DDF542", stroke: "#121210", strokeWidth: 6 },
    { kind: "text", text: ":)", x: 300, y: 394, fontSize: 96, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 626, width: 390, height: 86, rx: 14, fill: "#121210", angle: -2, originX: "center", originY: "center" },
    { kind: "text", text: "POP!", x: 300, y: 626, fontSize: 66, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#FF4DA6", angle: -2, originX: "center", originY: "center" },
  ]),

  makeTemplate("tpl-acid-pixel", "Acid Pixel Matrix", "Pixel", "#141412", [
    { kind: "rect", x: 40, y: 40, width: 120, height: 34, fill: "#DDF542", originX: "left", originY: "top" },
    { kind: "text", text: "PX // 26", x: 100, y: 57, fontSize: 13, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 40, y: 120, width: 100, height: 100, fill: "#DDF542", originX: "left", originY: "top" },
    { kind: "rect", x: 140, y: 220, width: 100, height: 100, fill: "#FF4DA6", originX: "left", originY: "top" },
    { kind: "rect", x: 240, y: 120, width: 100, height: 100, fill: "#1D4ED8", originX: "left", originY: "top" },
    { kind: "rect", x: 460, y: 220, width: 100, height: 100, fill: "#DDF542", originX: "left", originY: "top" },
    { kind: "rect", x: 360, y: 320, width: 100, height: 100, fill: "#FF4DA6", originX: "left", originY: "top" },
    { kind: "text", text: "PIXEL", x: 40, y: 515, fontSize: 102, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#DDF542", originX: "left", originY: "center" },
    { kind: "text", text: "MATRIX", x: 40, y: 624, fontSize: 88, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#FDFCFA", originX: "left", originY: "center" },
    { kind: "line", x1: 40, y1: 690, x2: 560, y2: 690, stroke: "#FF4DA6", strokeWidth: 4 },
  ]),

  makeTemplate("tpl-brutalist-graphics", "Brutalist Graphics", "Brutalist", "#EFECE4", [
    { kind: "rect", x: 36, y: 36, width: 220, height: 678, fill: "#F4C430", originX: "left", originY: "top" },
    { kind: "circle", x: 360, y: 400, radius: 195, fill: "#1D4ED8" },
    { kind: "rect", x: 64, y: 440, width: 260, height: 210, fill: "#121210", originX: "left", originY: "top" },
    { kind: "text", text: "2027", x: 42, y: 66, fontSize: 22, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "BRUTALIST", x: 42, y: 170, fontSize: 104, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "GRAPHICS", x: 42, y: 274, fontSize: 108, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "circle", x: 486, y: 616, radius: 52, fill: "#FF3300" },
    { kind: "text", text: "DESIGN STUDY 07", x: 42, y: 690, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 110 },
  ]),

  makeTemplate("tpl-graffiti-raw", "Graffiti Raw Signal", "Street", "#141412", [
    { kind: "rect", x: 300, y: 170, width: 640, height: 68, fill: "#FF2E88", angle: -6, originX: "center", originY: "center" },
    { kind: "text", text: "NO PERMISSION // STREET ZINE", x: 300, y: 170, fontSize: 22, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#141412", angle: -6, originX: "center", originY: "center", charSpacing: 130 },
    { kind: "circle", x: 300, y: 392, radius: 134, fill: "#141412", stroke: "#C8FF00", strokeWidth: 10 },
    { kind: "text", text: "✕", x: 300, y: 396, fontSize: 140, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#C8FF00", originX: "center", originY: "center" },
    { kind: "rect", x: 42, y: 562, width: 226, height: 92, fill: "#C8FF00", originX: "left", originY: "top" },
    { kind: "text", text: "RAW", x: 155, y: 608, fontSize: 72, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#141412", originX: "center", originY: "center" },
    { kind: "rect", x: 280, y: 562, width: 278, height: 92, fill: "#FDFCFA", originX: "left", originY: "top" },
    { kind: "text", text: "SIGNAL", x: 419, y: 608, fontSize: 64, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#141412", originX: "center", originY: "center" },
    { kind: "text", text: "DROPFRAME // ACID PRESS", x: 44, y: 694, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#C8FF00", originX: "left", originY: "center", charSpacing: 120 },
  ]),

  makeTemplate("tpl-comic-pow", "Comic Pop POW!", "Pop-Art", "#F4C430", [
    { kind: "rect", x: 24, y: 24, width: 552, height: 702, fill: "#F4C430", stroke: "#121210", strokeWidth: 8, originX: "left", originY: "top" },
    { kind: "circle", x: 300, y: 360, radius: 220, fill: "#E63B2E", stroke: "#121210", strokeWidth: 6 },
    { kind: "circle", x: 300, y: 360, radius: 152, fill: "#FDFCFA", stroke: "#121210", strokeWidth: 6 },
    { kind: "rect", x: 46, y: 46, width: 204, height: 42, fill: "#121210", originX: "left", originY: "top" },
    { kind: "text", text: "ISSUE 09 // 2026", x: 148, y: 67, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#F4C430", originX: "center", originY: "center" },
    { kind: "text", text: "POW!", x: 300, y: 364, fontSize: 102, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#E63B2E", angle: -6, originX: "center", originY: "center" },
    { kind: "rect", x: 52, y: 598, width: 496, height: 92, fill: "#FDFCFA", stroke: "#121210", strokeWidth: 6, originX: "left", originY: "top" },
    { kind: "text", text: "BOLD INK · HALFTONE POP", x: 300, y: 644, fontSize: 22, fontFamily: "Space Grotesk, sans-serif", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
  ]),

  makeTemplate("tpl-bauhaus-035", "Bauhaus Module 035", "Editorial", "#F4F0E6", [
    { kind: "circle", x: 190, y: 240, radius: 130, fill: "#E63B2E" },
    { kind: "rect", x: 260, y: 120, width: 280, height: 140, fill: "#1D4ED8", originX: "left", originY: "top" },
    { kind: "rect", x: 60, y: 380, width: 220, height: 220, fill: "#F4C430", originX: "left", originY: "top" },
    { kind: "circle", x: 430, y: 490, radius: 110, fill: "#121210" },
    { kind: "line", x1: 60, y1: 640, x2: 540, y2: 640, stroke: "#121210", strokeWidth: 4 },
    { kind: "text", text: "MODULE 035", x: 60, y: 68, fontSize: 48, fontFamily: "Space Grotesk, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "BAUHAUS STUDY // 1923–2026", x: 60, y: 684, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 110 },
  ]),

  makeTemplate("tpl-cyber-wireframe", "Cyber Wireframe '26", "Cyber", "#0E0E0D", [
    { kind: "circle", x: 300, y: 420, radius: 176, fill: "#0E0E0D", stroke: "#DDF542", strokeWidth: 3 },
    { kind: "circle", x: 300, y: 420, radius: 120, fill: "#0E0E0D", stroke: "#C7B8FF", strokeWidth: 2 },
    { kind: "line", x1: 110, y1: 420, x2: 490, y2: 420, stroke: "#DDF542", strokeWidth: 2 },
    { kind: "line", x1: 300, y1: 230, x2: 300, y2: 610, stroke: "#DDF542", strokeWidth: 2 },
    { kind: "text", text: "DESIGN", x: 44, y: 126, fontSize: 118, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#F7F6F2", originX: "left", originY: "center" },
    { kind: "text", text: "TRENDS", x: 44, y: 238, fontSize: 118, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#F7F6F2", originX: "left", originY: "center" },
    { kind: "rect", x: 374, y: 516, width: 184, height: 48, rx: 24, fill: "#DDF542", originX: "left", originY: "top" },
    { kind: "text", text: "2026 FUTURE", x: 466, y: 540, fontSize: 15, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "GLOBAL NODE // 01", x: 44, y: 688, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#C7B8FF", originX: "left", originY: "center", charSpacing: 130 },
  ]),

  makeTemplate("tpl-warm-minimal", "Warm Editorial", "Editorial", "#EAE2D6", [
    { kind: "rect", x: 36, y: 36, width: 528, height: 678, fill: "#EAE2D6", stroke: "#2F241C", strokeWidth: 2, originX: "left", originY: "top" },
    { kind: "text", text: "STUDIO 01", x: 64, y: 78, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#2F241C", originX: "left", originY: "center", charSpacing: 160 },
    { kind: "text", text: "MY OWN", x: 300, y: 260, fontSize: 82, fontFamily: "Playfair Display, serif", fontWeight: "bold", fill: "#2F241C", originX: "center", originY: "center" },
    { kind: "text", text: "LEGACY", x: 300, y: 360, fontSize: 102, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#2F241C", originX: "center", originY: "center" },
    { kind: "line", x1: 180, y1: 444, x2: 420, y2: 444, stroke: "#E63B2E", strokeWidth: 4 },
    { kind: "text", text: "DISCIPLINE TODAY · QUIET FORM", x: 300, y: 492, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#52504A", originX: "center", originY: "center", charSpacing: 120 },
    { kind: "circle", x: 300, y: 604, radius: 34, fill: "#E63B2E" },
  ]),

  makeTemplate("tpl-riso-river", "Risograph River", "Risograph", "#F4F0E6", [
    { kind: "circle", x: 240, y: 360, radius: 185, fill: "#0E5A5A" },
    { kind: "circle", x: 360, y: 420, radius: 165, fill: "#F05438" },
    { kind: "text", text: "RIVER", x: 52, y: 112, fontSize: 112, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#0E5A5A", originX: "left", originY: "center" },
    { kind: "text", text: "SOUNDS", x: 52, y: 214, fontSize: 100, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#F05438", originX: "left", originY: "center" },
    { kind: "line", x1: 52, y1: 636, x2: 548, y2: 636, stroke: "#121210", strokeWidth: 3 },
    { kind: "text", text: "TWO-DRUM RISOGRAPH PRINT", x: 52, y: 678, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 110 },
  ]),

  makeTemplate("tpl-crimson-motion", "Crimson Motion", "Editorial", "#E63B2E", [
    { kind: "text", text: "MOTION", x: 300, y: 145, fontSize: 138, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#FDFCFA", originX: "center", originY: "center" },
    { kind: "text", text: "MOTION", x: 300, y: 292, fontSize: 138, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "MOTION", x: 300, y: 440, fontSize: 138, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#FDFCFA", originX: "center", originY: "center" },
    { kind: "line", x1: 48, y1: 564, x2: 552, y2: 564, stroke: "#FDFCFA", strokeWidth: 3 },
    { kind: "text", text: "MOVE · CREATE · REPEAT", x: 48, y: 618, fontSize: 18, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#FDFCFA", originX: "left", originY: "center", charSpacing: 140 },
    { kind: "circle", x: 516, y: 628, radius: 32, fill: "#F4C430" },
  ]),

  makeTemplate("tpl-collage-slice", "Torn Collage Slice", "Editorial", "#EFECE4", [
    { kind: "rect", x: 310, y: 120, width: 250, height: 500, fill: "#121210", originX: "left", originY: "top" },
    { kind: "rect", x: 240, y: 310, width: 260, height: 74, fill: "#EA580C", angle: -4, originX: "left", originY: "top" },
    { kind: "circle", x: 165, y: 465, radius: 94, fill: "#D97706" },
    { kind: "text", text: "GREAT", x: 42, y: 188, fontSize: 102, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "STORY", x: 42, y: 292, fontSize: 102, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#EA580C", originX: "left", originY: "center" },
    { kind: "text", text: "CHAPTER 02 // ARCHIVE", x: 42, y: 668, fontSize: 14, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 120 },
  ]),

  // ---------- 6 NEW EDITABLE TEMPLATES INSPIRED BY new-poster-1..7 ----------
  makeTemplate("tpl-shape-of-form", "Shape of Form", "Editorial", "#11110F", [
    { kind: "circle", x: 300, y: 382, radius: 220, fill: "#ECE4D2" },
    { kind: "text", text: "THE", x: 40, y: 128, fontSize: 108, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#ECE4D2", originX: "left", originY: "center" },
    { kind: "text", text: "SHAPE", x: 40, y: 244, fontSize: 108, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#11110F", originX: "left", originY: "center" },
    { kind: "text", text: "OF A", x: 40, y: 500, fontSize: 112, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#11110F", originX: "left", originY: "center" },
    { kind: "text", text: "FORM", x: 40, y: 626, fontSize: 116, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#ECE4D2", originX: "left", originY: "center" },
    { kind: "text", text: "BM / 461 · STUDIO", x: 560, y: 710, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#ECE4D2", originX: "right", originY: "center", charSpacing: 120 },
  ]),

  makeTemplate("tpl-spring-action", "Spring Action", "Risograph", "#F8EEE2", [
    { kind: "rect", x: 48, y: 92, width: 504, height: 158, rx: 79, fill: "#FF2D0A", originX: "left", originY: "top" },
    { kind: "rect", x: 168, y: 280, width: 392, height: 196, rx: 98, fill: "#FF2D0A", originX: "left", originY: "top" },
    { kind: "rect", x: 40, y: 472, width: 312, height: 184, rx: 92, fill: "#FF2D0A", originX: "left", originY: "top" },
    { kind: "text", text: "SPRING", x: 300, y: 182, fontSize: 146, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#0B1F5B", originX: "center", originY: "center" },
    { kind: "text", text: "INTO", x: 468, y: 378, fontSize: 66, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#0B1F5B", originX: "center", originY: "center" },
    { kind: "text", text: "ACTION", x: 296, y: 564, fontSize: 144, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#0B1F5B", originX: "center", originY: "center" },
    { kind: "text", text: "LIQUID SERIES // 2026", x: 300, y: 706, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 130 },
  ]),

  makeTemplate("tpl-visual-mind", "Visual Mind Acid", "Brutalist", "#7CFF3B", [
    { kind: "text", text: "DROPFRAME // ARCHIVE", x: 36, y: 40, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 120 },
    { kind: "text", text: "VISUAL", x: 32, y: 128, fontSize: 94, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "MIND", x: 32, y: 224, fontSize: 108, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "rect", x: 300, y: 420, width: 320, height: 220, rx: 18, fill: "#181816", stroke: "#121210", strokeWidth: 8, angle: -6, originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 416, width: 256, height: 152, rx: 12, fill: "#0B0B0A", stroke: "#7CFF3B", strokeWidth: 4, angle: -6, originX: "center", originY: "center" },
    { kind: "text", text: "24.08 — 25.08", x: 564, y: 656, fontSize: 42, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#121210", originX: "right", originY: "center" },
    { kind: "text", text: "ONLINE · FREE · DROP", x: 564, y: 702, fontSize: 11, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "right", originY: "center", charSpacing: 120 },
  ]),

  makeTemplate("tpl-lift-mode", "Lift Mode Pixel", "Cyber", "#F4F2EC", [
    { kind: "text", text: "LIFT", x: 300, y: 84, fontSize: 116, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#DC1F19", originX: "center", originY: "center" },
    { kind: "text", text: "MODE", x: 300, y: 188, fontSize: 102, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#DC1F19", originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 412, width: 260, height: 170, rx: 12, fill: "#121210", originX: "center", originY: "center" },
    { kind: "rect", x: 300, y: 412, width: 224, height: 134, rx: 6, fill: "#38BDF8", originX: "center", originY: "center" },
    { kind: "text", text: "UNIT 04", x: 300, y: 412, fontSize: 38, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "LIFT MODE", x: 300, y: 604, fontSize: 56, fontFamily: "Silkscreen, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "line", x1: 32, y1: 660, x2: 568, y2: 660, stroke: "#121210", strokeWidth: 2 },
    { kind: "text", text: "ISSUE 07  |  RANGE 2.4 KM  |  14 MIN", x: 300, y: 694, fontSize: 12, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 110 },
  ]),

  makeTemplate("tpl-go-big-drip", "Go Big Drip", "Street", "#ECEBE6", [
    { kind: "rect", x: 300, y: 58, width: 210, height: 38, fill: "#FDFCFA", stroke: "#121210", strokeWidth: 4, originX: "center", originY: "center" },
    { kind: "text", text: "DROP CREATIVE CO.", x: 300, y: 58, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center" },
    { kind: "text", text: "NEW\nFRESH\nUPDATE\nNOW!", x: 300, y: 374, fontSize: 114, fontFamily: "Dela Gothic One, sans-serif", fontWeight: "bold", fill: "#3B2CE5", originX: "center", originY: "center", textAlign: "center", lineHeight: 0.96 },
    { kind: "text", text: "GO BIG\nOR GO\nHOME!", x: 300, y: 384, fontSize: 96, fontFamily: "Rubik Bubbles, sans-serif", fontWeight: "bold", fill: "#11110F", angle: -6, originX: "center", originY: "center", textAlign: "center", lineHeight: 1.02 },
    { kind: "text", text: "DROPFRAME.STUDIO", x: 300, y: 694, fontSize: 11, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "center", originY: "center", charSpacing: 130 },
  ]),

  makeTemplate("tpl-mixed-media", "Mixed Media Violet", "Pop-Art", "#E8E8EA", [
    { kind: "rect", x: 32, y: 64, width: 170, height: 42, fill: "#8B5CF6", angle: 42, originX: "left", originY: "top" },
    { kind: "text", text: "MIXED\nMEDIA\nHAND\nDRAWN", x: 74, y: 326, fontSize: 112, fontFamily: "Anton, sans-serif", fontWeight: "bold", fill: "#FF4F17", originX: "left", originY: "center", lineHeight: 0.96 },
    { kind: "rect", x: 280, y: 220, width: 220, height: 34, fill: "#8B5CF6", angle: -2, originX: "left", originY: "top" },
    { kind: "circle", x: 460, y: 540, radius: 96, fill: "#8B5CF6" },
    { kind: "text", text: "SERIES 08 // 2026", x: 368, y: 120, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center" },
    { kind: "text", text: "RAW TEXTURE • VECTOR LAYOUT", x: 74, y: 660, fontSize: 13, fontFamily: "IBM Plex Mono, monospace", fontWeight: "bold", fill: "#121210", originX: "left", originY: "center", charSpacing: 110 },
  ]),
];
