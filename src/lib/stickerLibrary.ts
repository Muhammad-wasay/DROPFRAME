export type StickerCategoryId =
  | "Y2K & Pixel"
  | "Retro Mascots"
  | "Street & Punk"
  | "Groovy 70s"
  | "Pop & Comic"
  | "Studio & UI"
  | "Acid Badges"
  | "Brutalist & Editorial";

export type BadgeShape = "pill" | "rect" | "starburst" | "ribbon" | "cloud" | "circle";

export interface StudioStickerItem {
  id: string;
  label: string;
  category: StickerCategoryId;
  kind: "svg" | "text-badge";
  svgMarkup: string;
  previewUrl: string;
  badgeSpec?: {
    text: string;
    bgHex: string;
    textHex: string;
    borderHex: string;
    shape: BadgeShape;
    fontFamily: string;
  };
}

export interface VectorShapeItem {
  id: string;
  label: string;
  svgMarkup: string;
  previewUrl: string;
}

export const STICKER_CATEGORY_IDS: StickerCategoryId[] = [
  "Y2K & Pixel",
  "Retro Mascots",
  "Street & Punk",
  "Groovy 70s",
  "Pop & Comic",
  "Studio & UI",
  "Acid Badges",
  "Brutalist & Editorial",
];

function svgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function wrap(body: string, vb = "0 0 120 120"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="120" height="120">${body}</svg>`;
}

function svgSticker(
  id: string,
  label: string,
  category: StickerCategoryId,
  body: string,
  vb = "0 0 120 120"
): StudioStickerItem {
  const svgMarkup = wrap(body, vb);
  return {
    id,
    label,
    category,
    kind: "svg",
    svgMarkup,
    previewUrl: svgUrl(svgMarkup),
  };
}

function burstPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
): string {
  const coords: string[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    coords.push(`${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`);
  }
  return coords.join(" ");
}

function badgeSticker(
  id: string,
  label: string,
  category: StickerCategoryId,
  text: string,
  bgHex: string,
  textHex: string,
  borderHex: string,
  shape: BadgeShape,
  fontFamily = "Anton, Impact, sans-serif"
): StudioStickerItem {
  let shapeMarkup = "";
  let vb = "0 0 180 86";
  let tx = 90;
  let ty = 46;
  let fs = text.length > 9 ? 20 : text.length > 6 ? 24 : 29;

  if (shape === "pill") {
    shapeMarkup = `<rect x="8" y="13" width="164" height="60" rx="30" fill="${bgHex}" stroke="${borderHex}" stroke-width="5"/>`;
  } else if (shape === "rect") {
    shapeMarkup = `<rect x="10" y="14" width="160" height="58" rx="8" fill="${bgHex}" stroke="${borderHex}" stroke-width="5"/>`;
  } else if (shape === "ribbon") {
    shapeMarkup = `<polygon points="10,18 170,18 158,43 170,68 10,68 22,43" fill="${bgHex}" stroke="${borderHex}" stroke-width="5" stroke-linejoin="round"/>`;
  } else if (shape === "cloud") {
    vb = "0 0 180 100";
    ty = 54;
    shapeMarkup = `<path d="M36,72 C14,72 8,50 24,38 C22,18 46,10 62,22 C76,8 104,8 118,22 C136,10 158,18 156,38 C172,50 166,72 144,72 C136,88 112,92 98,80 C84,92 60,88 52,72 Z" fill="${bgHex}" stroke="${borderHex}" stroke-width="5" stroke-linejoin="round"/>`;
  } else if (shape === "circle") {
    vb = "0 0 120 120";
    tx = 60;
    ty = 63;
    fs = text.length > 6 ? 18 : 24;
    shapeMarkup = `<circle cx="60" cy="60" r="50" fill="${bgHex}" stroke="${borderHex}" stroke-width="5"/>`;
  } else {
    vb = "0 0 160 120";
    tx = 80;
    ty = 64;
    fs = text.length > 6 ? 21 : 27;
    shapeMarkup = `<polygon points="${burstPath(80, 60, 56, 36, 10)}" fill="${bgHex}" stroke="${borderHex}" stroke-width="5" stroke-linejoin="round"/>`;
  }

  const svgMarkup = wrap(
    `${shapeMarkup}<text x="${tx}" y="${ty}" font-family="${fontFamily}" font-size="${fs}" font-weight="900" fill="${textHex}" text-anchor="middle" dominant-baseline="central">${escapeXml(text)}</text>`,
    vb
  );

  return {
    id,
    label,
    category,
    kind: "text-badge",
    svgMarkup,
    previewUrl: svgUrl(svgMarkup),
    badgeSpec: { text, bgHex, textHex, borderHex, shape, fontFamily },
  };
}

function buildY2KStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Y2K & Pixel";
  return [
    svgSticker("y2k-cursor-lime", "CURSOR LIME", c, `<polygon points="22,14 22,98 44,76 62,106 76,99 58,68 90,68" fill="#DDF542" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>`),
    svgSticker("y2k-cursor-pink", "CURSOR PINK", c, `<polygon points="22,14 22,98 44,76 62,106 76,99 58,68 90,68" fill="#FF4DA6" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>`),
    svgSticker("y2k-smile-acid", "ACID SMILEY", c, `<circle cx="60" cy="60" r="48" fill="#DDF542" stroke="#121210" stroke-width="6"/><rect x="40" y="38" width="11" height="20" rx="2" fill="#121210"/><rect x="69" y="38" width="11" height="20" rx="2" fill="#121210"/><path d="M34,72 Q60,96 86,72" fill="none" stroke="#121210" stroke-width="7" stroke-linecap="round"/>`),
    svgSticker("y2k-smile-blue", "SAD PIXEL", c, `<circle cx="60" cy="60" r="48" fill="#1D4ED8" stroke="#121210" stroke-width="6"/><rect x="40" y="40" width="10" height="16" fill="#FDFCFA"/><rect x="70" y="40" width="10" height="16" fill="#FDFCFA"/><path d="M36,84 Q60,64 84,84" fill="none" stroke="#FDFCFA" stroke-width="7" stroke-linecap="round"/>`),
    svgSticker("y2k-spark-pink", "4-PT SPARK", c, `<path d="M60,8 L72,46 L112,60 L72,74 L60,112 L48,74 L8,60 L48,46 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>`),
    svgSticker("y2k-spark-duo", "DUO SPARK", c, `<path d="M46,16 L56,48 L88,58 L56,68 L46,100 L36,68 L4,58 L36,48 Z" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><path d="M90,14 L96,30 L112,36 L96,42 L90,58 L84,42 L68,36 L84,30 Z" fill="#121210"/>`),
    svgSticker("y2k-orbit", "ORBIT STAR", c, `<ellipse cx="60" cy="62" rx="50" ry="18" fill="none" stroke="#1D4ED8" stroke-width="6" transform="rotate(-18 60 62)"/><circle cx="60" cy="60" r="26" fill="#FF4DA6" stroke="#121210" stroke-width="5"/><ellipse cx="60" cy="62" rx="50" ry="18" fill="none" stroke="#121210" stroke-width="3" stroke-dasharray="10 6" transform="rotate(-18 60 62)"/>`),
    svgSticker("y2k-pixel-heart", "8-BIT HEART", c, `<path d="M24,28 H48 V40 H72 V28 H96 V52 H84 V64 H72 V76 H60 V88 H48 V76 H36 V64 H24 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/>`),
    svgSticker("y2k-pixel-bolt", "PIXEL BOLT", c, `<polygon points="64,10 26,64 56,64 46,110 92,50 62,50" fill="#F4C430" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>`),
    svgSticker("y2k-checker-pill", "CHECKER", c, `<rect x="8" y="28" width="104" height="64" rx="14" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><rect x="14" y="34" width="24" height="26" fill="#121210"/><rect x="62" y="34" width="24" height="26" fill="#121210"/><rect x="38" y="60" width="24" height="26" fill="#1D4ED8"/><rect x="86" y="60" width="20" height="26" fill="#FF4DA6"/>`),
    svgSticker("y2k-cube-stairs", "STAIR BLOCKS", c, `<rect x="14" y="74" width="28" height="28" fill="#1D4ED8" stroke="#121210" stroke-width="4"/><rect x="42" y="46" width="28" height="28" fill="#DDF542" stroke="#121210" stroke-width="4"/><rect x="70" y="18" width="28" height="28" fill="#FF4DA6" stroke="#121210" stroke-width="4"/>`),
    svgSticker("y2k-flower", "ACID FLOWER", c, `<polygon points="${burstPath(60, 60, 50, 32, 8)}" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><circle cx="60" cy="60" r="18" fill="#DDF542" stroke="#121210" stroke-width="5"/>`),
    svgSticker("y2k-globe", "CYBER GLOBE", c, `<circle cx="60" cy="60" r="46" fill="#1D4ED8" stroke="#121210" stroke-width="6"/><ellipse cx="60" cy="60" rx="20" ry="46" fill="none" stroke="#DDF542" stroke-width="4"/><line x1="14" y1="60" x2="106" y2="60" stroke="#DDF542" stroke-width="4"/><line x1="22" y1="36" x2="98" y2="36" stroke="#DDF542" stroke-width="3"/><line x1="22" y1="84" x2="98" y2="84" stroke="#DDF542" stroke-width="3"/>`),
    svgSticker("y2k-sunburst", "STARBURST", c, `<polygon points="${burstPath(60, 60, 52, 24, 12)}" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><circle cx="60" cy="60" r="14" fill="#DDF542" stroke="#121210" stroke-width="4"/>`),
    svgSticker("y2k-diamond", "CHROME GEM", c, `<polygon points="60,12 104,48 60,108 16,48" fill="#8FA6FF" stroke="#121210" stroke-width="6" stroke-linejoin="round"/><polygon points="60,12 78,48 60,108 42,48" fill="#FDFCFA" stroke="#121210" stroke-width="3"/>`),
    svgSticker("y2k-ring-star", "RING STAR", c, `<circle cx="60" cy="60" r="46" fill="#121210"/><polygon points="${burstPath(60, 60, 38, 16, 5)}" fill="#DDF542"/>`),
    badgeSticker("y2k-b-2026", "2026 EDIT", c, "2026", "#1D4ED8", "#DDF542", "#121210", "rect", "Silkscreen, monospace"),
    badgeSticker("y2k-b-live", "LIVE EDIT", c, "LIVE", "#121210", "#FDFCFA", "#E63B2E", "pill", "Silkscreen, monospace"),
    badgeSticker("y2k-b-cyber", "CYBER EDIT", c, "CYBER", "#FF4DA6", "#121210", "#121210", "pill", "Silkscreen, monospace"),
    badgeSticker("y2k-b-online", "ONLINE EDIT", c, "ONLINE", "#DDF542", "#121210", "#121210", "rect", "IBM Plex Mono, monospace"),
    badgeSticker("y2k-b-y2k", "Y2K STAR", c, "Y2K", "#C7B8FF", "#121210", "#121210", "starburst", "Anton, sans-serif"),
  ];
}

function buildMascotStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Retro Mascots";
  const eyes = (cx: number, cy: number) =>
    `<ellipse cx="${cx - 9}" cy="${cy}" rx="7" ry="10" fill="#FDFCFA" stroke="#121210" stroke-width="3"/><ellipse cx="${cx + 9}" cy="${cy}" rx="7" ry="10" fill="#FDFCFA" stroke="#121210" stroke-width="3"/><circle cx="${cx - 7}" cy="${cy + 2}" r="3.2" fill="#121210"/><circle cx="${cx + 11}" cy="${cy + 2}" r="3.2" fill="#121210"/>`;

  return [
    svgSticker("mas-ruler", "RULER PAL", c, `<g transform="rotate(-8 60 60)"><rect x="38" y="16" width="44" height="78" rx="4" fill="#F4C430" stroke="#121210" stroke-width="5"/><line x1="38" y1="34" x2="52" y2="34" stroke="#121210" stroke-width="3"/><line x1="38" y1="50" x2="50" y2="50" stroke="#121210" stroke-width="3"/><line x1="38" y1="66" x2="52" y2="66" stroke="#121210" stroke-width="3"/>${eyes(62, 54)}<path d="M52,74 Q62,82 72,74" fill="none" stroke="#121210" stroke-width="3.5" stroke-linecap="round"/></g><path d="M48,96 L38,110 M72,96 L84,110" stroke="#121210" stroke-width="5" stroke-linecap="round"/>`),
    svgSticker("mas-bucket", "PAINT BUCKET", c, `<ellipse cx="60" cy="36" rx="30" ry="12" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><path d="M30,36 L36,88 Q60,104 84,88 L90,36" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><path d="M32,44 Q20,66 26,86 Q34,94 38,68 Z" fill="#FF4DA6" stroke="#121210" stroke-width="3"/>${eyes(62, 62)}<path d="M54,78 Q62,85 70,78" fill="none" stroke="#121210" stroke-width="3.5" stroke-linecap="round"/>`),
    svgSticker("mas-mega", "MEGAPHONE", c, `<polygon points="22,48 76,20 76,94 22,68" fill="#FDFCFA" stroke="#121210" stroke-width="5" stroke-linejoin="round"/><ellipse cx="76" cy="57" rx="16" ry="37" fill="#121210" stroke="#121210" stroke-width="4"/><path d="M68,72 Q84,86 92,70 Q84,62 68,72 Z" fill="#FF4DA6" stroke="#121210" stroke-width="3"/>${eyes(56, 40)}<line x1="98" y1="36" x2="112" y2="28" stroke="#121210" stroke-width="4" stroke-linecap="round"/><line x1="100" y1="56" x2="114" y2="56" stroke="#121210" stroke-width="4" stroke-linecap="round"/>`),
    svgSticker("mas-folder", "HAPPY FOLDER", c, `<path d="M18,32 H50 L58,42 H102 V92 H18 Z" fill="#F4C430" stroke="#121210" stroke-width="5" stroke-linejoin="round"/><rect x="26" y="24" width="60" height="14" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>${eyes(60, 62)}<path d="M48,76 Q60,88 72,76" fill="#FF4DA6" stroke="#121210" stroke-width="3.5"/>`),
    svgSticker("mas-hourglass", "HOURGLASS", c, `<rect x="28" y="14" width="64" height="12" rx="4" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="28" y="94" width="64" height="12" rx="4" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><path d="M36,26 C36,52 54,56 60,60 C66,56 84,52 84,26 Z" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><path d="M36,94 C36,68 54,64 60,60 C66,64 84,68 84,94 Z" fill="#F4C430" stroke="#121210" stroke-width="4"/>${eyes(44, 52)}`),
    svgSticker("mas-pen", "PEN NIB", c, `<polygon points="60,12 92,66 76,88 44,88 28,66" fill="#FDFCFA" stroke="#121210" stroke-width="5" stroke-linejoin="round"/><rect x="38" y="88" width="44" height="18" rx="3" fill="#121210"/><polygon points="60,12 72,34 48,34" fill="#6366F1"/>${eyes(60, 56)}<ellipse cx="60" cy="74" rx="8" ry="6" fill="#FF4DA6" stroke="#121210" stroke-width="3"/>`),
    svgSticker("mas-trophy", "TROPHY PAL", c, `<path d="M32,26 H88 V52 C88,72 74,80 60,80 C46,80 32,72 32,52 Z" fill="#F4C430" stroke="#121210" stroke-width="5"/><path d="M32,36 C16,36 16,60 32,60 M88,36 C104,36 104,60 88,60" fill="none" stroke="#121210" stroke-width="5"/><rect x="52" y="80" width="16" height="16" fill="#F4C430" stroke="#121210" stroke-width="4"/><rect x="36" y="96" width="48" height="12" rx="4" fill="#F4C430" stroke="#121210" stroke-width="5"/>${eyes(60, 46)}<path d="M50,62 Q60,72 70,62" fill="#FF4DA6" stroke="#121210" stroke-width="3"/>`),
    svgSticker("mas-crayon", "CRAYON BUD", c, `<g transform="rotate(-32 60 60)"><rect x="44" y="34" width="32" height="66" rx="6" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><polygon points="44,34 60,10 76,34" fill="#E63B2E" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>${eyes(60, 58)}<path d="M52,74 Q60,82 68,74" fill="none" stroke="#121210" stroke-width="3.5"/></g>`),
    svgSticker("mas-boombox", "BOOMBOX PAL", c, `<rect x="14" y="38" width="92" height="58" rx="8" fill="#FF4DA6" stroke="#121210" stroke-width="5"/><path d="M36,38 V22 H84 V38" fill="none" stroke="#121210" stroke-width="6"/><circle cx="36" cy="68" r="15" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><circle cx="84" cy="68" r="15" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>${eyes(60, 58)}<path d="M52,76 Q60,84 68,76" fill="#121210"/>`),
    svgSticker("mas-cloud", "CLOUD SUN", c, `<circle cx="76" cy="38" r="18" fill="#F4C430" stroke="#121210" stroke-width="4"/><path d="M24,84 C12,84 10,64 26,60 C28,44 48,40 58,50 C70,40 90,46 92,62 C106,64 106,84 92,84 Z" fill="#1D4ED8" stroke="#121210" stroke-width="5"/>${eyes(58, 66)}`),
    svgSticker("mas-flame", "FLAME PAL", c, `<path d="M60,10 C82,34 98,54 94,76 C90,98 76,108 60,108 C40,108 26,94 26,74 C26,56 38,44 46,32 C46,44 54,48 56,34 C58,24 56,16 60,10 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/><path d="M60,52 C74,66 78,80 72,94 C66,102 52,102 46,92 C40,80 48,66 60,52 Z" fill="#F4C430" stroke="#121210" stroke-width="3"/>${eyes(60, 82)}`),
    svgSticker("mas-eyes-wide", "GOOGLY EYES", c, `<ellipse cx="40" cy="60" rx="28" ry="38" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><ellipse cx="80" cy="60" rx="28" ry="38" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><circle cx="48" cy="64" r="11" fill="#121210"/><circle cx="88" cy="64" r="11" fill="#121210"/>`),
    svgSticker("mas-eyes-chill", "CHILL EYES", c, `<ellipse cx="40" cy="62" rx="26" ry="34" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><ellipse cx="80" cy="62" rx="26" ry="34" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><rect x="14" y="28" width="52" height="28" rx="8" fill="#121210"/><rect x="54" y="28" width="52" height="28" rx="8" fill="#121210"/><circle cx="42" cy="70" r="8" fill="#121210"/><circle cx="82" cy="70" r="8" fill="#121210"/>`),
    svgSticker("mas-orange", "CITRUS MOOD", c, `<circle cx="60" cy="64" r="40" fill="#FF7A00" stroke="#121210" stroke-width="5"/><path d="M24,64 Q60,92 96,64" fill="#F4C430" stroke="#121210" stroke-width="4"/>${eyes(60, 50)}<path d="M52,72 Q60,64 68,72" fill="none" stroke="#121210" stroke-width="4"/>`),
    svgSticker("mas-peace", "PEACE HAND", c, `<rect x="40" y="54" width="44" height="50" rx="16" fill="#F4C430" stroke="#121210" stroke-width="5"/><rect x="44" y="16" width="14" height="44" rx="7" fill="#F4C430" stroke="#121210" stroke-width="5" transform="rotate(-10 51 38)"/><rect x="64" y="16" width="14" height="44" rx="7" fill="#F4C430" stroke="#121210" stroke-width="5" transform="rotate(10 71 38)"/>`),
    svgSticker("mas-thumb", "THUMBS UP", c, `<rect x="42" y="48" width="52" height="50" rx="12" fill="#F4C430" stroke="#121210" stroke-width="5"/><rect x="34" y="16" width="18" height="40" rx="9" fill="#F4C430" stroke="#121210" stroke-width="5"/><line x1="60" y1="62" x2="92" y2="62" stroke="#121210" stroke-width="4"/><line x1="60" y1="78" x2="92" y2="78" stroke="#121210" stroke-width="4"/>`),
    svgSticker("mas-star-pal", "STAR BUDDY", c, `<polygon points="${burstPath(60, 60, 50, 25, 5)}" fill="#DDF542" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>${eyes(60, 58)}<path d="M50,74 Q60,82 70,74" fill="none" stroke="#121210" stroke-width="3.5" stroke-linecap="round"/>`),
    svgSticker("mas-tv", "RETRO TV", c, `<rect x="16" y="34" width="88" height="66" rx="12" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><rect x="26" y="44" width="56" height="46" rx="8" fill="#1D4ED8" stroke="#121210" stroke-width="4"/><line x1="46" y1="34" x2="32" y2="14" stroke="#121210" stroke-width="5"/><line x1="74" y1="34" x2="88" y2="14" stroke="#121210" stroke-width="5"/>${eyes(54, 62)}<circle cx="94" cy="56" r="5" fill="#121210"/><circle cx="94" cy="74" r="5" fill="#121210"/>`),
    svgSticker("mas-pencil", "ORBIT PENCIL", c, `<ellipse cx="60" cy="64" rx="46" ry="20" fill="none" stroke="#121210" stroke-width="5" transform="rotate(-18 60 64)"/><g transform="rotate(32 60 56)"><rect x="48" y="18" width="24" height="64" fill="#F4C430" stroke="#121210" stroke-width="5"/><polygon points="48,82 60,104 72,82" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="48" y="10" width="24" height="12" fill="#FF4DA6" stroke="#121210" stroke-width="4"/></g>`),
    svgSticker("mas-bolt-shield", "ZAP BADGE", c, `<path d="M22,22 H98 V66 C98,90 60,108 60,108 C60,108 22,90 22,66 Z" fill="#FF7A00" stroke="#121210" stroke-width="5"/><polygon points="66,28 38,68 60,68 52,96 84,54 62,54" fill="#121210"/>`),
    svgSticker("mas-vinyl", "VINYL BUD", c, `<circle cx="60" cy="60" r="46" fill="#121210"/><circle cx="60" cy="60" r="34" fill="none" stroke="#52504A" stroke-width="3"/><circle cx="60" cy="60" r="18" fill="#E63B2E" stroke="#FDFCFA" stroke-width="3"/>${eyes(60, 56)}`),
  ];
}

function buildStreetStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Street & Punk";
  return [
    svgSticker("str-cat", "3-EYE CAT", c, `<polygon points="24,44 26,16 50,36" fill="#121210"/><polygon points="96,44 94,16 70,36" fill="#121210"/><ellipse cx="60" cy="68" rx="40" ry="34" fill="#121210"/><polygon points="30,36 32,24 44,34" fill="#FF4DA6"/><polygon points="90,36 88,24 76,34" fill="#FF4DA6"/><ellipse cx="42" cy="70" rx="10" ry="7" fill="#DDF542"/><ellipse cx="78" cy="70" rx="10" ry="7" fill="#DDF542"/><ellipse cx="60" cy="52" rx="7" ry="10" fill="#DDF542"/><circle cx="42" cy="70" r="3" fill="#121210"/><circle cx="78" cy="70" r="3" fill="#121210"/><circle cx="60" cy="52" r="3" fill="#121210"/>`),
    svgSticker("str-skull-gold", "GOLD SKULL", c, `<path d="M26,56 C26,24 94,24 94,56 C94,74 84,82 80,96 H40 C36,82 26,74 26,56 Z" fill="#F4C430" stroke="#121210" stroke-width="5"/><line x1="40" y1="54" x2="54" y2="68" stroke="#121210" stroke-width="5"/><line x1="54" y1="54" x2="40" y2="68" stroke="#121210" stroke-width="5"/><line x1="66" y1="54" x2="80" y2="68" stroke="#121210" stroke-width="5"/><line x1="80" y1="54" x2="66" y2="68" stroke="#121210" stroke-width="5"/><line x1="50" y1="84" x2="50" y2="96" stroke="#121210" stroke-width="4"/><line x1="60" y1="84" x2="60" y2="96" stroke="#121210" stroke-width="4"/><line x1="70" y1="84" x2="70" y2="96" stroke="#121210" stroke-width="4"/>`),
    svgSticker("str-skull-blue", "BLUE SKULL", c, `<path d="M26,56 C26,24 94,24 94,56 C94,74 84,82 80,96 H40 C36,82 26,74 26,56 Z" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><circle cx="44" cy="58" r="9" fill="#FDFCFA"/><circle cx="76" cy="58" r="9" fill="#FDFCFA"/><polygon points="60,68 54,78 66,78" fill="#FDFCFA"/>`),
    svgSticker("str-bat", "BAT SKULL", c, `<path d="M6,44 Q24,36 38,54 L32,76 Q20,66 6,72 Z" fill="#121210"/><path d="M114,44 Q96,36 82,54 L88,76 Q100,66 114,72 Z" fill="#121210"/><circle cx="60" cy="60" r="26" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><circle cx="50" cy="58" r="5" fill="#DDF542"/><circle cx="70" cy="58" r="5" fill="#DDF542"/>`),
    svgSticker("str-match", "BURNING MATCH", c, `<rect x="55" y="56" width="10" height="54" rx="4" fill="#1D4ED8" stroke="#121210" stroke-width="3"/><path d="M60,8 C78,28 80,46 60,58 C40,46 42,28 60,8 Z" fill="#FF7A00" stroke="#121210" stroke-width="4"/><path d="M60,26 C70,36 70,46 60,52 C50,46 50,36 60,26 Z" fill="#F4C430"/>`),
    svgSticker("str-eye-heart", "EYE HEART", c, `<path d="M60,104 C20,76 16,38 36,26 C48,18 58,28 60,34 C62,28 72,18 84,26 C104,38 100,76 60,104 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5"/><path d="M32,54 Q60,30 88,54 Q60,78 32,54 Z" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><circle cx="60" cy="54" r="10" fill="#1D4ED8"/><circle cx="60" cy="54" r="4" fill="#121210"/>`),
    svgSticker("str-flame-red", "CRIMSON FIRE", c, `<path d="M60,10 C86,34 98,58 92,82 C88,100 74,108 60,108 C42,108 26,94 26,74 C26,56 38,44 44,30 C46,44 56,48 56,34 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/><path d="M60,54 C74,68 78,84 70,96 C64,104 52,102 48,92 C42,80 48,66 60,54 Z" fill="#3B0764"/>`),
    svgSticker("str-spray-can", "SPRAY CAN", c, `<rect x="34" y="38" width="52" height="68" rx="8" fill="#121210" stroke="#121210" stroke-width="4"/><rect x="38" y="54" width="44" height="32" fill="#C8FF00"/><rect x="46" y="24" width="28" height="14" rx="3" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><rect x="54" y="14" width="12" height="10" fill="#FF2E88"/><circle cx="96" cy="18" r="5" fill="#FF2E88"/><circle cx="106" cy="26" r="3" fill="#C8FF00"/>`),
    svgSticker("str-crown", "STREET CROWN", c, `<polygon points="14,88 18,28 46,56 60,16 74,56 102,28 106,88" fill="#F4C430" stroke="#121210" stroke-width="6" stroke-linejoin="round"/><rect x="14" y="78" width="92" height="14" fill="#121210"/>`),
    svgSticker("str-tagx", "SPRAY XXX", c, `<g stroke="#FF2E88" stroke-width="14" stroke-linecap="square"><line x1="16" y1="36" x2="40" y2="84"/><line x1="40" y1="36" x2="16" y2="84"/><line x1="48" y1="36" x2="72" y2="84"/><line x1="72" y1="36" x2="48" y2="84"/><line x1="80" y1="36" x2="104" y2="84"/><line x1="104" y1="36" x2="80" y2="84"/></g>`),
    svgSticker("str-drip-arrow", "DRIP ARROW", c, `<path d="M12,64 Q46,24 98,52" fill="none" stroke="#E63B2E" stroke-width="12" stroke-linecap="round"/><path d="M78,24 L106,54 L72,72" fill="none" stroke="#E63B2E" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`),
    svgSticker("str-eye-mystic", "MYSTIC EYE", c, `<path d="M10,60 Q60,16 110,60 Q60,104 10,60 Z" fill="#FDFCFA" stroke="#121210" stroke-width="6"/><circle cx="60" cy="60" r="22" fill="#121210"/><circle cx="60" cy="60" r="8" fill="#DDF542"/>`),
    svgSticker("str-shroom", "SHROOM PAIR", c, `<path d="M20,62 C20,24 80,24 80,62 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/><rect x="40" y="62" width="20" height="40" rx="6" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><circle cx="40" cy="44" r="6" fill="#FDFCFA"/><circle cx="62" cy="48" r="5" fill="#FDFCFA"/>`),
    svgSticker("str-ring", "SPRAY RING", c, `<circle cx="60" cy="60" r="44" fill="none" stroke="#C8FF00" stroke-width="12" stroke-dasharray="26 10"/><circle cx="60" cy="60" r="24" fill="none" stroke="#FF2E88" stroke-width="6"/>`),
    svgSticker("str-lips", "ACID LIPS", c, `<path d="M14,60 Q36,34 60,48 Q84,34 106,60 Q82,92 60,92 Q38,92 14,60 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5"/><path d="M22,60 Q60,68 98,60" fill="none" stroke="#121210" stroke-width="5"/>`),
    svgSticker("str-bolt-neon", "NEON BOLT", c, `<polygon points="68,8 22,64 56,64 44,112 98,48 64,48" fill="#C8FF00" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>`),
    badgeSticker("str-b-norules", "NO RULES EDIT", c, "NO RULES", "#121210", "#C8FF00", "#C8FF00", "rect", "Anton, sans-serif"),
    badgeSticker("str-b-raw", "RAW EDIT", c, "RAW", "#FF2E88", "#121210", "#121210", "starburst", "Anton, sans-serif"),
    badgeSticker("str-b-crew", "CREW EDIT", c, "CREW '26", "#F4C430", "#121210", "#121210", "ribbon", "Anton, sans-serif"),
    badgeSticker("str-b-acid", "ACID EDIT", c, "ACID", "#C8FF00", "#121210", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("str-b-street", "STREET EDIT", c, "STREET", "#E63B2E", "#FDFCFA", "#121210", "rect", "Anton, sans-serif"),
  ];
}

function buildGroovyStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Groovy 70s";
  return [
    svgSticker("grv-rainbow", "RETRO RAINBOW", c, `<path d="M16,84 A44,44 0 0,1 104,84" fill="none" stroke="#E63B2E" stroke-width="11"/><path d="M28,84 A32,32 0 0,1 92,84" fill="none" stroke="#F4C430" stroke-width="11"/><path d="M40,84 A20,20 0 0,1 80,84" fill="none" stroke="#C7B8FF" stroke-width="11"/><circle cx="20" cy="86" r="13" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><circle cx="100" cy="86" r="13" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>`),
    svgSticker("grv-arch-smile", "ARCH SMILE", c, `<path d="M16,88 A44,44 0 0,1 104,88" fill="none" stroke="#F4C430" stroke-width="26" stroke-linecap="round"/><path d="M16,88 A44,44 0 0,1 104,88" fill="none" stroke="#121210" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="54" r="5" fill="#121210"/><circle cx="74" cy="54" r="5" fill="#121210"/><path d="M46,66 Q60,76 74,66" fill="none" stroke="#121210" stroke-width="4"/>`),
    svgSticker("grv-wavy-smile", "MELT SMILEY", c, `<rect x="24" y="16" width="72" height="88" rx="36" fill="#F4C430" stroke="#121210" stroke-width="6"/><path d="M48,38 Q42,48 48,58 Q54,68 48,74" fill="none" stroke="#121210" stroke-width="5" stroke-linecap="round"/><path d="M72,38 Q66,48 72,58 Q78,68 72,74" fill="none" stroke="#121210" stroke-width="5" stroke-linecap="round"/><path d="M36,76 Q60,96 84,76" fill="none" stroke="#121210" stroke-width="5" stroke-linecap="round"/>`),
    svgSticker("grv-heart-bite", "HEART BITE", c, `<path d="M60,104 C18,74 14,34 36,22 C48,16 58,28 60,36 C62,28 72,16 84,22 C106,34 102,74 60,104 Z" fill="#E63B2E" stroke="#121210" stroke-width="6"/><circle cx="88" cy="48" r="14" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>`),
    svgSticker("grv-daisy", "RETRO DAISY", c, `<polygon points="${burstPath(60, 60, 50, 30, 8)}" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><circle cx="60" cy="60" r="20" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
    svgSticker("grv-peace-sign", "PEACE SIGN", c, `<circle cx="60" cy="60" r="46" fill="#FF7A00" stroke="#121210" stroke-width="6"/><line x1="60" y1="14" x2="60" y2="106" stroke="#121210" stroke-width="6"/><line x1="60" y1="60" x2="28" y2="92" stroke="#121210" stroke-width="6"/><line x1="60" y1="60" x2="92" y2="92" stroke="#121210" stroke-width="6"/>`),
    svgSticker("grv-heart-smile", "HEART FACE", c, `<path d="M60,102 C20,76 16,38 36,26 C48,18 58,28 60,34 C62,28 72,18 84,26 C104,38 100,76 60,102 Z" fill="#FF7A00" stroke="#121210" stroke-width="5"/><path d="M40,56 Q60,82 80,56" fill="none" stroke="#DDF542" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="44" r="5" fill="#DDF542"/><circle cx="76" cy="44" r="5" fill="#DDF542"/>`),
    svgSticker("grv-spark-70s", "70S SPARKLE", c, `<path d="M60,6 L72,46 L114,60 L72,74 L60,114 L48,74 L6,60 L48,46 Z" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
    svgSticker("grv-kiwi", "GROOVY CITRUS", c, `<circle cx="60" cy="60" r="46" fill="#DDF542" stroke="#121210" stroke-width="5"/><g stroke="#121210" stroke-width="5" stroke-linecap="round"><line x1="60" y1="24" x2="60" y2="96"/><line x1="24" y1="60" x2="96" y2="60"/><line x1="34" y1="34" x2="86" y2="86"/><line x1="86" y1="34" x2="34" y2="86"/></g><circle cx="60" cy="60" r="10" fill="#DDF542"/>`),
    svgSticker("grv-petal", "FLOWER BURST", c, `<circle cx="60" cy="60" r="46" fill="#7C3AED" stroke="#121210" stroke-width="5"/><polygon points="${burstPath(60, 60, 32, 16, 8)}" fill="#FDFCFA"/>`),
    svgSticker("grv-wave-badge", "GROOVY WAVE", c, `<path d="M12,68 Q36,36 60,68 T108,68" fill="none" stroke="#FF4DA6" stroke-width="16" stroke-linecap="round"/><path d="M12,48 Q36,16 60,48 T108,48" fill="none" stroke="#F4C430" stroke-width="14" stroke-linecap="round"/>`),
    svgSticker("grv-sun-happy", "RETRO SUN", c, `<polygon points="${burstPath(60, 60, 52, 34, 14)}" fill="#FF7A00" stroke="#121210" stroke-width="4"/><circle cx="60" cy="60" r="24" fill="#F4C430" stroke="#121210" stroke-width="4"/><circle cx="52" cy="56" r="3" fill="#121210"/><circle cx="68" cy="56" r="3" fill="#121210"/><path d="M50,66 Q60,74 70,66" fill="none" stroke="#121210" stroke-width="3"/>`),
    svgSticker("grv-triple-star", "STAR TRIO", c, `<polygon points="${burstPath(34, 60, 26, 12, 5)}" fill="#FF4DA6" stroke="#121210" stroke-width="3"/><polygon points="${burstPath(62, 34, 24, 11, 5)}" fill="#F4C430" stroke="#121210" stroke-width="3"/><polygon points="${burstPath(84, 74, 26, 12, 5)}" fill="#C7B8FF" stroke="#121210" stroke-width="3"/>`),
    svgSticker("grv-lip-kiss", "KISS MARK", c, `<path d="M16,60 Q38,32 60,50 Q82,32 104,60 Q82,88 60,86 Q38,88 16,60 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/><path d="M26,60 Q60,64 94,60" fill="none" stroke="#FDFCFA" stroke-width="6" stroke-linecap="round"/>`),
    svgSticker("grv-disco", "DISCO BALL", c, `<circle cx="60" cy="60" r="44" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><line x1="16" y1="60" x2="104" y2="60" stroke="#121210" stroke-width="3"/><line x1="22" y1="40" x2="98" y2="40" stroke="#121210" stroke-width="3"/><line x1="22" y1="80" x2="98" y2="80" stroke="#121210" stroke-width="3"/><ellipse cx="60" cy="60" rx="20" ry="44" fill="none" stroke="#121210" stroke-width="3"/>`),
    badgeSticker("grv-b-chill", "CHILL EDIT", c, "CHILL", "#FF4DA6", "#121210", "#E63B2E", "cloud", "Playfair Display, serif"),
    badgeSticker("grv-b-love", "LOVE EDIT", c, "LOVE", "#E63B2E", "#FDFCFA", "#121210", "starburst", "Playfair Display, serif"),
    badgeSticker("grv-b-vibes", "VIBES EDIT", c, "GOOD VIBES", "#F4C430", "#121210", "#121210", "ribbon", "Anton, sans-serif"),
    badgeSticker("grv-b-cool", "COOL EDIT", c, "BE COOL", "#DDF542", "#121210", "#FF4DA6", "rect", "Dela Gothic One, sans-serif"),
    badgeSticker("grv-b-groovy", "GROOVY EDIT", c, "GROOVY", "#C7B8FF", "#121210", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("grv-b-summer", "SUMMER EDIT", c, "SUMMER", "#7C3AED", "#FDFCFA", "#121210", "pill", "Space Grotesk, sans-serif"),
  ];
}

function buildPopComicStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Pop & Comic";
  return [
    badgeSticker("pop-b-boom", "BOOM! EDIT", c, "BOOM!", "#F4C430", "#E63B2E", "#121210", "starburst", "Dela Gothic One, sans-serif"),
    badgeSticker("pop-b-pow", "POW! EDIT", c, "POW!", "#FDFCFA", "#1D4ED8", "#121210", "starburst", "Dela Gothic One, sans-serif"),
    badgeSticker("pop-b-wow", "WOW! EDIT", c, "WOW!", "#FF4DA6", "#FDFCFA", "#121210", "cloud", "Dela Gothic One, sans-serif"),
    badgeSticker("pop-b-yum", "YUM! EDIT", c, "YUM!", "#FDFCFA", "#121210", "#121210", "cloud", "Anton, sans-serif"),
    badgeSticker("pop-b-pop", "POP! EDIT", c, "POP!", "#DDF542", "#121210", "#121210", "starburst", "Dela Gothic One, sans-serif"),
    badgeSticker("pop-b-snack", "SNACK! EDIT", c, "SNACK!", "#E63B2E", "#FDFCFA", "#121210", "ribbon", "Anton, sans-serif"),
    badgeSticker("pop-b-newdrop", "NEW DROP", c, "NEW DROP", "#E63B2E", "#FDFCFA", "#121210", "pill", "Anton, sans-serif"),
    badgeSticker("pop-b-100art", "100% ART", c, "100%", "#C7B8FF", "#121210", "#121210", "circle", "Dela Gothic One, sans-serif"),
    svgSticker("pop-bolt-red", "COMIC BOLT", c, `<polygon points="68,6 18,68 54,68 42,114 98,46 62,46" fill="#F4C430" stroke="#121210" stroke-width="6" stroke-linejoin="round"/>`),
    svgSticker("pop-heart-duo", "HEART DUO", c, `<path d="M40,90 C12,68 12,38 28,28 C38,22 46,32 48,36 C50,32 58,22 68,28 C84,38 84,68 56,90 L48,96 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5"/><path d="M84,82 C66,68 66,46 78,40 C86,36 92,42 94,46 C96,42 102,36 110,40 C122,46 122,68 104,82 L94,88 Z" fill="#E63B2E" stroke="#121210" stroke-width="4"/>`),
    svgSticker("pop-speech", "SPEECH BUBBLE", c, `<path d="M18,24 H102 V76 H54 L30,100 L36,76 H18 Z" fill="#FDFCFA" stroke="#121210" stroke-width="6" stroke-linejoin="round"/><circle cx="42" cy="50" r="6" fill="#121210"/><circle cx="60" cy="50" r="6" fill="#121210"/><circle cx="78" cy="50" r="6" fill="#121210"/>`),
    svgSticker("pop-exclaim", "BANG BANG!", c, `<g transform="rotate(-8 42 56)"><rect x="30" y="14" width="22" height="58" rx="11" fill="#FF7A00" stroke="#121210" stroke-width="5"/><circle cx="41" cy="92" r="11" fill="#FF7A00" stroke="#121210" stroke-width="5"/></g><g transform="rotate(10 78 56)"><rect x="66" y="14" width="22" height="58" rx="11" fill="#E63B2E" stroke="#121210" stroke-width="5"/><circle cx="77" cy="92" r="11" fill="#E63B2E" stroke="#121210" stroke-width="5"/></g>`),
    svgSticker("pop-pizza", "POP SLICE", c, `<polygon points="60,14 104,98 16,98" fill="#F4C430" stroke="#121210" stroke-width="6" stroke-linejoin="round"/><rect x="14" y="88" width="92" height="14" rx="6" fill="#FF7A00" stroke="#121210" stroke-width="4"/><circle cx="60" cy="52" r="7" fill="#E63B2E"/><circle cx="46" cy="74" r="7" fill="#E63B2E"/><circle cx="74" cy="74" r="7" fill="#E63B2E"/>`),
    svgSticker("pop-donut", "POP DONUT", c, `<circle cx="60" cy="60" r="44" fill="#FF4DA6" stroke="#121210" stroke-width="6"/><circle cx="60" cy="60" r="16" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="44" y="28" width="10" height="4" rx="2" fill="#DDF542"/><rect x="74" y="42" width="10" height="4" rx="2" fill="#1D4ED8"/><rect x="34" y="72" width="10" height="4" rx="2" fill="#F4C430"/>`),
    svgSticker("pop-coffee", "COFFEE CUP", c, `<polygon points="30,36 90,36 80,104 40,104" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="33" y="56" width="54" height="24" fill="#121210"/><rect x="24" y="24" width="72" height="14" rx="4" fill="#E63B2E" stroke="#121210" stroke-width="4"/>`),
    svgSticker("pop-can", "SOUP CAN", c, `<rect x="28" y="22" width="64" height="78" rx="8" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="28" y="22" width="64" height="40" fill="#E63B2E" stroke="#121210" stroke-width="4"/><ellipse cx="60" cy="22" rx="32" ry="9" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><circle cx="60" cy="62" r="12" fill="#F4C430" stroke="#121210" stroke-width="3"/>`),
    svgSticker("pop-burst-gold", "GOLD BURST", c, `<polygon points="${burstPath(60, 60, 52, 26, 12)}" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
    svgSticker("pop-ticket", "POP TICKET", c, `<path d="M12,32 H108 V48 A12,12 0 0,0 108,72 V88 H12 V72 A12,12 0 0,0 12,48 Z" fill="#DDF542" stroke="#121210" stroke-width="5"/><line x1="76" y1="34" x2="76" y2="86" stroke="#121210" stroke-width="4" stroke-dasharray="6 4"/>`),
    svgSticker("pop-heart-bolt", "ZAP HEART", c, `<path d="M60,104 C20,76 16,38 36,26 C48,18 58,28 60,34 C62,28 72,18 84,26 C104,38 100,76 60,104 Z" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><polygon points="64,36 46,66 60,66 54,88 76,56 62,56" fill="#DDF542"/>`),
    svgSticker("pop-halftone-dot", "HALFTONE DISC", c, `<circle cx="60" cy="60" r="46" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><circle cx="44" cy="44" r="6" fill="#DDF542"/><circle cx="68" cy="44" r="6" fill="#DDF542"/><circle cx="56" cy="60" r="8" fill="#DDF542"/><circle cx="44" cy="76" r="6" fill="#DDF542"/><circle cx="68" cy="76" r="6" fill="#DDF542"/>`),
    svgSticker("pop-crown-pink", "POP CROWN", c, `<polygon points="16,86 20,30 46,56 60,18 74,56 100,30 104,86" fill="#FF4DA6" stroke="#121210" stroke-width="5" stroke-linejoin="round"/>`),
  ];
}

function buildStudioUiStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Studio & UI";
  return [
    svgSticker("ui-window", "RETRO WINDOW", c, `<rect x="10" y="18" width="100" height="84" rx="8" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="10" y="18" width="100" height="22" rx="6" fill="#DDF542" stroke="#121210" stroke-width="4"/><circle cx="24" cy="29" r="3" fill="#121210"/><circle cx="36" cy="29" r="3" fill="#121210"/><rect x="24" y="68" width="30" height="18" rx="9" fill="#FF4DA6" stroke="#121210" stroke-width="3"/><rect x="64" y="68" width="30" height="18" rx="9" fill="#1D4ED8" stroke="#121210" stroke-width="3"/>`),
    svgSticker("ui-floppy", "FLOPPY DISK", c, `<rect x="18" y="14" width="84" height="92" rx="6" fill="#FF3300" stroke="#121210" stroke-width="5"/><rect x="34" y="14" width="52" height="32" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><rect x="28" y="60" width="64" height="36" rx="4" fill="#FDFCFA" stroke="#121210" stroke-width="4"/><rect x="64" y="20" width="12" height="20" fill="#121210"/>`),
    svgSticker("ui-cassette", "CASSETTE", c, `<rect x="10" y="28" width="100" height="64" rx="6" fill="#DDF542" stroke="#121210" stroke-width="5"/><rect x="20" y="38" width="80" height="28" fill="#FF4DA6" stroke="#121210" stroke-width="3"/><circle cx="40" cy="52" r="9" fill="#FDFCFA" stroke="#121210" stroke-width="3"/><circle cx="80" cy="52" r="9" fill="#FDFCFA" stroke="#121210" stroke-width="3"/><rect x="30" y="76" width="60" height="10" fill="#121210"/>`),
    svgSticker("ui-select-box", "SELECT BOX", c, `<rect x="22" y="28" width="76" height="64" fill="#FF4DA6" stroke="#121210" stroke-width="3" stroke-dasharray="8 4"/><rect x="16" y="22" width="12" height="12" fill="#67E8F9" stroke="#121210" stroke-width="3"/><rect x="92" y="22" width="12" height="12" fill="#67E8F9" stroke="#121210" stroke-width="3"/><rect x="16" y="86" width="12" height="12" fill="#67E8F9" stroke="#121210" stroke-width="3"/><rect x="92" y="86" width="12" height="12" fill="#67E8F9" stroke="#121210" stroke-width="3"/><circle cx="46" cy="52" r="4" fill="#121210"/><circle cx="74" cy="52" r="4" fill="#121210"/><path d="M44,68 Q60,82 76,68" fill="none" stroke="#121210" stroke-width="4" stroke-linecap="round"/>`),
    svgSticker("ui-click-frame", "CLICK CARD", c, `<rect x="14" y="26" width="92" height="72" rx="10" fill="#C7B8FF" stroke="#121210" stroke-width="5"/><polygon points="62,14 62,64 76,50 88,70 96,65 84,45 102,45" fill="#FF4DA6" stroke="#121210" stroke-width="4" stroke-linejoin="round"/>`),
    svgSticker("ui-swatches", "SWATCH BAR", c, `<rect x="10" y="34" width="100" height="52" rx="26" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><circle cx="28" cy="60" r="10" fill="#121210"/><circle cx="50" cy="60" r="10" fill="#E63B2E"/><circle cx="72" cy="60" r="10" fill="#F4C430"/><circle cx="94" cy="60" r="10" fill="#1D4ED8"/>`),
    svgSticker("ui-folder-ui", "FILE ICON", c, `<path d="M16,28 H48 L56,38 H104 V94 H16 Z" fill="#67E8F9" stroke="#121210" stroke-width="5" stroke-linejoin="round"/><line x1="30" y1="62" x2="90" y2="62" stroke="#121210" stroke-width="4"/><line x1="30" y1="76" x2="72" y2="76" stroke="#121210" stroke-width="4"/>`),
    svgSticker("ui-asterisk", "BOLD ASTERISK", c, `<g stroke="#DDF542" stroke-width="14" stroke-linecap="round"><line x1="60" y1="14" x2="60" y2="106"/><line x1="20" y1="36" x2="100" y2="84"/><line x1="100" y1="36" x2="20" y2="84"/></g>`),
    svgSticker("ui-badge-ok", "CHECK SEAL", c, `<circle cx="60" cy="60" r="46" fill="#15803D" stroke="#121210" stroke-width="6"/><polyline points="38,60 54,76 84,44" fill="none" stroke="#FDFCFA" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
    svgSticker("ui-battery", "POWER CELL", c, `<rect x="16" y="32" width="76" height="56" rx="8" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="92" y="46" width="12" height="28" rx="3" fill="#121210"/><rect x="26" y="42" width="42" height="36" rx="4" fill="#DDF542"/>`),
    svgSticker("ui-cursor-blue", "ARROW BADGE", c, `<rect x="16" y="16" width="88" height="88" rx="14" fill="#1D4ED8" stroke="#121210" stroke-width="5"/><polygon points="34,58 76,34 62,84 52,66" fill="#FDFCFA" stroke="#121210" stroke-width="4"/>`),
    svgSticker("ui-play-btn", "PLAY DISC", c, `<circle cx="60" cy="60" r="46" fill="#FF3300" stroke="#121210" stroke-width="5"/><polygon points="48,36 86,60 48,84" fill="#FDFCFA" stroke="#121210" stroke-width="4" stroke-linejoin="round"/>`),
    badgeSticker("ui-b-branding", "BRANDING", c, "BRANDING", "#065F46", "#FF4DA6", "#121210", "pill", "Space Grotesk, sans-serif"),
    badgeSticker("ui-b-final", "FINAL!", c, "FINAL!", "#67E8F9", "#121210", "#121210", "rect", "Anton, sans-serif"),
    badgeSticker("ui-b-omg", "OMG EDIT", c, "OMG!", "#FF3300", "#67E8F9", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("ui-b-content", "CONTENT", c, "CONTENT", "#FF4DA6", "#FDFCFA", "#121210", "rect", "Space Grotesk, sans-serif"),
    badgeSticker("ui-b-smm", "SMM EDIT", c, "SMM", "#DDF542", "#1D4ED8", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("ui-b-draft", "DRAFT", c, "DRAFT", "#F4C430", "#121210", "#121210", "ribbon", "IBM Plex Mono, monospace"),
    badgeSticker("ui-b-approved", "APPROVED", c, "APPROVED", "#15803D", "#FDFCFA", "#121210", "pill", "IBM Plex Mono, monospace"),
    badgeSticker("ui-b-design", "DESIGN", c, "DESIGN", "#121210", "#DDF542", "#121210", "rect", "Anton, sans-serif"),
    badgeSticker("ui-b-strategy", "STRATEGY", c, "STRATEGY", "#FF3300", "#FDFCFA", "#121210", "pill", "Space Grotesk, sans-serif"),
  ];
}

function buildAcidBadgeStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Acid Badges";
  return [
    badgeSticker("ac-chill", "CHILL TIME", c, "CHILL TIME", "#DDF542", "#FF3300", "#121210", "pill", "Anton, sans-serif"),
    badgeSticker("ac-cool", "COOL", c, "COOL", "#121210", "#FDFCFA", "#FF3300", "cloud", "Dela Gothic One, sans-serif"),
    badgeSticker("ac-makefun", "MAKE FUN", c, "MAKE FUN", "#FDFCFA", "#121210", "#121210", "rect", "Anton, sans-serif"),
    badgeSticker("ac-nofilter", "NO FILTER", c, "NO FILTER", "#7C3AED", "#FDFCFA", "#121210", "pill", "Anton, sans-serif"),
    badgeSticker("ac-goodday", "GOOD DAY", c, "GOOD DAY", "#C7B8FF", "#121210", "#121210", "ribbon", "Space Grotesk, sans-serif"),
    badgeSticker("ac-essential", "ESSENTIAL", c, "ESSENTIAL", "#1D4ED8", "#FDFCFA", "#FF4DA6", "rect", "Space Grotesk, sans-serif"),
    badgeSticker("ac-peaceout", "PEACE OUT", c, "PEACE OUT", "#DDF542", "#121210", "#121210", "pill", "Anton, sans-serif"),
    badgeSticker("ac-aura", "AURA", c, "AURA", "#FF4DA6", "#121210", "#121210", "circle", "Dela Gothic One, sans-serif"),
    badgeSticker("ac-unique", "UNIQUE", c, "UNIQUE", "#DDF542", "#FF4DA6", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("ac-super", "SUPER!", c, "SUPER!", "#FF7A00", "#121210", "#121210", "starburst", "Anton, sans-serif"),
    badgeSticker("ac-accept", "ACCEPT", c, "ACCEPT", "#E5E7EB", "#1D4ED8", "#121210", "rect", "IBM Plex Mono, monospace"),
    badgeSticker("ac-funky", "FUNKY", c, "FUNKY", "#FF3300", "#FDFCFA", "#121210", "pill", "Dela Gothic One, sans-serif"),
    badgeSticker("ac-power", "POWER", c, "POWER", "#121210", "#DDF542", "#DDF542", "starburst", "Anton, sans-serif"),
    badgeSticker("ac-limited", "LIMITED", c, "LIMITED", "#121210", "#F4C430", "#121210", "circle", "IBM Plex Mono, monospace"),
    badgeSticker("ac-verified", "VERIFIED", c, "VERIFIED", "#1D4ED8", "#DDF542", "#121210", "pill", "IBM Plex Mono, monospace"),
    badgeSticker("ac-yes", "YES YES", c, "YES!", "#7C3AED", "#DDF542", "#121210", "starburst", "Anton, sans-serif"),
    badgeSticker("ac-hello", "HELLO", c, "HELLO", "#FF7A00", "#7C3AED", "#121210", "ribbon", "Anton, sans-serif"),
    badgeSticker("ac-awesome", "AWESOME", c, "AWESOME", "#1D4ED8", "#FDFCFA", "#121210", "rect", "Anton, sans-serif"),
    badgeSticker("ac-keepcool", "KEEP COOL", c, "KEEP COOL", "#FF4DA6", "#121210", "#121210", "pill", "Anton, sans-serif"),
    badgeSticker("ac-new", "NEW!", c, "NEW!", "#1D4ED8", "#FDFCFA", "#121210", "starburst", "Dela Gothic One, sans-serif"),
    badgeSticker("ac-terrific", "TERRIFIC", c, "TERRIFIC", "#FF4DA6", "#FDFCFA", "#121210", "ribbon", "Playfair Display, serif"),
    // Iconic die-cut vinyl stickers directly matching reference sheets
    svgSticker("ref-wet-floor", "WET FLOOR", c, `<g transform="rotate(-10 60 60)"><polygon points="30,18 90,18 106,102 82,102 76,84 44,84 38,102 14,102" fill="#FF4F17" stroke="#FDFCFA" stroke-width="6" stroke-linejoin="round"/><polygon points="34,24 86,24 98,96 22,96" fill="#FF4F17" stroke="#121210" stroke-width="3"/><polygon points="60,34 80,74 40,74" fill="#B6FF2E" stroke="#121210" stroke-width="3"/><circle cx="60" cy="52" r="4.5" fill="#FF4F17"/><line x1="60" y1="57" x2="54" y2="68" stroke="#FF4F17" stroke-width="3.5" stroke-linecap="round"/><line x1="60" y1="59" x2="68" y2="66" stroke="#FF4F17" stroke-width="3.5" stroke-linecap="round"/></g>`),
    svgSticker("ref-dont-take", "DONT STRESS", c, `<path d="M24,24 C66,10 88,36 52,58 C24,74 52,106 96,94" fill="none" stroke="#FDFCFA" stroke-width="28" stroke-linecap="round"/><path d="M24,24 C66,10 88,36 52,58 C24,74 52,106 96,94" fill="none" stroke="#FF4F17" stroke-width="20" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#FDFCFA"/><circle cx="96" cy="94" r="6" fill="#FDFCFA"/>`),
    svgSticker("ref-power-cell", "POWER CELL", c, `<polygon points="${burstPath(60, 60, 56, 36, 12)}" fill="#FDFCFA"/><g transform="rotate(-38 60 60)"><rect x="26" y="38" width="66" height="44" rx="10" fill="#121210" stroke="#FDFCFA" stroke-width="4"/><rect x="92" y="50" width="9" height="20" rx="3" fill="#FDFCFA"/><text x="59" y="65" font-family="Anton, sans-serif" font-size="18" fill="#FDFCFA" text-anchor="middle" letter-spacing="1">POWER</text></g>`),
    svgSticker("ref-taxi-cap", "TAXI CHECKER", c, `<path d="M18,74 C18,34 40,22 60,22 C80,22 102,34 102,74 L108,82 H12 Z" fill="#B6FF2E" stroke="#121210" stroke-width="5" stroke-linejoin="round"/><rect x="28" y="50" width="12" height="12" fill="#121210"/><rect x="52" y="50" width="12" height="12" fill="#121210"/><rect x="76" y="50" width="12" height="12" fill="#121210"/><rect x="40" y="62" width="12" height="12" fill="#121210"/><rect x="64" y="62" width="12" height="12" fill="#121210"/>`),
    svgSticker("ref-trend-win", "SET TREND?", c, `<rect x="8" y="18" width="104" height="78" rx="8" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><rect x="8" y="18" width="104" height="22" rx="6" fill="#C6FF00" stroke="#121210" stroke-width="4"/><text x="60" y="60" font-family="Space Grotesk, sans-serif" font-size="13" font-weight="900" fill="#121210" text-anchor="middle">SET TREND?</text><rect x="16" y="74" width="40" height="20" rx="10" fill="#FF9AD5" stroke="#121210" stroke-width="3"/><rect x="64" y="74" width="40" height="20" rx="10" fill="#BAE6FD" stroke="#121210" stroke-width="3"/><text x="36" y="88" font-family="monospace" font-size="8" font-weight="700" fill="#121210" text-anchor="middle">TRUE</text><text x="84" y="88" font-family="monospace" font-size="8" font-weight="700" fill="#121210" text-anchor="middle">FALSE</text>`),
    svgSticker("ref-id-arch", "ID -> GEN", c, `<path d="M16,92 A44,44 0 0,1 104,92" fill="none" stroke="#FDFCFA" stroke-width="26" stroke-linecap="round"/><path d="M16,92 A44,44 0 0,1 104,92" fill="none" stroke="#BAE6FD" stroke-width="20" stroke-linecap="round"/><path d="M24,84 A36,36 0 0,1 96,84" fill="none" stroke="#121210" stroke-width="2.5" stroke-dasharray="4 3"/><text x="60" y="42" font-family="monospace" font-size="11" font-weight="900" fill="#121210" text-anchor="middle">ID → GEN</text>`),
    svgSticker("ref-strategy", "STRATEGY ×3", c, `<rect x="10" y="18" width="100" height="84" rx="12" fill="#FF4F17" stroke="#FDFCFA" stroke-width="5"/><rect x="18" y="26" width="14" height="52" rx="4" fill="#FF9AD5"/><circle cx="25" cy="88" r="7" fill="#FF9AD5"/><text x="70" y="46" font-family="Georgia, serif" font-style="italic" font-size="16" font-weight="700" fill="#FF9AD5" text-anchor="middle">strategy</text><text x="70" y="68" font-family="Georgia, serif" font-style="italic" font-size="16" font-weight="700" fill="#FF9AD5" text-anchor="middle">strategy</text><text x="70" y="90" font-family="Georgia, serif" font-style="italic" font-size="16" font-weight="700" fill="#FF9AD5" text-anchor="middle">strategy</text>`),
    svgSticker("ref-feelin-good", "FEELIN GOOD", c, `<path d="M60,104 C16,74 14,34 36,22 C48,16 58,28 60,36 C62,28 72,16 84,22 C106,34 104,74 60,104 Z" fill="#FF3300" stroke="#FDFCFA" stroke-width="7"/><text x="60" y="54" font-family="Dela Gothic One, sans-serif" font-size="14" fill="#FF9AD5" stroke="#121210" stroke-width="1" text-anchor="middle">FEELIN'</text><text x="60" y="74" font-family="Dela Gothic One, sans-serif" font-size="16" fill="#FF9AD5" stroke="#121210" stroke-width="1" text-anchor="middle">GOOD</text>`),
    svgSticker("ref-be-cool", "BE COOL ×4", c, `<rect x="12" y="14" width="96" height="92" rx="12" fill="#FF9AD5" stroke="#FDFCFA" stroke-width="5"/><rect x="18" y="20" width="84" height="80" rx="8" fill="#DDF542"/><text x="60" y="40" font-family="Anton, sans-serif" font-size="19" fill="#121210" text-anchor="middle">BE COOL</text><text x="60" y="58" font-family="Anton, sans-serif" font-size="19" fill="#121210" text-anchor="middle">BE COOL</text><text x="60" y="76" font-family="Anton, sans-serif" font-size="19" fill="#121210" text-anchor="middle">BE COOL</text><text x="60" y="94" font-family="Anton, sans-serif" font-size="19" fill="#121210" text-anchor="middle">BE COOL</text>`),
    badgeSticker("ref-born-unique", "BORN UNIQUE", c, "BORN UNIQUE", "#DDF542", "#FF4DA6", "#121210", "pill", "Dela Gothic One, sans-serif"),
    svgSticker("ref-aura-disc", "AURA ORBIT", c, `<circle cx="60" cy="60" r="48" fill="#FF4DA6" stroke="#FDFCFA" stroke-width="5"/><ellipse cx="60" cy="60" rx="40" ry="18" fill="none" stroke="#121210" stroke-width="3" transform="rotate(-18 60 60)"/><text x="60" y="65" font-family="Dela Gothic One, sans-serif" font-size="22" fill="#121210" text-anchor="middle">AURA</text>`),
    svgSticker("ref-all-cool", "ALL COOL", c, `<path d="M12,88 A48,48 0 0,1 108,88 Z" fill="#F4C430" stroke="#FDFCFA" stroke-width="6"/><path d="M16,84 A44,44 0 0,1 104,84 Z" fill="#F4C430" stroke="#121210" stroke-width="3.5"/><circle cx="48" cy="62" r="4" fill="#121210"/><circle cx="72" cy="62" r="4" fill="#121210"/><path d="M48,72 Q60,82 72,72" fill="none" stroke="#121210" stroke-width="3.5" stroke-linecap="round"/><text x="60" y="45" font-family="Anton, sans-serif" font-size="15" fill="#121210" text-anchor="middle" letter-spacing="1">ALL COOL</text>`),
  ];
}

function buildBrutalistStickers(): StudioStickerItem[] {
  const c: StickerCategoryId = "Brutalist & Editorial";
  return [
    svgSticker("br-crosshair", "CROSSHAIR", c, `<circle cx="60" cy="60" r="38" fill="none" stroke="#121210" stroke-width="6"/><line x1="6" y1="60" x2="114" y2="60" stroke="#121210" stroke-width="6"/><line x1="60" y1="6" x2="60" y2="114" stroke="#121210" stroke-width="6"/><circle cx="60" cy="60" r="9" fill="#FF3300"/>`),
    svgSticker("br-barcode", "BARCODE", c, `<rect x="8" y="20" width="104" height="80" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><g fill="#121210"><rect x="18" y="30" width="6" height="50"/><rect x="28" y="30" width="3" height="50"/><rect x="35" y="30" width="10" height="50"/><rect x="49" y="30" width="4" height="50"/><rect x="57" y="30" width="8" height="50"/><rect x="69" y="30" width="3" height="50"/><rect x="76" y="30" width="11" height="50"/><rect x="91" y="30" width="6" height="50"/></g>`),
    svgSticker("br-regmark", "REG MARK", c, `<circle cx="60" cy="60" r="32" fill="none" stroke="#121210" stroke-width="5"/><circle cx="60" cy="60" r="14" fill="#121210"/><line x1="12" y1="60" x2="108" y2="60" stroke="#121210" stroke-width="4"/><line x1="60" y1="12" x2="60" y2="108" stroke="#121210" stroke-width="4"/>`),
    svgSticker("br-wireglobe", "WIRE GLOBE", c, `<circle cx="60" cy="60" r="46" fill="none" stroke="#1D4ED8" stroke-width="5"/><ellipse cx="60" cy="60" rx="22" ry="46" fill="none" stroke="#1D4ED8" stroke-width="4"/><line x1="14" y1="60" x2="106" y2="60" stroke="#1D4ED8" stroke-width="4"/><line x1="20" y1="36" x2="100" y2="36" stroke="#1D4ED8" stroke-width="3"/><line x1="20" y1="84" x2="100" y2="84" stroke="#1D4ED8" stroke-width="3"/>`),
    svgSticker("br-arrow-sleek", "SLEEK ARROW", c, `<line x1="14" y1="60" x2="102" y2="60" stroke="#121210" stroke-width="10" stroke-linecap="round"/><polyline points="72,30 104,60 72,90" fill="none" stroke="#121210" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
    svgSticker("br-arrow-diag", "UP-RIGHT", c, `<line x1="22" y1="98" x2="94" y2="26" stroke="#FF3300" stroke-width="10" stroke-linecap="square"/><polyline points="46,24 96,24 96,74" fill="none" stroke="#FF3300" stroke-width="10" stroke-linecap="square"/>`),
    svgSticker("br-quotes", "QUOTES", c, `<text x="60" y="90" font-family="Georgia, serif" font-size="112" font-weight="700" fill="#E63B2E" text-anchor="middle">“ ”</text>`),
    svgSticker("br-swiss-grid", "SWISS GRID", c, `<rect x="14" y="14" width="92" height="92" fill="#FDFCFA" stroke="#121210" stroke-width="5"/><line x1="14" y1="45" x2="106" y2="45" stroke="#121210" stroke-width="4"/><line x1="14" y1="75" x2="106" y2="75" stroke="#121210" stroke-width="4"/><line x1="45" y1="14" x2="45" y2="106" stroke="#121210" stroke-width="4"/><line x1="75" y1="14" x2="75" y2="106" stroke="#121210" stroke-width="4"/><rect x="45" y="45" width="30" height="30" fill="#FF3300"/>`),
    svgSticker("br-bauhaus", "BAUHAUS MARK", c, `<rect x="16" y="16" width="44" height="88" fill="#121210"/><circle cx="78" cy="40" r="24" fill="#FF3300"/><polygon points="56,104 104,104 80,62" fill="#1D4ED8"/>`),
    svgSticker("br-lines", "SPEED LINES", c, `<rect x="14" y="20" width="92" height="12" fill="#121210"/><rect x="14" y="42" width="72" height="12" fill="#FF3300"/><rect x="14" y="64" width="92" height="12" fill="#121210"/><rect x="14" y="86" width="52" height="12" fill="#F4C430"/>`),
    svgSticker("br-ring-bold", "BOLD RING", c, `<circle cx="60" cy="60" r="42" fill="none" stroke="#121210" stroke-width="14"/>`),
    svgSticker("br-frame-box", "FRAME SQUARE", c, `<rect x="14" y="14" width="92" height="92" fill="none" stroke="#121210" stroke-width="8"/><circle cx="60" cy="60" r="26" fill="#1D4ED8"/>`),
    svgSticker("br-half-disc", "HALF DISC", c, `<path d="M16,80 A44,44 0 0,1 104,80 Z" fill="#FF3300" stroke="#121210" stroke-width="5"/><line x1="12" y1="88" x2="108" y2="88" stroke="#121210" stroke-width="6"/>`),
    svgSticker("br-asterisk", "SWISS STAR", c, `<g stroke="#1D4ED8" stroke-width="12"><line x1="60" y1="14" x2="60" y2="106"/><line x1="14" y1="60" x2="106" y2="60"/><line x1="26" y1="26" x2="94" y2="94"/><line x1="94" y1="26" x2="26" y2="94"/></g>`),
    svgSticker("br-corner-ticks", "CROP TICKS", c, `<g stroke="#121210" stroke-width="8" fill="none"><path d="M16,44 V16 H44"/><path d="M76,16 H104 V44"/><path d="M104,76 V104 H76"/><path d="M44,104 H16 V76"/></g>`),
    badgeSticker("br-b-issue", "ISSUE 04", c, "ISSUE 04", "#FDFCFA", "#121210", "#121210", "rect", "Playfair Display, serif"),
    badgeSticker("br-b-vol", "VOL. 02", c, "VOL. 02", "#FF3300", "#121210", "#121210", "rect", "Anton, sans-serif"),
    badgeSticker("br-b-archive", "ARCHIVE '26", c, "ARCHIVE '26", "#F4C430", "#121210", "#121210", "pill", "IBM Plex Mono, monospace"),
    badgeSticker("br-b-index", "INDEX 01", c, "[ 01 ]", "#FDFCFA", "#121210", "#121210", "rect", "IBM Plex Mono, monospace"),
    badgeSticker("br-b-coords", "COORDS", c, "40.71° N", "#121210", "#F4C430", "#121210", "rect", "IBM Plex Mono, monospace"),
    badgeSticker("br-b-series", "SERIES 01", c, "N°01", "#121210", "#FDFCFA", "#121210", "circle", "IBM Plex Mono, monospace"),
  ];
}

export const STICKER_LIBRARY: Record<StickerCategoryId, StudioStickerItem[]> = {
  "Y2K & Pixel": buildY2KStickers(),
  "Retro Mascots": buildMascotStickers(),
  "Street & Punk": buildStreetStickers(),
  "Groovy 70s": buildGroovyStickers(),
  "Pop & Comic": buildPopComicStickers(),
  "Studio & UI": buildStudioUiStickers(),
  "Acid Badges": buildAcidBadgeStickers(),
  "Brutalist & Editorial": buildBrutalistStickers(),
};

export const ALL_STICKERS: StudioStickerItem[] = STICKER_CATEGORY_IDS.flatMap(
  (cat) => STICKER_LIBRARY[cat]
);

function shape(id: string, label: string, body: string): VectorShapeItem {
  const svgMarkup = wrap(body);
  return { id, label, svgMarkup, previewUrl: svgUrl(svgMarkup) };
}

export const VECTOR_SHAPES: VectorShapeItem[] = [
  shape("sh-circle", "Circle", `<circle cx="60" cy="60" r="46" fill="#1D4ED8"/>`),
  shape("sh-ring", "Ring", `<circle cx="60" cy="60" r="42" fill="none" stroke="#121210" stroke-width="12"/>`),
  shape("sh-square", "Square", `<rect x="16" y="16" width="88" height="88" fill="#FF3300"/>`),
  shape("sh-rounded", "Rounded Box", `<rect x="14" y="18" width="92" height="84" rx="18" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
  shape("sh-pill", "Pill", `<rect x="10" y="34" width="100" height="52" rx="26" fill="#DDF542" stroke="#121210" stroke-width="5"/>`),
  shape("sh-triangle", "Triangle", `<polygon points="60,12 108,100 12,100" fill="#FF4DA6" stroke="#121210" stroke-width="5"/>`),
  shape("sh-diamond", "Diamond", `<polygon points="60,10 108,60 60,110 12,60" fill="#7C3AED" stroke="#121210" stroke-width="5"/>`),
  shape("sh-pentagon", "Pentagon", `<polygon points="60,12 106,46 88,102 32,102 14,46" fill="#15803D" stroke="#121210" stroke-width="5"/>`),
  shape("sh-hexagon", "Hexagon", `<polygon points="60,10 104,35 104,85 60,110 16,85 16,35" fill="#121210" stroke="#DDF542" stroke-width="5"/>`),
  shape("sh-star5", "5-Pt Star", `<polygon points="${burstPath(60, 60, 50, 22, 5)}" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
  shape("sh-burst8", "8-Pt Burst", `<polygon points="${burstPath(60, 60, 52, 30, 8)}" fill="#FF3300" stroke="#121210" stroke-width="4"/>`),
  shape("sh-seal12", "12-Pt Seal", `<polygon points="${burstPath(60, 60, 52, 36, 12)}" fill="#DDF542" stroke="#121210" stroke-width="4"/>`),
  shape("sh-sparkle4", "4-Pt Sparkle", `<path d="M60,8 L72,48 L112,60 L72,72 L60,112 L48,72 L8,60 L48,48 Z" fill="#C7B8FF" stroke="#121210" stroke-width="4"/>`),
  shape("sh-heart", "Heart", `<path d="M60,104 C18,74 14,34 36,22 C48,16 58,28 60,36 C62,28 72,16 84,22 C106,34 102,74 60,104 Z" fill="#E63B2E" stroke="#121210" stroke-width="5"/>`),
  shape("sh-bolt", "Lightning", `<polygon points="68,8 22,64 54,64 42,112 98,48 64,48" fill="#F4C430" stroke="#121210" stroke-width="5"/>`),
  shape("sh-arrow-r", "Arrow Right", `<polygon points="10,42 66,42 66,22 110,60 66,98 66,78 10,78" fill="#121210"/>`),
  shape("sh-arrow-curve", "Curved Arrow", `<path d="M16,92 Q24,26 94,38" fill="none" stroke="#1D4ED8" stroke-width="10" stroke-linecap="round"/><polyline points="74,18 100,40 70,58" fill="none" stroke="#1D4ED8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
  shape("sh-speech", "Speech", `<path d="M14,22 H106 V78 H54 L28,104 L34,78 H14 Z" fill="#FDFCFA" stroke="#121210" stroke-width="6"/>`),
  shape("sh-arch", "Arch", `<path d="M18,104 V56 A42,42 0 0,1 102,56 V104 Z" fill="#1D4ED8" stroke="#121210" stroke-width="5"/>`),
  shape("sh-ticket", "Ticket", `<path d="M10,30 H110 V48 A12,12 0 0,0 110,72 V90 H10 V72 A12,12 0 0,0 10,48 Z" fill="#FF4DA6" stroke="#121210" stroke-width="5"/>`),
  shape("sh-ribbon", "Ribbon", `<polygon points="8,32 112,32 98,60 112,88 8,88 22,60" fill="#DDF542" stroke="#121210" stroke-width="5"/>`),
  shape("sh-blob", "Organic Blob", `<path d="M60,12 C94,10 112,42 104,70 C96,102 68,112 40,102 C14,92 8,62 24,36 C34,18 44,12 60,12 Z" fill="#C7B8FF" stroke="#121210" stroke-width="5"/>`),
  shape("sh-cross", "Plus / Cross", `<path d="M44,14 H76 V44 H106 V76 H76 V106 H44 V76 H14 V44 H44 Z" fill="#121210"/>`),
  shape("sh-checker", "Frame", `<rect x="14" y="14" width="92" height="92" fill="none" stroke="#121210" stroke-width="10"/><rect x="30" y="30" width="60" height="60" fill="none" stroke="#FF3300" stroke-width="6"/>`),
];
