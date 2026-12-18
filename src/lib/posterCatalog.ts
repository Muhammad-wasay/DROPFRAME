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
  {
    id: "fly-high",
    title: "FLY HIGH",
    subtitle: "BREAK THE LIMIT",
    stamp: "'26",
    category: "Street",
    image: "/posters/film-grain-action.jpg",
    treatment: "film-grain-action",
    concept:
      "Low-angle 35mm leap framed inside warm sand archival stock with bold vermilion display type.",
    promptRecipe:
      "Low-angle vintage 35mm film photograph of a streetwear jumper mid-air against vivid cobalt clouds, tactile grain.",
    styleId: "film-grain-action",
  },
  {
    id: "swiss-built-noise",
    title: "BUILT FROM NOISE",
    subtitle: "OWN LANE",
    stamp: "SWISS 01",
    category: "Editorial",
    image: "/posters/swiss-built-noise.svg",
    treatment: "raw-svg",
    concept:
      "Editorial manifesto stack mixing condensed display faces, electric yellow marker highlight, and vertical side notes.",
    promptRecipe:
      "Swiss minimalist poster on warm off-white paper with bold stacked sans headlines, yellow highlighter accent, clean grid.",
    styleId: "swiss-manifesto",
  },
  {
    id: "apex-cutout",
    title: "APEX 16 COVER",
    subtitle: "STREET EDITION",
    stamp: "119 PTS",
    category: "Street",
    image: "/posters/die-cut-sticker.jpg",
    treatment: "die-cut-sticker",
    concept:
      "Pop-editorial flash portrait framed with white die-cut sticker border and tilted yellow masking tape badges.",
    promptRecipe:
      "Editorial studio flash portrait in technical crimson jacket against rich cobalt backdrop, crisp zine framing.",
    styleId: "die-cut-sticker",
  },
  {
    id: "riso-river-sounds",
    title: "RIVER SOUNDS",
    subtitle: "LATE SUMMER STAGE",
    stamp: "ED. 200",
    category: "Risograph",
    image: "/posters/riso-river-sounds.svg",
    treatment: "raw-svg",
    concept:
      "Two-drum soy ink Risograph print pairing deep teal river soundwaves with a misregistered coral halftone sun.",
    promptRecipe:
      "Two-ink teal and coral Risograph festival poster on oatmeal cotton paper with halftone dots and wavy ripples.",
    styleId: "swiss-manifesto",
  },
  {
    id: "unbothered-y2k",
    title: "I DO NOT CARE",
    subtitle: "UNFILTERED",
    stamp: "012",
    category: "Cyber",
    image: "/posters/y2k-pixel-pop.jpg",
    treatment: "y2k-pixel-pop",
    concept:
      "Hot bubblegum flash portrait topped with retro 8-bit pixel headlines and early-2000s UI sticker icons.",
    promptRecipe:
      "Y2K studio flash portrait in oversized royal-blue jersey against hot bubblegum pink textured backdrop.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "warhol-four-up",
    title: "POP QUAD 4X",
    subtitle: "SCREENPRINT POP",
    stamp: "PRINT 04",
    category: "Pop-Art",
    image: "/posters/die-cut-sticker.jpg",
    treatment: "warhol-four",
    concept:
      "Warhol-inspired 2x2 silkscreen grid repeating a crisp portrait across four punchy ink colorways.",
    promptRecipe:
      "Retro Pop-Art four-panel silkscreen poster repeating bold subject in cyan, magenta, acid yellow, and cobalt.",
    styleId: "die-cut-sticker",
  },
  {
    id: "bauhaus-module-035",
    title: "MODULE 035",
    subtitle: "ZURICH ARCHIVE",
    stamp: "SCALE 1:24",
    category: "Brutalist",
    image: "/posters/bauhaus-module-035.svg",
    treatment: "raw-svg",
    concept:
      "Architectural Bauhaus composition balancing stark charcoal disc weights against hairline drafting coordinates.",
    promptRecipe:
      "Swiss Bauhaus geometric poster on cream stock featuring black semicircle, vermilion square, and technical crosshairs.",
    styleId: "editorial-minimal",
  },
  {
    id: "rarevision-zine",
    title: "RAREVISION",
    subtitle: "QUIET FORM",
    stamp: "ESTD. 2026",
    category: "Pop-Art",
    image: "/posters/streetwear-anime.jpg",
    treatment: "streetwear-anime",
    concept:
      "Cel-shaded acid-yellow streetwear key visual finished with thick black ink stroke title and comic advisory bar.",
    promptRecipe:
      "Bold cel-shaded streetwear anime illustration on flat acid-yellow backdrop with retro CRT television and black ink lines.",
    styleId: "streetwear-anime",
  },
  {
    id: "my-own-legacy",
    title: "MY OWN LEGACY",
    subtitle: "Building",
    stamp: "STUDIO 01",
    category: "Editorial",
    image: "/posters/editorial-minimal.jpg",
    treatment: "editorial-minimal",
    concept:
      "Quiet warm-stone sunlight study mixing delicate italic serif accent copy with heavy condensed masthead type.",
    promptRecipe:
      "Warm architectural studio portrait seated in dark brown hoodie under diagonal afternoon sunlight and fine 35mm grain.",
    styleId: "editorial-minimal",
  },
  {
    id: "street-censor-stripe",
    title: "NO EXCUSES",
    subtitle: "UNDERGROUND ZINE",
    stamp: "RAW / 26",
    category: "Street",
    image: "/posters/editorial-minimal.jpg",
    treatment: "street-censor",
    concept:
      "High-contrast monochrome xerox print slashed with an electric vermilion censor bar across the frame.",
    promptRecipe:
      "Gritty black-and-white photocopied street editorial portrait with bold neon red spray-paint stripe across gaze.",
    styleId: "editorial-minimal",
  },
  {
    id: "cyber-grid-2026",
    title: "NEXT WAVE",
    subtitle: "DIGITAL IDENTITY",
    stamp: "BUILD 02",
    category: "Cyber",
    image: "/posters/cyber-grid-2026.svg",
    treatment: "raw-svg",
    concept:
      "Electric cobalt blueprint grid featuring wireframe longitude globe, chrome starbursts, and pixel OS title bar.",
    promptRecipe:
      "Y2K cyber-pixel graphic poster on electric blue grid with glowing wireframe globe and lime starbursts.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "disrupt-marble",
    title: "DISRUPT",
    subtitle: "FORM OF CREATION",
    stamp: "DSRPT / 26",
    category: "Brutalist",
    image: "/posters/brutalist-glitch.jpg",
    treatment: "brutalist-glitch",
    concept:
      "Classical monochrome sculpture fractured by horizontal scan distortion and filtered behind a vermilion prism square.",
    promptRecipe:
      "High-contrast B&W marble sculpture bust on matte charcoal paper with pixel-sort slice and translucent red lens.",
    styleId: "brutalist-glitch",
  },
  {
    id: "great-story-collage",
    title: "GREAT STORY",
    subtitle: "DIFFICULT CHAPTERS",
    stamp: "ARCHIVE 26",
    category: "Editorial",
    image: "/posters/collage-slice.jpg",
    treatment: "collage-slice",
    concept:
      "Asymmetric Swiss left type column paired beside vertical torn-paper photo strips and ochre geometric blocks.",
    promptRecipe:
      "Mixed-media editorial collage on archival cream paper pairing skyward monochrome portrait strips with ochre sun circle.",
    styleId: "collage-slice",
  },
  {
    id: "kinetic-motion-04",
    title: "MOTION LOOP",
    subtitle: "STAY CURIOUS",
    stamp: "SERIES 04",
    category: "Editorial",
    image: "/posters/kinetic-motion-04.svg",
    treatment: "raw-svg",
    concept:
      "Staggered typographic rhythm shifting solid, accent, and hollow stroke weights down a razor-clean Swiss sheet.",
    promptRecipe:
      "Minimalist Swiss typographic rhythm poster repeating bold word across staggered baselines in black and red.",
    styleId: "swiss-manifesto",
  },
  {
    id: "in-between-ink",
    title: "BUILT NOISE",
    subtitle: "FROM THE",
    stamp: "01 / INK",
    category: "Risograph",
    image: "/posters/swiss-manifesto.jpg",
    treatment: "swiss-manifesto",
    concept:
      "Flowing sumi-ink dry brush composition balanced by two stark geometric spheres and warm yellow label strip.",
    promptRecipe:
      "Swiss exhibition print on cotton paper with sweeping black sumi-ink calligraphy stream and matte black geometric orbs.",
    styleId: "swiss-manifesto",
  },
  {
    id: "f1-paddock-cover",
    title: "POLE POSITION",
    subtitle: "GRID EDITION",
    stamp: "LAP 16",
    category: "Street",
    image: "/posters/film-grain-action.jpg",
    treatment: "f1-cutout",
    concept:
      "High-energy motorsport newsprint cover bordered in racing canary stock with tilted telemetry badge tags.",
    promptRecipe:
      "Dynamic streetwear athlete cutout backed with yellow sticker border over cream racing zine layout.",
    styleId: "die-cut-sticker",
  },
  {
    id: "swiss-red-vinyl",
    title: "VINYL ARCHIVE 08",
    subtitle: "ANALOG GROOVE",
    stamp: "45 RPM",
    category: "Risograph",
    image: "/posters/swiss-red-vinyl.svg",
    treatment: "raw-svg",
    concept:
      "Overlapping translucent vermilion and charcoal vinyl discs echoing mid-century Swiss concert hall posters.",
    promptRecipe:
      "Mid-century Swiss concert poster with translucent red and black overlapping geometric discs on cotton paper.",
    styleId: "collage-slice",
  },
  {
    id: "liminal-chartreuse",
    title: "LIMINAL",
    subtitle: "STATE OF TRANSIT",
    stamp: "002 / LAB",
    category: "Editorial",
    image: "/posters/collage-slice.jpg",
    treatment: "liminal-circle",
    concept:
      "Gallery poster layering crisp wireframe target circle and chartreuse accent plane over fractured portrait.",
    promptRecipe:
      "Minimal gallery poster on pale stone paper with thin circle ring, lime rectangle overlay, and serif display.",
    styleId: "collage-slice",
  },
  {
    id: "graph-paper-signal",
    title: "MAKE IT REAL",
    subtitle: "BLUEPRINT 07",
    stamp: "DF / 26",
    category: "Editorial",
    image: "/posters/graph-paper-signal.svg",
    treatment: "raw-svg",
    concept:
      "Drafting-sheet poster cutting a bold cobalt diagonal band through golden geometric geometry and fine square lines.",
    promptRecipe:
      "Light architectural graph-paper poster with diagonal cobalt strip, sunburst circle, and crisp drafting specs.",
    styleId: "editorial-minimal",
  },
  {
    id: "riso-sky-leap",
    title: "HIGH ALTITUDE",
    subtitle: "DUO-DRUM PRINT",
    stamp: "RISO 09",
    category: "Risograph",
    image: "/posters/film-grain-action.jpg",
    treatment: "riso-duotone",
    concept:
      "Cobalt and coral Risograph separation turning street leap photography into tactile two-color zine print.",
    promptRecipe:
      "Duo-tone Risograph screenprint transformation of action photography in teal ink over warm cream paper.",
    styleId: "film-grain-action",
  },
  {
    id: "prism-split-statue",
    title: "ECHOES 24",
    subtitle: "OPTIC PRISM",
    stamp: "XX / 26",
    category: "Brutalist",
    image: "/posters/brutalist-glitch.jpg",
    treatment: "prism-split",
    concept:
      "Inverted darkroom silver print slicing classical stone sculpture beneath a sharp electric cobalt prism bar.",
    promptRecipe:
      "Brutalist inverted monochrome sculpture study paired with vivid cobalt blue geometric filter bar.",
    styleId: "brutalist-glitch",
  },
  {
    id: "sugar-crush-pop",
    title: "SUGAR CRUSH",
    subtitle: "ARC COVER",
    stamp: "VOL. 25",
    category: "Pop-Art",
    image: "/posters/y2k-pixel-pop.jpg",
    treatment: "pixel-pink-alt",
    concept:
      "Die-cut white sticker silhouette paired with oversized yellow display lettering and retro magazine spine barcode.",
    promptRecipe:
      "Bold youth culture magazine cover portrait over bright pink paper with yellow condensed cover display.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "after-noise-anime",
    title: "AFTER NOISE",
    subtitle: "LATE SIGNAL",
    stamp: "CH. 07",
    category: "Cyber",
    image: "/posters/streetwear-anime.jpg",
    treatment: "zine-acid",
    concept:
      "Midnight streetwear zine remix setting cel-shaded illustration inside dark technical HUD registration rails.",
    promptRecipe:
      "Cyber streetwear anime cover framed inside dark technical grid margins with neon yellow accent stamps.",
    styleId: "streetwear-anime",
  },
  {
    id: "editorial-focus-mode",
    title: "FOCUS MODE",
    subtitle: "NOISE OFF",
    stamp: "ED. 024",
    category: "Brutalist",
    image: "/posters/editorial-focus-mode.svg",
    treatment: "raw-svg",
    concept:
      "Architectural Swiss restraint: stark crosshairs, centered display contrast, and clean archival barcode spec.",
    promptRecipe:
      "Minimalist stone-paper poster featuring oversized bold ink typography centered on crosshair target lines.",
    styleId: "brutalist-glitch",
  },
];
