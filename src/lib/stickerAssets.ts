export type StickerCategory =
  | "Pixel & Y2K"
  | "Graffiti"
  | "Pop & Cartoon"
  | "Brutalist"
  | "Editorial";

export interface VisualStickerItem {
  id: string;
  label: string;
  category: StickerCategory;
  svgMarkup: string;
  dataUrl: string;
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeSticker(
  id: string,
  label: string,
  category: StickerCategory,
  svgMarkup: string
): VisualStickerItem {
  return {
    id,
    label,
    category,
    svgMarkup,
    dataUrl: svgToDataUrl(svgMarkup),
  };
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  "Pixel & Y2K",
  "Graffiti",
  "Pop & Cartoon",
  "Brutalist",
  "Editorial",
];

export const VISUAL_STICKERS: Record<StickerCategory, VisualStickerItem[]> = {
  "Pixel & Y2K": [
    makeSticker(
      "y2k-cursor",
      "CURSOR",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <polygon points="22,16 22,96 44,74 60,104 74,97 58,67 88,67" fill="#DDF542" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>
      </svg>`
    ),
    makeSticker(
      "y2k-2026",
      "PIXEL 26",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 80" width="180" height="80">
        <rect x="6" y="10" width="168" height="60" rx="10" fill="#1D4ED8" stroke="#121210" stroke-width="6"/>
        <text x="90" y="51" font-family="monospace" font-size="34" font-weight="900" fill="#DDF542" text-anchor="middle" letter-spacing="4">2026</text>
      </svg>`
    ),
    makeSticker(
      "y2k-smiley",
      "SMILEY",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="48" fill="#DDF542" stroke="#121210" stroke-width="7"/>
        <rect x="39" y="39" width="11" height="20" rx="2" fill="#121210"/>
        <rect x="70" y="39" width="11" height="20" rx="2" fill="#121210"/>
        <path d="M 35 72 Q 60 96 85 72" fill="none" stroke="#121210" stroke-width="7" stroke-linecap="round"/>
      </svg>`
    ),
    makeSticker(
      "y2k-sparkle",
      "SPARKLE",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <path d="M 60 8 L 72 46 L 110 58 L 72 70 L 60 108 L 48 70 L 10 58 L 48 46 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="96" cy="24" r="9" fill="#DDF542" stroke="#121210" stroke-width="4"/>
      </svg>`
    ),
    makeSticker(
      "y2k-live",
      "LIVE TAG",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 76" width="180" height="76">
        <rect x="8" y="10" width="164" height="56" rx="28" fill="#121210"/>
        <circle cx="40" cy="38" r="10" fill="#E63B2E"/>
        <text x="104" y="48" font-family="monospace" font-size="28" font-weight="800" fill="#FDFCFA" text-anchor="middle" letter-spacing="3">LIVE</text>
      </svg>`
    ),
    makeSticker(
      "y2k-checker",
      "CHECKER",
      "Pixel & Y2K",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 84" width="160" height="84">
        <rect x="6" y="6" width="148" height="72" rx="10" fill="#F7F6F2" stroke="#121210" stroke-width="6"/>
        <g clip-path="inset(3px round 7px)">
          <rect x="6" y="6" width="37" height="36" fill="#121210"/>
          <rect x="80" y="6" width="37" height="36" fill="#121210"/>
          <rect x="43" y="42" width="37" height="36" fill="#1D4ED8"/>
          <rect x="117" y="42" width="37" height="36" fill="#1D4ED8"/>
          <rect x="6" y="42" width="37" height="36" fill="#FF4DA6"/>
          <rect x="80" y="42" width="37" height="36" fill="#FF4DA6"/>
        </g>
      </svg>`
    ),
  ],

  Graffiti: [
    makeSticker(
      "graf-starburst",
      "STARBURST",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <polygon points="60,4 72,38 106,22 86,52 118,68 82,78 96,112 62,92 38,116 40,82 6,72 36,52 18,22 50,36" fill="#C8FF00" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>
      </svg>`
    ),
    makeSticker(
      "graf-tagx",
      "TAG X",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 80" width="180" height="80">
        <g stroke="#FF2E88" stroke-width="14" stroke-linecap="square">
          <line x1="20" y1="18" x2="54" y2="62"/><line x1="54" y1="18" x2="20" y2="62"/>
          <line x1="73" y1="18" x2="107" y2="62"/><line x1="107" y1="18" x2="73" y2="62"/>
          <line x1="126" y1="18" x2="160" y2="62"/><line x1="160" y1="18" x2="126" y2="62"/>
        </g>
      </svg>`
    ),
    makeSticker(
      "graf-crown",
      "CROWN",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="140" height="100">
        <polygon points="14,84 18,26 48,54 70,14 92,54 122,26 126,84" fill="#F4C430" stroke="#121210" stroke-width="7" stroke-linejoin="round"/>
        <rect x="14" y="76" width="112" height="14" rx="4" fill="#121210"/>
      </svg>`
    ),
    makeSticker(
      "graf-norules",
      "NO RULES",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 78" width="190" height="78">
        <g transform="rotate(-4 95 39)">
          <rect x="8" y="14" width="174" height="50" fill="#121210"/>
          <text x="95" y="49" font-family="sans-serif" font-size="27" font-weight="900" fill="#C8FF00" text-anchor="middle" letter-spacing="2">NO RULES</text>
        </g>
      </svg>`
    ),
    makeSticker(
      "graf-ring",
      "SPRAY RING",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="44" fill="none" stroke="#FF2E88" stroke-width="11" stroke-dasharray="28 10"/>
        <circle cx="60" cy="60" r="24" fill="none" stroke="#121210" stroke-width="5"/>
      </svg>`
    ),
    makeSticker(
      "graf-arrow",
      "DRIP ARROW",
      "Graffiti",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="140" height="100">
        <path d="M 14 58 Q 52 24 114 48" fill="none" stroke="#E63B2E" stroke-width="12" stroke-linecap="round"/>
        <path d="M 92 24 L 122 50 L 86 68" fill="none" stroke="#E63B2E" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    ),
  ],

  "Pop & Cartoon": [
    makeSticker(
      "pop-boom",
      "BOOM!",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 110" width="180" height="110">
        <polygon points="90,4 108,28 148,14 140,44 176,56 142,74 156,102 114,88 90,108 68,86 28,100 40,70 6,54 40,40 30,12 72,26" fill="#F4C430" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>
        <text x="90" y="65" font-family="sans-serif" font-size="30" font-weight="900" fill="#E63B2E" stroke="#121210" stroke-width="2" text-anchor="middle">BOOM!</text>
      </svg>`
    ),
    makeSticker(
      "pop-pow",
      "POW!",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110" width="160" height="110">
        <polygon points="80,6 98,34 142,20 126,52 154,78 112,82 94,106 70,82 26,96 42,64 10,42 50,36" fill="#FDFCFA" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>
        <text x="80" y="66" font-family="sans-serif" font-size="32" font-weight="900" fill="#1D4ED8" text-anchor="middle">POW!</text>
      </svg>`
    ),
    makeSticker(
      "pop-hearts",
      "HEARTS",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="160" height="90">
        <path d="M 32 72 C 10 52 10 28 24 22 C 34 18 42 28 42 28 C 42 28 50 18 60 22 C 74 28 74 52 52 72 L 42 80 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5"/>
        <path d="M 102 68 C 82 50 82 28 95 22 C 104 18 112 28 112 28 C 112 28 120 18 129 22 C 142 28 142 50 122 68 L 112 76 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/>
      </svg>`
    ),
    makeSticker(
      "pop-art",
      "100% ART",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="50" fill="#C7B8FF" stroke="#121210" stroke-width="6"/>
        <text x="60" y="56" font-family="sans-serif" font-size="28" font-weight="900" fill="#121210" text-anchor="middle">100%</text>
        <text x="60" y="82" font-family="monospace" font-size="18" font-weight="800" fill="#121210" text-anchor="middle">ART</text>
      </svg>`
    ),
    makeSticker(
      "pop-bolt",
      "BOLT",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" width="100" height="120">
        <polygon points="62,6 18,68 48,68 38,114 84,50 52,50" fill="#F4C430" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>
      </svg>`
    ),
    makeSticker(
      "pop-pill",
      "NEW DROP",
      "Pop & Cartoon",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 76" width="180" height="76">
        <rect x="8" y="10" width="164" height="56" rx="28" fill="#E63B2E" stroke="#121210" stroke-width="6"/>
        <text x="90" y="47" font-family="sans-serif" font-size="24" font-weight="900" fill="#FDFCFA" text-anchor="middle" letter-spacing="1.5">NEW DROP</text>
      </svg>`
    ),
  ],

  Brutalist: [
    makeSticker(
      "brut-crosshair",
      "CROSSHAIR",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="38" fill="none" stroke="#121210" stroke-width="7"/>
        <line x1="60" y1="6" x2="60" y2="114" stroke="#121210" stroke-width="7"/>
        <line x1="6" y1="60" x2="114" y2="60" stroke="#121210" stroke-width="7"/>
        <circle cx="60" cy="60" r="10" fill="#E63B2E"/>
      </svg>`
    ),
    makeSticker(
      "brut-barcode",
      "BARCODE",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 86" width="180" height="86">
        <rect x="4" y="6" width="172" height="74" fill="#FDFCFA" stroke="#121210" stroke-width="5"/>
        <g fill="#121210" transform="translate(18, 16)">
          <rect x="0" y="0" width="6" height="44"/><rect x="12" y="0" width="3" height="44"/>
          <rect x="22" y="0" width="10" height="44"/><rect x="38" y="0" width="4" height="44"/>
          <rect x="48" y="0" width="8" height="44"/><rect x="64" y="0" width="3" height="44"/>
          <rect x="74" y="0" width="12" height="44"/><rect x="92" y="0" width="5" height="44"/>
          <rect x="104" y="0" width="7" height="44"/><rect x="118" y="0" width="4" height="44"/>
          <rect x="128" y="0" width="10" height="44"/>
        </g>
        <text x="90" y="73" font-family="monospace" font-size="11" font-weight="700" fill="#121210" text-anchor="middle" letter-spacing="3">DF-0026-84</text>
      </svg>`
    ),
    makeSticker(
      "brut-ring",
      "FRAME RING",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <rect x="12" y="12" width="96" height="96" fill="none" stroke="#121210" stroke-width="8"/>
        <circle cx="60" cy="60" r="28" fill="#1D4ED8"/>
      </svg>`
    ),
    makeSticker(
      "brut-index",
      "INDEX 01",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 72" width="160" height="72">
        <rect x="6" y="8" width="148" height="56" fill="#FDFCFA" stroke="#121210" stroke-width="6"/>
        <text x="80" y="47" font-family="monospace" font-size="28" font-weight="900" fill="#121210" text-anchor="middle">[ 01 ]</text>
      </svg>`
    ),
    makeSticker(
      "brut-coords",
      "COORDS",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 70" width="190" height="70">
        <rect x="6" y="10" width="178" height="50" fill="#121210"/>
        <text x="95" y="43" font-family="monospace" font-size="20" font-weight="700" fill="#F4C430" text-anchor="middle" letter-spacing="1.5">40.71° N</text>
      </svg>`
    ),
    makeSticker(
      "brut-vol",
      "VOL. 02",
      "Brutalist",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 170 74" width="170" height="74">
        <rect x="6" y="8" width="158" height="58" fill="#E63B2E" stroke="#121210" stroke-width="6"/>
        <text x="85" y="49" font-family="sans-serif" font-size="30" font-weight="900" fill="#121210" text-anchor="middle" letter-spacing="2">VOL. 02</text>
      </svg>`
    ),
  ],

  Editorial: [
    makeSticker(
      "ed-issue",
      "ISSUE 04",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 76" width="180" height="76">
        <rect x="8" y="10" width="164" height="56" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>
        <line x1="8" y1="22" x2="172" y2="22" stroke="#121210" stroke-width="2"/>
        <text x="90" y="53" font-family="Georgia, serif" font-style="italic" font-size="28" font-weight="700" fill="#121210" text-anchor="middle">Issue 04</text>
      </svg>`
    ),
    makeSticker(
      "ed-arrow",
      "SLEEK ARROW",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80" width="160" height="80">
        <line x1="16" y1="40" x2="136" y2="40" stroke="#121210" stroke-width="8" stroke-linecap="round"/>
        <polyline points="104,14 138,40 104,66" fill="none" stroke="#121210" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    ),
    makeSticker(
      "ed-quote",
      "QUOTES",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="140" height="100">
        <text x="70" y="88" font-family="Georgia, serif" font-size="112" font-weight="700" fill="#E63B2E" text-anchor="middle">“ ”</text>
      </svg>`
    ),
    makeSticker(
      "ed-archive",
      "ARCHIVE '26",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 68" width="190" height="68">
        <rect x="6" y="10" width="178" height="48" rx="24" fill="#F4C430" stroke="#121210" stroke-width="4"/>
        <text x="95" y="42" font-family="monospace" font-size="19" font-weight="800" fill="#121210" text-anchor="middle" letter-spacing="1.5">ARCHIVE '26</text>
      </svg>`
    ),
    makeSticker(
      "ed-globe",
      "WIRE GLOBE",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="46" fill="none" stroke="#1D4ED8" stroke-width="5"/>
        <ellipse cx="60" cy="60" rx="22" ry="46" fill="none" stroke="#1D4ED8" stroke-width="4"/>
        <line x1="14" y1="60" x2="106" y2="60" stroke="#1D4ED8" stroke-width="4"/>
        <line x1="20" y1="36" x2="100" y2="36" stroke="#1D4ED8" stroke-width="3"/>
        <line x1="20" y1="84" x2="100" y2="84" stroke="#1D4ED8" stroke-width="3"/>
      </svg>`
    ),
    makeSticker(
      "ed-limited",
      "LIMITED",
      "Editorial",
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
        <circle cx="60" cy="60" r="48" fill="#121210"/>
        <circle cx="60" cy="60" r="40" fill="none" stroke="#F4C430" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="60" y="55" font-family="monospace" font-size="15" font-weight="800" fill="#F4C430" text-anchor="middle" letter-spacing="1.5">LIMITED</text>
        <text x="60" y="76" font-family="monospace" font-size="12" fill="#FDFCFA" text-anchor="middle">EDITION</text>
      </svg>`
    ),
  ],
};
