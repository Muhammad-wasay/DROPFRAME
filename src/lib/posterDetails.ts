import type { PosterCatalogItem } from "./posterCatalog";
import type { PosterStyleId } from "./posterStyles";

/** A point on the poster, as a 0..1 fraction of its width and height. */
export interface PosterAnchor {
  x: number;
  y: number;
}

export interface PosterDetail {
  /** What the "Font" callout says. */
  font: string;
  /** What the "Design" callout says. */
  design: string;
  /** What the "Something unique" callout says. */
  unique: string;
  /** Where each callout line lands on the poster. */
  anchors?: {
    font: PosterAnchor;
    design: PosterAnchor;
    unique: PosterAnchor;
  };
}

export interface ResolvedPosterDetail {
  font: string;
  design: string;
  unique: string;
  anchors: {
    font: PosterAnchor;
    design: PosterAnchor;
    unique: PosterAnchor;
  };
}

const DEFAULT_ANCHORS: ResolvedPosterDetail["anchors"] = {
  unique: { x: 0.84, y: 0.14 },
  design: { x: 0.86, y: 0.62 },
  font: { x: 0.14, y: 0.74 },
};

/** Fallback copy for posters that do not carry their own detail. */
const STYLE_DETAIL: Record<PosterStyleId, PosterDetail> = {
  "editorial-minimal": {
    font: "Anton headline with a Playfair italic whisper",
    design: "Warm-stone editorial minimal",
    unique: "Window-shadow light falling across raw concrete",
  },
  "film-grain-action": {
    font: "Anton display over Space Grotesk",
    design: "35mm film-grain action print",
    unique: "Black starburst and a globe stamp in the corner",
  },
  "die-cut-sticker": {
    font: "Space Grotesk on a masking-tape badge",
    design: "Die-cut sticker cover",
    unique: "White sticker border with tilted tape tags",
  },
  "y2k-pixel-pop": {
    font: "Silkscreen 8-bit pixel type",
    design: "Y2K pixel pop",
    unique: "Pixel smiley with an offset ink shadow",
  },
  "swiss-manifesto": {
    font: "Space Grotesk, Anton and a Playfair italic",
    design: "Swiss manifesto grid",
    unique: "Highlighter bar sitting behind the subline",
  },
  "collage-slice": {
    font: "Anton stacked into a narrow column",
    design: "Collage slice layout",
    unique: "Photo cut in beside the stacked headline",
  },
  "streetwear-anime": {
    font: "Space Grotesk with a thick ink outline",
    design: "Streetwear anime zine",
    unique: "Heavy black stroke around every headline letter",
  },
  "brutalist-glitch": {
    font: "Anton with a chromatic RGB split",
    design: "Brutalist glitch",
    unique: "Crosshair marks and a split-channel headline",
  },
};

export function getPosterDetail(
  poster: Pick<PosterCatalogItem, "styleId" | "detail">
): ResolvedPosterDetail {
  const base = poster.detail ?? STYLE_DETAIL[poster.styleId];
  return {
    font: base.font,
    design: base.design,
    unique: base.unique,
    anchors: base.anchors ?? DEFAULT_ANCHORS,
  };
}
