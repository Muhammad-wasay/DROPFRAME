import type { PosterDetail } from "./posterDetails";
import type { PosterStyleId } from "./posterStyles";

export type CatalogCategory =
  | "Editorial"
  | "Street"
  | "Risograph"
  | "Pop-Art"
  | "Brutalist"
  | "Cyber";

export type PosterTreatment =
  | "raw-svg"
  | "editorial-minimal"
  | "film-grain-action"
  | "die-cut-sticker"
  | "y2k-pixel-pop"
  | "swiss-manifesto"
  | "collage-slice"
  | "streetwear-anime"
  | "brutalist-glitch"
  | "warhol-four"
  | "street-censor"
  | "f1-cutout"
  | "liminal-circle"
  | "riso-duotone"
  | "prism-split"
  | "zine-acid"
  | "pixel-pink-alt";

export interface PosterCatalogItem {
  id: string;
  title: string;
  subtitle: string;
  stamp: string;
  category: CatalogCategory;
  image: string;
  treatment: PosterTreatment;
  concept: string;
  promptRecipe: string;
  styleId: PosterStyleId;
  isUserAdded?: boolean;
  /** Optional hand-written callout copy for the poster popup. */
  detail?: PosterDetail;
}

export const CATALOG_CATEGORIES: Array<"All" | CatalogCategory> = [
  "All",
  "Editorial",
  "Street",
  "Risograph",
  "Pop-Art",
  "Brutalist",
  "Cyber",
];

export const POSTER_CATALOG: PosterCatalogItem[] = [
  // ---------- EDITORIAL (4) ----------
  {
    id: "orig-editorial-minimal",
    title: "MY OWN LEGACY",
    subtitle: "WARM STONE STUDY",
    stamp: "STUDIO 01",
    category: "Editorial",
    image: "/posters/editorial-minimal.jpg",
    treatment: "editorial-minimal",
    concept:
      "Warm stone minimalist studio portrait bathed in afternoon window light with wide archival headroom.",
    promptRecipe:
      "Minimalist warm-stone studio editorial portrait, quiet concrete wall window shadows, fine 35mm grain, generous top headroom.",
    styleId: "editorial-minimal",
    detail: {
      font: "Clean geometric sans-serif, tracked wide",
      design: "Warm stone minimalism & quiet light",
      unique: "Generous negative space frames the portrait",
      anchors: {
        font: { x: 0.28, y: 0.16 },
        design: { x: 0.78, y: 0.56 },
        unique: { x: 0.52, y: 0.34 },
      },
    },
  },
  {
    id: "orig-editorial-focus",
    title: "FOCUS MODE",
    subtitle: "ISSUE 04 / EDITORIAL",
    stamp: "ED. 04",
    category: "Editorial",
    image: "/posters/editorial-focus-mode.svg",
    treatment: "raw-svg",
    concept:
      "High-contrast typographic focus poster with sharp editorial grid rules and disciplined vertical hierarchy.",
    promptRecipe:
      "Bold editorial minimalism poster on warm off-white cotton paper, stark black condensed headline, cobalt grid accent, clean margin rules.",
    styleId: "editorial-minimal",
    detail: {
      font: "Ultra-tight condensed display grotesque",
      design: "Disciplined Swiss editorial column layout",
      unique: "Single crisp cobalt rule locks the eye path",
      anchors: {
        font: { x: 0.24, y: 0.2 },
        design: { x: 0.82, y: 0.62 },
        unique: { x: 0.74, y: 0.18 },
      },
    },
  },
  {
    id: "orig-collage-slice",
    title: "GREAT STORY",
    subtitle: "TORN CHAPTERS",
    stamp: "VOL. 02",
    category: "Editorial",
    image: "/posters/collage-slice.jpg",
    treatment: "collage-slice",
    concept:
      "Split archival column blended with monochrome photography and crisp torn-paper orange slice geometry.",
    promptRecipe:
      "Avant-garde mixed-media editorial collage on archival cream paper, monochrome portrait sliced with orange geometric strips.",
    styleId: "collage-slice",
    detail: {
      font: "Bold grotesque headline + tiny mono index",
      design: "Torn-paper mixed-media split composition",
      unique: "Translucent amber slice cuts across the face",
      anchors: {
        font: { x: 0.2, y: 0.22 },
        design: { x: 0.8, y: 0.68 },
        unique: { x: 0.56, y: 0.44 },
      },
    },
  },
  {
    id: "orig-kinetic-motion",
    title: "KINETIC MOTION",
    subtitle: "SPEED STUDY 04",
    stamp: "24 FPS",
    category: "Editorial",
    image: "/posters/kinetic-motion-04.svg",
    treatment: "raw-svg",
    concept:
      "Expressive red motion poster driven by repeating directional typographic cadence and rhythmic linework.",
    promptRecipe:
      "High-energy vermilion red editorial sports poster, bold stacked condensed typography, sleek curved motion path, crisp ink contrast.",
    styleId: "film-grain-action",
    detail: {
      font: "Tall compressed grotesque with motion slant",
      design: "Bold vermilion ground & kinetic linework",
      unique: "Sweeping curve tracks momentum edge to edge",
      anchors: {
        font: { x: 0.3, y: 0.24 },
        design: { x: 0.78, y: 0.7 },
        unique: { x: 0.66, y: 0.48 },
      },
    },
  },

  // ---------- STREET (4) ----------
  {
    id: "orig-film-grain-action",
    title: "FLY HIGH",
    subtitle: "BREAK THE LIMIT",
    stamp: "'26",
    category: "Street",
    image: "/posters/film-grain-action.jpg",
    treatment: "film-grain-action",
    concept:
      "Low-angle 35mm analog leap against deep cobalt skies, paired with tactile vintage paper print grain.",
    promptRecipe:
      "Low-angle 35mm analog film photograph against deep cobalt sky and puffy clouds, dynamic streetwear action, tactile faded grain.",
    styleId: "film-grain-action",
    detail: {
      font: "Heavy distressed grotesque display",
      design: "35mm street action with sand paper wash",
      unique: "Sky-blue headroom built for loud headlines",
      anchors: {
        font: { x: 0.25, y: 0.16 },
        design: { x: 0.8, y: 0.6 },
        unique: { x: 0.72, y: 0.26 },
      },
    },
  },
  {
    id: "orig-die-cut-sticker",
    title: "APEX CLUB",
    subtitle: "STREET EDITION",
    stamp: "119 PTS",
    category: "Street",
    image: "/posters/die-cut-sticker.jpg",
    treatment: "die-cut-sticker",
    concept:
      "Direct-flash street cover framed inside a crisp white die-cut sticker edge with masking-tape accents.",
    promptRecipe:
      "Bold streetwear flash studio portrait on solid textured paper backdrop, saturated wardrobe, crisp zine magazine cover framing.",
    styleId: "die-cut-sticker",
    detail: {
      font: "Punchy condensed street grotesque",
      design: "Direct-flash cover with die-cut border",
      unique: "Masking-tape corner labels anchor the zine",
      anchors: {
        font: { x: 0.22, y: 0.2 },
        design: { x: 0.82, y: 0.64 },
        unique: { x: 0.68, y: 0.16 },
      },
    },
  },
  {
    id: "orig-graffiti-spray-voice",
    title: "SPRAY VOICE",
    subtitle: "STREET STENCIL",
    stamp: "RAW '26",
    category: "Street",
    image: "/posters/graffiti-spray-voice.svg",
    treatment: "raw-svg",
    concept:
      "Off-white street flyer slashed with aerosol overspray, bold black marker strikes, and gritty xerox noise.",
    promptRecipe:
      "Raw off-white street poster paper, bold neon spray-paint stencil typography, gritty xerox grain texture, urban zine energy.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Heavy stencil display & raw mono tags",
      design: "Aerosol overspray on gritty xerox stock",
      unique: "Layered stencil halo mimics wet paint mist",
      anchors: {
        font: { x: 0.28, y: 0.26 },
        design: { x: 0.78, y: 0.68 },
        unique: { x: 0.6, y: 0.42 },
      },
    },
  },
  {
    id: "orig-graffiti-neon-stencil",
    title: "RAW SIGNAL",
    subtitle: "ACID PRESS 09",
    stamp: "NO. 09",
    category: "Street",
    image: "/posters/graffiti-neon-stencil.svg",
    treatment: "raw-svg",
    concept:
      "Matte charcoal zine ground blasted with electric neon pink and acid lime spray mist, paint drips, and bold tape bars.",
    promptRecipe:
      "Dark matte charcoal graffiti poster, electric neon pink and acid lime spray stencil marks, diagonal street tape, xerox ink drips.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Chunky block grotesque + diagonal mono tape",
      design: "Neon spray mist on matte xerox charcoal",
      unique: "Paint drips bleed straight off the stencil X",
      anchors: {
        font: { x: 0.26, y: 0.8 },
        design: { x: 0.78, y: 0.48 },
        unique: { x: 0.64, y: 0.22 },
      },
    },
  },

  // ---------- RISOGRAPH (4) ----------
  {
    id: "orig-riso-river-sounds",
    title: "RIVER SOUNDS",
    subtitle: "TWO-DRUM RISO",
    stamp: "INK 02",
    category: "Risograph",
    image: "/posters/riso-river-sounds.svg",
    treatment: "riso-duotone",
    concept:
      "Two-drum risograph duotone print pairing teal and coral ink layers with intentional registration offset.",
    promptRecipe:
      "Two-color risograph gig poster on warm grain stock, teal and vermilion ink overprint, bold halftone waves, subtle misregistration.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Clean geometric grotesk with ink bleed",
      design: "Teal & coral two-drum riso overprint",
      unique: "Slight layer shift creates authentic third hue",
      anchors: {
        font: { x: 0.24, y: 0.18 },
        design: { x: 0.8, y: 0.66 },
        unique: { x: 0.5, y: 0.46 },
      },
    },
  },
  {
    id: "orig-graph-paper-signal",
    title: "PAPER SIGNAL",
    subtitle: "DRAFTING PRINT",
    stamp: "GRID 08",
    category: "Risograph",
    image: "/posters/graph-paper-signal.svg",
    treatment: "raw-svg",
    concept:
      "Technical drafting grid poster overlaid with rhythmic ink signal waves and precision studio annotations.",
    promptRecipe:
      "Minimalist drafting graph-paper poster, fine cobalt gridlines, sharp vermilion ink signal mark, crisp monospace technical metadata.",
    styleId: "swiss-manifesto",
    detail: {
      font: "IBM Plex Mono technical captions",
      design: "Drafting grid with signal wave overlay",
      unique: "Printed registration ticks frame every corner",
      anchors: {
        font: { x: 0.22, y: 0.24 },
        design: { x: 0.8, y: 0.6 },
        unique: { x: 0.72, y: 0.36 },
      },
    },
  },
  {
    id: "orig-swiss-red-vinyl",
    title: "RED VINYL",
    subtitle: "HI-FI ARCHIVE",
    stamp: "33 RPM",
    category: "Risograph",
    image: "/posters/swiss-red-vinyl.svg",
    treatment: "raw-svg",
    concept:
      "Iconic circular vinyl disc study printed in deep ink and punchy vermilion on warm textured cotton paper.",
    promptRecipe:
      "Mid-century Swiss record sleeve poster, bold vermilion circle on off-white cotton paper, stark black concentric grooves, clean serif caption.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Clean Swiss sans paired with mono RPM tag",
      design: "Concentric vermilion vinyl geometry",
      unique: "Pure single-disc focus commands the whole sheet",
      anchors: {
        font: { x: 0.26, y: 0.16 },
        design: { x: 0.78, y: 0.56 },
        unique: { x: 0.52, y: 0.42 },
      },
    },
  },
  {
    id: "orig-swiss-manifesto",
    title: "BUILT NOISE",
    subtitle: "ARCHIVE PRINT",
    stamp: "01 / SWISS",
    category: "Risograph",
    image: "/posters/swiss-manifesto.jpg",
    treatment: "swiss-manifesto",
    concept:
      "Warm archival cotton stock carrying bold black ink abstraction and a single razor-sharp yellow highlight block.",
    promptRecipe:
      "Minimalist Swiss museum abstract fine-art print on archival off-white cotton paper, expressive black ink shapes, yellow accent bar.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Bold architectural sans-serif headlines",
      design: "Archival ink abstraction & open grid margin",
      unique: "Color highlight block interrupts pure monochrome",
      anchors: {
        font: { x: 0.2, y: 0.2 },
        design: { x: 0.82, y: 0.62 },
        unique: { x: 0.48, y: 0.52 },
      },
    },
  },

  // ---------- POP-ART (4) ----------
  {
    id: "orig-streetwear-anime",
    title: "RAREVISION",
    subtitle: "QUIET FORM",
    stamp: "ESTD. 2026",
    category: "Pop-Art",
    image: "/posters/streetwear-anime.jpg",
    treatment: "streetwear-anime",
    concept:
      "Bold cel-shaded streetwear anime artwork dropped on electric canary yellow stock with thick ink outlines.",
    promptRecipe:
      "Crisp cel-shaded streetwear anime illustration on vivid flat canary yellow backdrop, thick black ink linework, graphic halftone shadows.",
    styleId: "streetwear-anime",
    detail: {
      font: "Heavy comic-inspired display grotesque",
      design: "Cel-shaded yellow zine with thick ink lines",
      unique: "High-saturation flat ground makes lines pop",
      anchors: {
        font: { x: 0.28, y: 0.16 },
        design: { x: 0.8, y: 0.64 },
        unique: { x: 0.6, y: 0.36 },
      },
    },
  },
  {
    id: "orig-pop-cutout-wave",
    title: "CUTOUT WAVE",
    subtitle: "POP EDITION",
    stamp: "WAVE 03",
    category: "Pop-Art",
    image: "/posters/pop-cutout-wave.svg",
    treatment: "raw-svg",
    concept:
      "Playful paper-cut wave composition layering primary cobalt, sun yellow, and vermilion sticker accents.",
    promptRecipe:
      "Vibrant pop-art paper cutout poster, undulating bold color waves in cobalt blue, canary yellow, and vermilion red, tactile sticker edge.",
    styleId: "die-cut-sticker",
    detail: {
      font: "Rounded bubbly display title",
      design: "Layered primary-color paper-cut waves",
      unique: "Die-cut wave silhouette creates playful depth",
      anchors: {
        font: { x: 0.24, y: 0.2 },
        design: { x: 0.78, y: 0.68 },
        unique: { x: 0.52, y: 0.5 },
      },
    },
  },
  {
    id: "orig-pop-comic-boom",
    title: "POW! ISSUE 09",
    subtitle: "HALFTONE POP",
    stamp: "NO. 09",
    category: "Pop-Art",
    image: "/posters/pop-comic-boom.svg",
    treatment: "raw-svg",
    concept:
      "Canary yellow halftone panel exploding with a crimson speed-line circle, thick comic outlines, and offset POW! type.",
    promptRecipe:
      "Bold retro pop-art comic poster, canary yellow halftone dots, vermilion radial burst, crisp white starburst, thick black ink outlines.",
    styleId: "streetwear-anime",
    detail: {
      font: "Ultra-heavy tilted Dela Gothic One",
      design: "Halftone comic burst & thick ink panel",
      unique: "Hard offset ink shadow doubles the POW! punch",
      anchors: {
        font: { x: 0.36, y: 0.44 },
        design: { x: 0.82, y: 0.7 },
        unique: { x: 0.74, y: 0.22 },
      },
    },
  },
  {
    id: "orig-y2k-bubblegum-pop",
    title: "HYPER POP!",
    subtitle: "8-BIT EDITION",
    stamp: "VOL. 02",
    category: "Pop-Art",
    image: "/posters/y2k-bubblegum-pop.svg",
    treatment: "raw-svg",
    concept:
      "Bubblegum pink halftone ground colliding with a cobalt checkerboard strip, pixel blocks, and a smiling acid starburst.",
    promptRecipe:
      "Playful bubblegum pink Y2K pop poster, cobalt blue checkerboard stripe, pixel staircase accents, acid lime smiling starburst sticker.",
    styleId: "y2k-pixel-pop",
    detail: {
      font: "Heavy offset Dela Gothic One + mono pills",
      design: "Pink halftone + cobalt checkerboard clash",
      unique: "Pixel staircase blocks climb around the smiley",
      anchors: {
        font: { x: 0.3, y: 0.2 },
        design: { x: 0.82, y: 0.78 },
        unique: { x: 0.5, y: 0.48 },
      },
    },
  },

  // ---------- BRUTALIST (4) ----------
  {
    id: "orig-swiss-built-noise",
    title: "SWISS NOISE",
    subtitle: "STUDY 07",
    stamp: "2027",
    category: "Brutalist",
    image: "/posters/swiss-built-noise.svg",
    treatment: "raw-svg",
    concept:
      "Monolithic brutalist poster locking stark black structural blocks against disciplined architectural typography.",
    promptRecipe:
      "Swiss-brutalist graphic poster, stark black geometric blocks on warm off-white stock, oversized condensed headline, tiny mono specs.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Ultra-heavy condensed grotesque",
      design: "Brutalist Swiss structural block grid",
      unique: "Heavy geometric mass balances tiny mono notes",
      anchors: {
        font: { x: 0.24, y: 0.22 },
        design: { x: 0.8, y: 0.66 },
        unique: { x: 0.52, y: 0.42 },
      },
    },
  },
  {
    id: "orig-bauhaus-module",
    title: "MODULE 035",
    subtitle: "BAUHAUS STUDY",
    stamp: "B-035",
    category: "Brutalist",
    image: "/posters/bauhaus-module-035.svg",
    treatment: "raw-svg",
    concept:
      "Primary-color geometric modular composition honoring Bauhaus proportion, balance, and clean grid discipline.",
    promptRecipe:
      "Modernist Bauhaus poster on cream archival stock, bold primary circles, squares, and triangles in vermilion, cobalt, and sun yellow.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Geometric sans-serif locked to module grid",
      design: "Classic Bauhaus primary-shape balance",
      unique: "Strict mathematical module repeats across frame",
      anchors: {
        font: { x: 0.22, y: 0.16 },
        design: { x: 0.8, y: 0.62 },
        unique: { x: 0.58, y: 0.36 },
      },
    },
  },
  {
    id: "orig-brutalist-glitch",
    title: "DISRUPT",
    subtitle: "FORM OF CREATION",
    stamp: "DSRPT / 26",
    category: "Brutalist",
    image: "/posters/brutalist-glitch.jpg",
    treatment: "brutalist-glitch",
    concept:
      "High-contrast monochrome sculpture sheared with digital glitch distortion and a translucent vermilion filter block.",
    promptRecipe:
      "Dramatic black-and-white fine-art bust on matte charcoal background, horizontal glitch slice, vivid translucent vermilion accent rectangle.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Narrow tall sans paired with corner mono specs",
      design: "Charcoal monochrome with chromatic prism bar",
      unique: "Glitch wave slice breaks classical symmetry",
      anchors: {
        font: { x: 0.28, y: 0.18 },
        design: { x: 0.8, y: 0.64 },
        unique: { x: 0.58, y: 0.44 },
      },
    },
  },
  {
    id: "orig-y2k-chrome-liquid",
    title: "LIQUID 2026",
    subtitle: "CHROME SURFACE",
    stamp: "NEO-04",
    category: "Brutalist",
    image: "/posters/y2k-chrome-liquid.svg",
    treatment: "raw-svg",
    concept:
      "Specular 3D-inspired liquid chrome sculpture floating over cobalt orbit rings and a bold acid-lime footer slab.",
    promptRecipe:
      "Iridescent liquid chrome 3D organic sculpture over cobalt graph-paper grid, acid lime lower slab, crisp Y2K sparkles and barcode footer.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Tall Anton display paired with mono barcode",
      design: "Grid minimalism + liquid chrome gradient",
      unique: "Acid-lime wave slab cuts beneath orbiting rings",
      anchors: {
        font: { x: 0.22, y: 0.82 },
        design: { x: 0.8, y: 0.32 },
        unique: { x: 0.5, y: 0.42 },
      },
    },
  },

  // ---------- CYBER (4) ----------
  {
    id: "orig-cyber-grid-2026",
    title: "CYBER GRID",
    subtitle: "SIGNAL MATRIX",
    stamp: "2026",
    category: "Cyber",
    image: "/posters/cyber-grid-2026.svg",
    treatment: "raw-svg",
    concept:
      "Dark brutalist perspective grid accented by electric neon highlights and disciplined technical indexing.",
    promptRecipe:
      "Futuristic dark cyber poster, glowing neon perspective grid, sharp monospace coordinates, acid lime and cyan vector accents.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Technical mono + wide-tracked cyber display",
      design: "Dark perspective grid with neon telemetry",
      unique: "Crisp coordinate framing evokes live console",
      anchors: {
        font: { x: 0.26, y: 0.18 },
        design: { x: 0.82, y: 0.64 },
        unique: { x: 0.52, y: 0.48 },
      },
    },
  },
  {
    id: "orig-cyber-wireframe-2026",
    title: "WIREFRAME '26",
    subtitle: "GLOBAL EDITION",
    stamp: "NODE 01",
    category: "Cyber",
    image: "/posters/cyber-wireframe-2026.svg",
    treatment: "raw-svg",
    concept:
      "Vector wireframe globe floating in matte black space with acid-lime pill callouts and crisp digital coordinates.",
    promptRecipe:
      "Futuristic 3D wireframe globe glowing on matte black brutalist poster backdrop, violet dust glow, acid lime sticker pill.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Ultra-condensed white display + mono tags",
      design: "Matte black ground + glowing vector wireframe",
      unique: "Orbiting meridian lines anchor central globe",
      anchors: {
        font: { x: 0.24, y: 0.16 },
        design: { x: 0.78, y: 0.6 },
        unique: { x: 0.52, y: 0.44 },
      },
    },
  },
  {
    id: "orig-pixel-acid-matrix",
    title: "ACID MATRIX",
    subtitle: "8-BIT POSTER",
    stamp: "PX // 26",
    category: "Cyber",
    image: "/posters/pixel-acid-matrix.svg",
    treatment: "raw-svg",
    concept:
      "High-voltage acid lime and hot magenta pixel blocks stacked across a crisp retro-futuristic digital canvas.",
    promptRecipe:
      "Vibrant acid lime and hot magenta pixel-art geometric poster, retro-futuristic 8-bit zine blocks, crisp black grid dividers.",
    styleId: "y2k-pixel-pop",
    detail: {
      font: "Silkscreen 8-bit pixel typography",
      design: "Acid-lime & magenta modular pixel blocks",
      unique: "Stepped pixel cluster breaks clean grid lines",
      anchors: {
        font: { x: 0.24, y: 0.2 },
        design: { x: 0.8, y: 0.66 },
        unique: { x: 0.56, y: 0.4 },
      },
    },
  },
  {
    id: "orig-y2k-pixel-pop",
    title: "UNBOTHERED",
    subtitle: "DIGITAL POP",
    stamp: "012",
    category: "Cyber",
    image: "/posters/y2k-pixel-pop.jpg",
    treatment: "y2k-pixel-pop",
    concept:
      "Playful direct-flash Y2K portrait bathed in bubblegum pink studio light, ready for crisp pixel stickers and bold type.",
    promptRecipe:
      "Playful Y2K pop-editorial portrait against vibrant bubblegum pink studio backdrop, crisp direct flash, generous upper third headroom.",
    styleId: "y2k-pixel-pop",
    detail: {
      font: "Pixelated display paired with clean neo-grotesk",
      design: "Bubblegum flash studio & cyber sticker vibe",
      unique: "High-key pink wash maximizes black type punch",
      anchors: {
        font: { x: 0.24, y: 0.16 },
        design: { x: 0.78, y: 0.62 },
        unique: { x: 0.66, y: 0.3 },
      },
    },
  },

  // ---------- 6 NEW ORIGINAL POSTERS (1 PER CATEGORY) ----------
  {
    id: "orig-soul-circle-invert",
    title: "SHAPE OF FORM",
    subtitle: "INVERTED DISC",
    stamp: "BM / 461",
    category: "Editorial",
    image: "/posters/soul-circle-invert.svg",
    treatment: "raw-svg",
    concept:
      "Matte charcoal editorial sheet split by a giant warm-cream disc that cleanly flips typography polarity inside its boundary.",
    promptRecipe:
      "Minimalist matte charcoal editorial poster, giant warm cream circle, oversized heavy stacked typography inverting cleanly across circle edge.",
    styleId: "editorial-minimal",
    detail: {
      font: "Ultra-heavy Dela Gothic One display",
      design: "Dual-polarity cream disc inversion",
      unique: "Letters invert color mathematically across the arc",
      anchors: {
        font: { x: 0.26, y: 0.2 },
        design: { x: 0.8, y: 0.56 },
        unique: { x: 0.5, y: 0.34 },
      },
    },
  },
  {
    id: "orig-cobalt-drip-zine",
    title: "GO BIG DRIP",
    subtitle: "CREATIVE ZINE",
    stamp: "DRIP '26",
    category: "Street",
    image: "/posters/cobalt-drip-zine.svg",
    treatment: "raw-svg",
    concept:
      "Layered street flyer stacking giant royal-violet block type underneath wet black dripping brush lettering and a mystic eye seal.",
    promptRecipe:
      "Off-white folded street poster, massive royal violet stacked block letters overlaid with dripping black graffiti lettering, bottom eye icon.",
    styleId: "die-cut-sticker",
    detail: {
      font: "Dela Gothic One block + Rubik Bubbles drip",
      design: "Royal-violet base under wet ink brush layer",
      unique: "Glossy paint drips bleed past the lower baseline",
      anchors: {
        font: { x: 0.3, y: 0.3 },
        design: { x: 0.8, y: 0.62 },
        unique: { x: 0.52, y: 0.72 },
      },
    },
  },
  {
    id: "orig-liquid-action-blob",
    title: "SPRING ACTION",
    subtitle: "LIQUID BLOB",
    stamp: "VOL. 01",
    category: "Risograph",
    image: "/posters/liquid-action-blob.svg",
    treatment: "raw-svg",
    concept:
      "Warm cream risograph poster carving tall deep-navy condensed lettering cleanly inside flowing vermilion liquid islands.",
    promptRecipe:
      "Warm cream risograph poster, bold vermilion organic liquid blobs masking oversized deep navy condensed typography, crisp studio spacing.",
    styleId: "swiss-manifesto",
    detail: {
      font: "Tall condensed Anton clipped by fluid masks",
      design: "Vermilion liquid islands on warm cotton stock",
      unique: "Ghost letterforms stitch every blob island together",
      anchors: {
        font: { x: 0.3, y: 0.24 },
        design: { x: 0.8, y: 0.66 },
        unique: { x: 0.52, y: 0.44 },
      },
    },
  },
  {
    id: "orig-mixed-media-violet",
    title: "MIXED MEDIA",
    subtitle: "HAND DRAWN LAB",
    stamp: "SERIES 08",
    category: "Pop-Art",
    image: "/posters/mixed-media-violet.svg",
    treatment: "raw-svg",
    concept:
      "Textured studio paper fusing stacked vermilion display type, electric violet paint slashes, and raw black wireframe sketch lines.",
    promptRecipe:
      "Textured light grey mixed media poster, stacked vermilion display type, electric violet brush X slash, black sketch wireframe arcs.",
    styleId: "collage-slice",
    detail: {
      font: "Stacked Anton display + running mono edges",
      design: "Vermilion print meets violet brush energy",
      unique: "Raw sketch wireframe slices cleanly across type",
      anchors: {
        font: { x: 0.24, y: 0.22 },
        design: { x: 0.82, y: 0.66 },
        unique: { x: 0.62, y: 0.32 },
      },
    },
  },
  {
    id: "orig-acid-visual-mind",
    title: "VISUAL MIND",
    subtitle: "ACID EDITION",
    stamp: "24.08—25.08",
    category: "Brutalist",
    image: "/posters/acid-visual-mind.svg",
    treatment: "raw-svg",
    concept:
      "High-voltage acid-green event poster pairing brutalist wide display type, a cracked retro CRT screen, and glossy chrome cables.",
    promptRecipe:
      "Electric acid-green brutalist poster, heavy black display headline, cracked retro CRT monitor wrapped in glossy black-and-white chrome cable.",
    styleId: "brutalist-glitch",
    detail: {
      font: "Chunky Dela Gothic One + mono event schedule",
      design: "Acid-green ground with glossy monochrome cable",
      unique: "Cracked CRT screen centers the looping cable",
      anchors: {
        font: { x: 0.28, y: 0.18 },
        design: { x: 0.78, y: 0.66 },
        unique: { x: 0.5, y: 0.44 },
      },
    },
  },
  {
    id: "orig-voxel-lift-mode",
    title: "LIFT MODE",
    subtitle: "FLIGHT UNIT 04",
    stamp: "ISSUE 07",
    category: "Cyber",
    image: "/posters/voxel-lift-mode.svg",
    treatment: "raw-svg",
    concept:
      "Technical 8-bit blueprint poster showcasing giant red pixel typography, an isometric voxel racing drone, and crisp telemetry rails.",
    promptRecipe:
      "Warm off-white pixel technical poster, oversized red 8-bit headline, isometric voxel racing drone illustration, monospace telemetry grid.",
    styleId: "y2k-pixel-pop",
    detail: {
      font: "Silkscreen 8-bit pixel + IBM Plex Mono specs",
      design: "Technical spec grid + isometric drone render",
      unique: "Red flight waveform closes the bottom telemetry bar",
      anchors: {
        font: { x: 0.3, y: 0.18 },
        design: { x: 0.82, y: 0.6 },
        unique: { x: 0.52, y: 0.46 },
      },
    },
  },
];
