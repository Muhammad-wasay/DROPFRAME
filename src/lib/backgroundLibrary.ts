export type BackgroundCategory =
  | "Color Themes"
  | "Paper & Solids"
  | "Gradients & Aura"
  | "Grids & Patterns"
  | "Bubble & Organic"
  | "Dark & Neon";

export interface PosterBackgroundItem {
  id: string;
  label: string;
  category: BackgroundCategory;
  kind: "solid" | "gradient" | "svg-pattern";
  cssPreview: string;
  solidHex?: string;
  gradientStops?: Array<{ offset: number; color: string }>;
  gradientAngle?: number;
  svgDataUrl?: string;
}

export const BACKGROUND_CATEGORIES: BackgroundCategory[] = [
  "Color Themes",
  "Paper & Solids",
  "Gradients & Aura",
  "Grids & Patterns",
  "Bubble & Organic",
  "Dark & Neon",
];

function svgBgUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function solid(id: string, label: string, hex: string, category: BackgroundCategory = "Paper & Solids"): PosterBackgroundItem {
  return {
    id,
    label,
    category,
    kind: "solid",
    cssPreview: hex,
    solidHex: hex,
  };
}

function grad(
  id: string,
  label: string,
  c1: string,
  c2: string,
  angle: number,
  category: BackgroundCategory = "Gradients & Aura",
  c3?: string
): PosterBackgroundItem {
  const stops = c3
    ? [
        { offset: 0, color: c1 },
        { offset: 0.52, color: c2 },
        { offset: 1, color: c3 },
      ]
    : [
        { offset: 0, color: c1 },
        { offset: 1, color: c2 },
      ];
  const css = c3
    ? `linear-gradient(${angle}deg, ${c1}, ${c2}, ${c3})`
    : `linear-gradient(${angle}deg, ${c1}, ${c2})`;
  return {
    id,
    label,
    category,
    kind: "gradient",
    cssPreview: css,
    gradientStops: stops,
    gradientAngle: angle,
  };
}

function pattern(
  id: string,
  label: string,
  category: BackgroundCategory,
  innerSvg: string,
  baseHex: string
): PosterBackgroundItem {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750"><rect width="600" height="750" fill="${baseHex}"/>${innerSvg}</svg>`;
  const url = svgBgUrl(svg);
  return {
    id,
    label,
    category,
    kind: "svg-pattern",
    cssPreview: `url("${url}") center / cover no-repeat`,
    solidHex: baseHex,
    svgDataUrl: url,
  };
}

function buildPaperSolids(): PosterBackgroundItem[] {
  const entries: Array<[string, string]> = [
    ["Warm Paper", "#F7F6F2"],
    ["Pure Ivory", "#FDFCFA"],
    ["Cream Stock", "#F4F0E6"],
    ["Sandstone", "#EAE2D6"],
    ["Stone Grey", "#DFDDD5"],
    ["Putty", "#CFCBC0"],
    ["Concrete", "#B8B5AC"],
    ["Newsprint", "#E5E2D9"],
    ["Parchment", "#EFE5CE"],
    ["Alabaster", "#F1F0EC"],
    ["Butter Cream", "#FEF3C7"],
    ["Blush Paper", "#FCE7F3"],
    ["Lilac Mist", "#EDE9FE"],
    ["Sky Chalk", "#E0F2FE"],
    ["Mint Stock", "#DCFCE7"],
    ["Peach Tint", "#FFEDD5"],
    ["Canary Sun", "#F4C430"],
    ["Acid Lime", "#DDF542"],
    ["Vermilion", "#FF3300"],
    ["Editorial Red", "#E63B2E"],
    ["Cobalt Ink", "#1D4ED8"],
    ["Bubblegum", "#FF4DA6"],
    ["Riso Teal", "#0E5A5A"],
    ["Terracotta", "#EA580C"],
  ];
  return entries.map(([label, hex], i) => solid(`bg-solid-${i + 1}`, label, hex));
}

function buildGradients(): PosterBackgroundItem[] {
  const entries: Array<[string, string, string, number, string?]> = [
    ["Acid Sky", "#DDF542", "#1D4ED8", 135],
    ["Sunset Pop", "#FF3300", "#F4C430", 145],
    ["Bubble Aura", "#FF4DA6", "#C7B8FF", 125],
    ["Warm Cream", "#FDFCFA", "#E9D8C4", 180],
    ["Peach Blush", "#FFEDD5", "#FF4DA6", 135],
    ["Cobalt Mist", "#1D4ED8", "#67E8F9", 160],
    ["Emerald Fade", "#065F46", "#DDF542", 140],
    ["Lilac Dawn", "#C7B8FF", "#FDFCFA", 180],
    ["Solar Flare", "#F4C430", "#E63B2E", 120, "#FF4DA6"],
    ["Cyber Dusk", "#7C3AED", "#FF4DA6", 135, "#67E8F9"],
    ["Mint Wave", "#A7F3D0", "#3B82F6", 135],
    ["Rust Velvet", "#EA580C", "#7C2D12", 160],
    ["Soft Pearl", "#F8FAFC", "#E2E8F0", 150, "#F5D0FE"],
    ["Mango Glow", "#FBBF24", "#FB7185", 130],
    ["Electric Ice", "#38BDF8", "#818CF8", 135],
    ["Riso Duotone", "#0E5A5A", "#F05438", 135],
    ["Citrus Pop", "#DDF542", "#FB923C", 145],
    ["Lavender Pop", "#A78BFA", "#F472B6", 135],
    ["Steel Sky", "#94A3B8", "#F1F5F9", 180],
    ["Cherry Heat", "#DC2626", "#FB7185", 125],
    ["Ocean Deep", "#0F172A", "#1D4ED8", 155],
    ["Acid Mist", "#F7F6F2", "#DDF542", 165],
    ["Coral Sand", "#FDE68A", "#F97316", 135],
    ["Prism Wash", "#67E8F9", "#DDF542", 135, "#FF4DA6"],
  ];
  return entries.map(([label, c1, c2, ang, c3], i) =>
    grad(`bg-grad-${i + 1}`, label, c1, c2, ang, "Gradients & Aura", c3)
  );
}

function buildGridsPatterns(): PosterBackgroundItem[] {
  const items: PosterBackgroundItem[] = [];
  const gridConfigs: Array<[string, string, string, number]> = [
    ["Drafting Light", "#F7F6F2", "#121210", 30],
    ["Cobalt Graph", "#F4F6FC", "#1D4ED8", 28],
    ["Pink Graph", "#FFF1F7", "#FF4DA6", 32],
    ["Acid Graph", "#F4F9D2", "#121210", 30],
    ["Cream Fine", "#F4F0E6", "#52504A", 20],
    ["Teal Grid", "#ECFEFF", "#0E5A5A", 36],
  ];
  gridConfigs.forEach(([label, base, stroke, step], i) => {
    items.push(
      pattern(
        `bg-grid-${i + 1}`,
        label,
        "Grids & Patterns",
        `<defs><pattern id="g${i}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="${stroke}" stroke-opacity="0.18" stroke-width="1.2"/></pattern></defs><rect width="600" height="750" fill="url(#g${i})"/>`,
        base
      )
    );
  });

  const checkerConfigs: Array<[string, string, string, number]> = [
    ["Ink Checker", "#F7F6F2", "#121210", 50],
    ["Cobalt Check", "#FDFCFA", "#1D4ED8", 60],
    ["Pink Check", "#FF4DA6", "#1D4ED8", 50],
    ["Acid Check", "#DDF542", "#121210", 60],
  ];
  checkerConfigs.forEach(([label, a, b, s], i) => {
    items.push(
      pattern(
        `bg-chk-${i + 1}`,
        label,
        "Grids & Patterns",
        `<defs><pattern id="c${i}" width="${s * 2}" height="${s * 2}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="${b}"/><rect x="${s}" y="${s}" width="${s}" height="${s}" fill="${b}"/></pattern></defs><rect width="600" height="750" fill="url(#c${i})"/>`,
        a
      )
    );
  });

  const halftoneConfigs: Array<[string, string, string, number, number]> = [
    ["Comic Dots", "#F4C430", "#E63B2E", 18, 4.2],
    ["Pink Dots", "#FF4DA6", "#121210", 16, 2.8],
    ["Cream Dots", "#F4F0E6", "#1D4ED8", 22, 3.6],
    ["Acid Dots", "#DDF542", "#121210", 20, 3.2],
    ["Swiss Dots", "#FDFCFA", "#121210", 14, 2.4],
  ];
  halftoneConfigs.forEach(([label, base, dot, s, r], i) => {
    items.push(
      pattern(
        `bg-dot-${i + 1}`,
        label,
        "Grids & Patterns",
        `<defs><pattern id="d${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${dot}" fill-opacity="0.32"/></pattern></defs><rect width="600" height="750" fill="url(#d${i})"/>`,
        base
      )
    );
  });

  const stripeConfigs: Array<[string, string, string, number]> = [
    ["Diagonal Ink", "#F7F6F2", "#121210", 24],
    ["Sun Stripes", "#F4C430", "#FF3300", 30],
    ["Cobalt Lines", "#FDFCFA", "#1D4ED8", 20],
    ["Candy Strip", "#FF4DA6", "#FDFCFA", 28],
    ["Acid Hazard", "#DDF542", "#121210", 36],
  ];
  stripeConfigs.forEach(([label, base, stripe, s], i) => {
    items.push(
      pattern(
        `bg-str-${i + 1}`,
        label,
        "Grids & Patterns",
        `<defs><pattern id="st${i}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${s / 2}" height="${s}" fill="${stripe}" fill-opacity="0.24"/></pattern></defs><rect width="600" height="750" fill="url(#st${i})"/>`,
        base
      )
    );
  });

  // Concentric & Sunburst
  items.push(
    pattern(
      "bg-ring-1",
      "Target Rings",
      "Grids & Patterns",
      `<g fill="none" stroke="#121210" stroke-opacity="0.16" stroke-width="8"><circle cx="300" cy="375" r="90"/><circle cx="300" cy="375" r="160"/><circle cx="300" cy="375" r="230"/><circle cx="300" cy="375" r="300"/><circle cx="300" cy="375" r="370"/></g>`,
      "#F7F6F2"
    ),
    pattern(
      "bg-sunburst-1",
      "Pop Sunburst",
      "Grids & Patterns",
      `<g fill="#FF3300" fill-opacity="0.28"><polygon points="300,375 0,0 120,0"/><polygon points="300,375 240,0 360,0"/><polygon points="300,375 480,0 600,0"/><polygon points="300,375 600,150 600,300"/><polygon points="300,375 600,450 600,600"/><polygon points="300,375 480,750 360,750"/><polygon points="300,375 240,750 120,750"/><polygon points="300,375 0,600 0,450"/><polygon points="300,375 0,300 0,150"/></g>`,
      "#F4C430"
    )
  );
  return items;
}

function buildBubbleOrganic(): PosterBackgroundItem[] {
  const configs: Array<[string, string, string, string, string]> = [
    ["Acid Wave", "#F7F6F2", "#DDF542", "#F4C430", "#121210"],
    ["Pink Bubble", "#FFF1F7", "#FF4DA6", "#C7B8FF", "#121210"],
    ["Cobalt Ribbon", "#F4F6FC", "#1D4ED8", "#67E8F9", "#121210"],
    ["Solar Swirl", "#FEF3C7", "#FF7A00", "#E63B2E", "#121210"],
    ["Mint Cloud", "#ECFDF5", "#6EE7B7", "#DDF542", "#065F46"],
    ["Lilac Blob", "#F5F3FF", "#C7B8FF", "#FF4DA6", "#4C1D95"],
    ["Stone Split", "#F4F0E6", "#121210", "#FF3300", "#121210"],
    ["Peach Curve", "#FFF7ED", "#FB923C", "#F4C430", "#7C2D12"],
    ["Teal Overprint", "#F7F6F2", "#0E5A5A", "#F05438", "#121210"],
    ["Butter Pop", "#FEF9C3", "#FF4DA6", "#1D4ED8", "#121210"],
  ];
  const items: PosterBackgroundItem[] = [];
  configs.forEach(([label, base, c1, c2, stroke], i) => {
    items.push(
      pattern(
        `bg-bub-a-${i + 1}`,
        label,
        "Bubble & Organic",
        `<path d="M-20,160 C140,80 260,240 420,180 C520,140 580,210 620,170 L620,380 C480,450 320,300 180,360 C80,400 20,330 -20,360 Z" fill="${c1}" fill-opacity="0.72"/>
         <circle cx="110" cy="580" r="95" fill="${c2}" fill-opacity="0.6" stroke="${stroke}" stroke-width="3"/>
         <circle cx="490" cy="110" r="70" fill="${c2}" fill-opacity="0.5"/>
         <circle cx="510" cy="640" r="120" fill="${c1}" fill-opacity="0.45"/>`,
        base
      )
    );
    items.push(
      pattern(
        `bg-bub-b-${i + 1}`,
        `${label} II`,
        "Bubble & Organic",
        `<circle cx="480" cy="180" r="180" fill="${c1}" fill-opacity="0.55"/>
         <circle cx="130" cy="610" r="210" fill="${c2}" fill-opacity="0.55"/>
         <path d="M0,430 Q150,350 300,430 T600,430 L600,520 Q450,600 300,520 T0,520 Z" fill="${stroke}" fill-opacity="0.1"/>
         <circle cx="160" cy="150" r="34" fill="${c2}" stroke="${stroke}" stroke-width="3"/>
         <circle cx="450" cy="610" r="46" fill="${c1}" stroke="${stroke}" stroke-width="3"/>`,
        base
      )
    );
  });
  return items;
}

function buildDarkNeon(): PosterBackgroundItem[] {
  const solids: Array<[string, string]> = [
    ["Studio Charcoal", "#121210"],
    ["Matte Carbon", "#181816"],
    ["Obsidian", "#09090B"],
    ["Midnight Ink", "#0F172A"],
    ["Deep Plum", "#1E102E"],
    ["Cyber Navy", "#0B192C"],
    ["Dark Pine", "#062C22"],
    ["Espresso", "#1C1412"],
  ];
  const items: PosterBackgroundItem[] = solids.map(([label, hex], i) =>
    solid(`bg-dn-s-${i + 1}`, label, hex, "Dark & Neon")
  );

  const glows: Array<[string, string, string, string]> = [
    ["Acid Void", "#0E0E0D", "#DDF542", "#1D4ED8"],
    ["Neon Pink", "#120918", "#FF2E88", "#7C3AED"],
    ["Cyber Grid", "#0B0F19", "#67E8F9", "#1D4ED8"],
    ["Red Alarm", "#140A09", "#FF3300", "#F4C430"],
    ["Lime Mist", "#0B1410", "#C8FF00", "#065F46"],
    ["Violet Dust", "#120D1F", "#C7B8FF", "#FF4DA6"],
    ["Gold Noir", "#121210", "#F4C430", "#52504A"],
    ["Electric Dusk", "#0F172A", "#FF4DA6", "#67E8F9"],
    ["Toxic Grid", "#111110", "#C8FF00", "#FF2E88"],
    ["Blueprint", "#0D1B3E", "#67E8F9", "#FDFCFA"],
    ["Noir Rings", "#141412", "#F4C430", "#FF3300"],
    ["Vaporwave", "#160B29", "#FF4DA6", "#22D3EE"],
    ["Matrix Dot", "#090C0A", "#C8FF00", "#15803D"],
    ["Chrome Dark", "#111827", "#94A3B8", "#38BDF8"],
  ];

  glows.forEach(([label, base, c1, c2], i) => {
    items.push(
      pattern(
        `bg-dn-p-${i + 1}`,
        label,
        "Dark & Neon",
        `<defs><pattern id="dg${i}" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="${c1}" stroke-opacity="0.16" stroke-width="1"/></pattern></defs>
         <rect width="600" height="750" fill="url(#dg${i})"/>
         <circle cx="150" cy="200" r="190" fill="${c1}" fill-opacity="0.22"/>
         <circle cx="480" cy="590" r="220" fill="${c2}" fill-opacity="0.24"/>`,
        base
      )
    );
  });

  return items;
}

function buildColorThemes(): PosterBackgroundItem[] {
  // 12 full-spectrum color families × 4 rich themed styles = 48 unique color themes!
  const families: Array<[string, string, string, string, string]> = [
    ["Vermilion", "#FF3300", "#FFE4DB", "#121210", "#F4C430"],
    ["Amber", "#FF7A00", "#FFF1DF", "#431407", "#DDF542"],
    ["Canary", "#F4C430", "#FEF9C3", "#121210", "#E63B2E"],
    ["Acid Lime", "#DDF542", "#F4FAD4", "#121210", "#7C3AED"],
    ["Emerald", "#10B981", "#DCFCE7", "#064E3B", "#DDF542"],
    ["Riso Teal", "#0E5A5A", "#CCFBF1", "#121210", "#F05438"],
    ["Cobalt", "#1D4ED8", "#DBEAFE", "#0F172A", "#DDF542"],
    ["Violet", "#7C3AED", "#EDE9FE", "#1E1B4B", "#FF4DA6"],
    ["Bubblegum", "#FF4DA6", "#FCE7F3", "#121210", "#1D4ED8"],
    ["Coral", "#FB7185", "#FFF1F2", "#4C0519", "#F4C430"],
    ["Warm Stone", "#D6CFC0", "#F4F0E6", "#2F241C", "#E63B2E"],
    ["Noir", "#181816", "#2A2926", "#F7F6F2", "#DDF542"],
  ];

  const items: PosterBackgroundItem[] = [];
  families.forEach(([name, primary, soft, ink, accent], i) => {
    const idBase = `bg-theme-${i}`;
    // 1. Radial Aura Glow
    items.push(
      pattern(
        `${idBase}-aura`,
        `${name} Aura`,
        "Color Themes",
        `<defs><radialGradient id="ra${i}" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="${accent}" stop-opacity="0.72"/><stop offset="55%" stop-color="${primary}" stop-opacity="0.88"/><stop offset="100%" stop-color="${ink}" stop-opacity="0.2"/></radialGradient></defs><rect width="600" height="750" fill="url(#ra${i})"/>`,
        primary
      )
    );
    // 2. Riso Halftone Print
    items.push(
      pattern(
        `${idBase}-riso`,
        `${name} Riso`,
        "Color Themes",
        `<defs><pattern id="rh${i}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3.2" fill="${ink}" fill-opacity="0.16"/></pattern></defs><rect width="600" height="750" fill="url(#rh${i})"/><rect x="34" y="34" width="532" height="682" fill="none" stroke="${ink}" stroke-opacity="0.28" stroke-width="3"/>`,
        soft
      )
    );
    // 3. Organic Bubble Wave
    items.push(
      pattern(
        `${idBase}-wave`,
        `${name} Wave`,
        "Color Themes",
        `<path d="M-20,170 C100,90 220,210 340,145 C460,80 540,190 620,150 L620,440 C510,510 380,380 260,445 C140,510 60,390 -20,430 Z" fill="${primary}" fill-opacity="0.82"/><path d="M-20,560 C150,490 290,630 450,555 C540,512 590,560 620,540 L620,760 L-20,760 Z" fill="${accent}" fill-opacity="0.65"/>`,
        soft
      )
    );
    // 4. Geometric Color Block
    items.push(
      pattern(
        `${idBase}-block`,
        `${name} Block`,
        "Color Themes",
        `<rect x="0" y="0" width="360" height="420" fill="${primary}"/><rect x="240" y="330" width="360" height="420" fill="${ink}" fill-opacity="0.9"/><rect x="44" y="540" width="220" height="120" fill="${accent}"/><rect x="380" y="60" width="160" height="160" fill="${accent}" fill-opacity="0.82"/>`,
        soft
      )
    );
  });
  return items;
}

export const BACKGROUND_LIBRARY: Record<BackgroundCategory, PosterBackgroundItem[]> = {
  "Color Themes": buildColorThemes(),
  "Paper & Solids": buildPaperSolids(),
  "Gradients & Aura": buildGradients(),
  "Grids & Patterns": buildGridsPatterns(),
  "Bubble & Organic": buildBubbleOrganic(),
  "Dark & Neon": buildDarkNeon(),
};

export const ALL_BACKGROUNDS: PosterBackgroundItem[] = BACKGROUND_CATEGORIES.flatMap(
  (cat) => BACKGROUND_LIBRARY[cat]
);
