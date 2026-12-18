export type PosterStyleId =
  | "editorial-minimal"
  | "film-grain-action"
  | "die-cut-sticker"
  | "y2k-pixel-pop"
  | "swiss-manifesto"
  | "collage-slice"
  | "streetwear-anime"
  | "brutalist-glitch";

export type PosterAspect = "4:5" | "2:3" | "1:1";

export type PosterCategory = "Editorial" | "Street" | "Print" | "Digital";

export interface PosterCopyState {
  headline: string;
  subline: string;
  stamp: string;
  metaLeft: string;
  metaRight: string;
}

export interface PosterStyleConfig {
  id: PosterStyleId;
  name: string;
  category: PosterCategory;
  tagline: string;
  sampleImage: string;
  swatches: [string, string, string];
  paperHex: string;
  inkHex: string;
  aiPromptTemplate: string;
  defaultCopy: PosterCopyState;
}

export const POSTER_STYLES: PosterStyleConfig[] = [
  {
    id: "editorial-minimal",
    name: "Editorial Minimal",
    category: "Editorial",
    tagline: "Warm stone minimalism and quiet studio light",
    sampleImage: "/posters/editorial-minimal.jpg",
    swatches: ["#4A3728", "#E63B2E", "#121210"],
    paperHex: "#EAE2D6",
    inkHex: "#2F241C",
    aiPromptTemplate:
      "Minimalist warm-stone studio editorial portrait photography, quiet afternoon window shadow on textured concrete wall, fine 35mm analog film grain, generous clean headroom at top third",
    defaultCopy: {
      headline: "MY OWN LEGACY",
      subline: "Building",
      stamp: "STUDIO 01",
      metaLeft: "DISCIPLINE TODAY",
      metaRight: "ONE DAY AT A TIME",
    },
  },
  {
    id: "film-grain-action",
    name: "Film Grain Action",
    category: "Street",
    tagline: "Low-angle 35mm leap with vintage frame grain",
    sampleImage: "/posters/film-grain-action.jpg",
    swatches: ["#D93829", "#1D4ED8", "#121210"],
    paperHex: "#E8DFD1",
    inkHex: "#151513",
    aiPromptTemplate:
      "Dynamic low-angle vintage 35mm film photograph against a vivid cobalt blue sky with puffy white cumulus clouds, high-energy street movement, tactile faded print grain, clean upper sky headroom",
    defaultCopy: {
      headline: "FLY HIGH",
      subline: "BREAK THE LIMIT",
      stamp: "'26",
      metaLeft: "YOUR ONLY LIMIT IS YOU",
      metaRight: "ISSUE 04",
    },
  },
  {
    id: "die-cut-sticker",
    name: "Die-Cut Cover",
    category: "Street",
    tagline: "White die-cut sticker edge and masking-tape tags",
    sampleImage: "/posters/die-cut-sticker.jpg",
    swatches: ["#F4C430", "#E63B2E", "#1D4ED8"],
    paperHex: "#F4F0E4",
    inkHex: "#121210",
    aiPromptTemplate:
      "Bold pop-editorial fashion studio portrait against a rich solid textured paper backdrop, crisp direct flash photography, vivid saturated wardrobe, clean magazine cover framing",
    defaultCopy: {
      headline: "APEX CLUB",
      subline: "STREET EDITION",
      stamp: "119 PTS",
      metaLeft: "ARCHIVE COVER",
      metaRight: "DROP 26",
    },
  },
  {
    id: "y2k-pixel-pop",
    name: "Y2K Pixel Pop",
    category: "Digital",
    tagline: "Bubblegum studio flash with crisp pixel typography",
    sampleImage: "/posters/y2k-pixel-pop.jpg",
    swatches: ["#FFF7ED", "#F4C430", "#121210"],
    paperHex: "#EC4899",
    inkHex: "#121210",
    aiPromptTemplate:
      "Playful Y2K pop-editorial portrait against a vibrant bubblegum pink textured paper studio backdrop, crisp direct flash photography, clean upper third for bold display type",
    defaultCopy: {
      headline: "UNBOTHERED",
      subline: "SAVING ENERGY",
      stamp: "012",
      metaLeft: "ZERO APOLOGIES",
      metaRight: "HUNDRED PERCENT",
    },
  },
  {
    id: "swiss-manifesto",
    name: "Swiss Manifesto",
    category: "Print",
    tagline: "Archival ink composition with color highlight block",
    sampleImage: "/posters/swiss-manifesto.jpg",
    swatches: ["#F4C430", "#E63B2E", "#1D4ED8"],
    paperHex: "#F4F2EC",
    inkHex: "#121210",
    aiPromptTemplate:
      "Minimalist Swiss museum abstract fine-art print on warm archival off-white cotton paper, bold expressive black ink shapes, deep monochrome contrast, generous open grid margin",
    defaultCopy: {
      headline: "BUILT NOISE",
      subline: "FROM THE",
      stamp: "01 / SWISS",
      metaLeft: "STAY SHARP",
      metaRight: "LEAVE A MARK",
    },
  },
  {
    id: "collage-slice",
    name: "Collage Slice",
    category: "Editorial",
    tagline: "Split Swiss column paired with torn-paper texture",
    sampleImage: "/posters/collage-slice.jpg",
    swatches: ["#EA580C", "#D97706", "#121210"],
    paperHex: "#EFECE4",
    inkHex: "#141412",
    aiPromptTemplate:
      "Avant-garde editorial mixed-media collage on warm archival cream paper, monochrome visual study sliced with geometric torn-paper strips and sharp vermilion accent geometry, open left column",
    defaultCopy: {
      headline: "GREAT STORY",
      subline: "DIFFICULT CHAPTERS",
      stamp: "ARCHIVE 26",
      metaLeft: "VOL. 02",
      metaRight: "EDITION",
    },
  },
  {
    id: "streetwear-anime",
    name: "Streetwear Key",
    category: "Street",
    tagline: "Bold cel-shaded acid zine print and comic footer",
    sampleImage: "/posters/streetwear-anime.jpg",
    swatches: ["#F2EA1D", "#E63B2E", "#1D4ED8"],
    paperHex: "#F2EA1D",
    inkHex: "#121210",
    aiPromptTemplate:
      "Crisp bold cel-shaded streetwear anime illustration on a vivid flat acid-yellow backdrop, clean thick black ink linework, graphic halftone shadows, open top space for headline",
    defaultCopy: {
      headline: "RAREVISION",
      subline: "QUIET FORM",
      stamp: "ESTD. 2026",
      metaLeft: "PARTIAL MEMORY",
      metaRight: "AFTER NOISE",
    },
  },
  {
    id: "brutalist-glitch",
    name: "Brutalist Prism",
    category: "Digital",
    tagline: "Monochrome dark study with chromatic prism filter",
    sampleImage: "/posters/brutalist-glitch.jpg",
    swatches: ["#E63B2E", "#2563EB", "#F4C430"],
    paperHex: "#141412",
    inkHex: "#F5F3EE",
    aiPromptTemplate:
      "Dramatic high-contrast black-and-white fine-art studio study centered on matte charcoal-black textured paper, sharp horizontal motion distortion slice and vivid translucent accent filter, open top edge",
    defaultCopy: {
      headline: "DISRUPT",
      subline: "FORM OF CREATION",
      stamp: "DSRPT / 26",
      metaLeft: "VERB / STUDY",
      metaRight: "40.71 N 74.00 W",
    },
  },
];

export function getPosterStyle(id: string | null | undefined): PosterStyleConfig {
  const found = POSTER_STYLES.find((s) => s.id === id);
  return found ?? POSTER_STYLES[0]!;
}

export function getPosterDimensions(aspect: PosterAspect): {
  width: number;
  height: number;
} {
  if (aspect === "2:3") return { width: 1200, height: 1800 };
  if (aspect === "1:1") return { width: 1200, height: 1200 };
  return { width: 1200, height: 1500 };
}
