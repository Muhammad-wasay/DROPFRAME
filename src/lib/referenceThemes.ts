import type { PosterStyleId } from "./posterStyles";

export type ReferenceThemeId =
  | "pixel-y2k"
  | "graffiti-street"
  | "pop-cartoon"
  | "bold-editorial"
  | "brutalist-cyber";

export interface ReferencePosterItem {
  id: string;
  title: string;
  image: string;
  themeId: ReferenceThemeId;
  styleId: PosterStyleId;
  aiPromptHint: string;
}

export interface ReferenceThemeConfig {
  id: ReferenceThemeId;
  name: string;
  subtitle: string;
  badgeColor: "pink" | "orange" | "yellow" | "blue" | "purple";
  defaultStyleId: PosterStyleId;
  references: ReferencePosterItem[];
}

export const REFERENCE_THEMES: ReferenceThemeConfig[] = [
  {
    id: "pixel-y2k",
    name: "Pixel & Y2K",
    subtitle: "8-bit blocks, bright pink & cobalt, chrome digital pop",
    badgeColor: "pink",
    defaultStyleId: "y2k-pixel-pop",
    references: [
      {
        id: "ref-y2k-bubblegum",
        title: "Bubblegum Y2K",
        image: "/posters/y2k-bubblegum-pop.svg",
        themeId: "pixel-y2k",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Playful hot bubblegum pink and cobalt checkerboard Y2K poster backdrop, pixel starburst blocks, bright flash studio energy",
      },
      {
        id: "ref-y2k-portrait",
        title: "Pink Flash Pop",
        image: "/posters/y2k-pixel-pop.jpg",
        themeId: "pixel-y2k",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Y2K street fashion flash portrait against bubblegum pink studio backdrop, bold attitude, generous clean headroom at top",
      },
      {
        id: "ref-y2k-chrome",
        title: "Chrome Liquid Y2K",
        image: "/posters/y2k-chrome-liquid.svg",
        themeId: "pixel-y2k",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Iridescent liquid chrome 3D organic sculpture floating over a cobalt graph-paper grid with acid lime wave accents",
      },
      {
        id: "ref-pixel-acid",
        title: "Acid Pixel Matrix",
        image: "/posters/pixel-acid-matrix.svg",
        themeId: "pixel-y2k",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Vibrant acid lime and hot magenta pixel-art geometric poster backdrop, retro-futuristic 8-bit digital zine aesthetic",
      },
      {
        id: "ref-pixel-grid",
        title: "Cyber Pixel Grid",
        image: "/posters/cyber-grid-2026.svg",
        themeId: "pixel-y2k",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Retro digital perspective grid with bright neon pixel highlights, sharp geometric framing, clean Y2K energy",
      },
      {
        id: "ref-pixel-wave",
        title: "Cutout Color Wave",
        image: "/posters/pop-cutout-wave.svg",
        themeId: "pixel-y2k",
        styleId: "die-cut-sticker",
        aiPromptHint:
          "Playful cobalt blue, canary yellow, and vermilion pop wave shapes on warm paper with bright Y2K sticker accents",
      },
    ],
  },
  {
    id: "graffiti-street",
    name: "Graffiti & Street",
    subtitle: "Spray paint, 35mm film grain, masking tape & zine grit",
    badgeColor: "orange",
    defaultStyleId: "film-grain-action",
    references: [
      {
        id: "ref-street-leap",
        title: "35mm Sky Leap",
        image: "/posters/film-grain-action.jpg",
        themeId: "graffiti-street",
        styleId: "film-grain-action",
        aiPromptHint:
          "Low-angle 35mm analog film photograph against deep cobalt sky and puffy white clouds, dynamic streetwear action, tactile print grain",
      },
      {
        id: "ref-street-stencil",
        title: "Raw Neon Stencil",
        image: "/posters/graffiti-neon-stencil.svg",
        themeId: "graffiti-street",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Dark matte charcoal street poster with electric neon pink and acid lime spray-paint stencil marks, paint drips, gritty xerox grain",
      },
      {
        id: "ref-street-voice",
        title: "Spray Voice Flyer",
        image: "/posters/graffiti-spray-voice.svg",
        themeId: "graffiti-street",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Raw off-white street poster paper with aerosol spray stencil layers, xerox texture, bold rebellious zine composition",
      },
      {
        id: "ref-street-diecut",
        title: "Die-Cut Cover",
        image: "/posters/die-cut-sticker.jpg",
        themeId: "graffiti-street",
        styleId: "die-cut-sticker",
        aiPromptHint:
          "Editorial flash streetwear portrait against vivid textured paper backdrop with crisp white die-cut sticker zine aesthetic",
      },
      {
        id: "ref-street-kinetic",
        title: "Crimson Motion",
        image: "/posters/kinetic-motion-04.svg",
        themeId: "graffiti-street",
        styleId: "film-grain-action",
        aiPromptHint:
          "High-energy vermilion red urban motion poster, sweeping directional curves, bold contrast and fast street rhythm",
      },
      {
        id: "ref-street-collage",
        title: "Torn Street Slice",
        image: "/posters/collage-slice.jpg",
        themeId: "graffiti-street",
        styleId: "collage-slice",
        aiPromptHint:
          "Monochrome street portrait blended with torn archival paper strips and bold orange geometric zine cuts",
      },
    ],
  },
  {
    id: "pop-cartoon",
    name: "Pop & Cartoon",
    subtitle: "Anime ink outlines, comic bursts, vibrant sticker cutouts",
    badgeColor: "yellow",
    defaultStyleId: "streetwear-anime",
    references: [
      {
        id: "ref-pop-boom",
        title: "Comic Halftone Boom",
        image: "/posters/pop-comic-boom.svg",
        themeId: "pop-cartoon",
        styleId: "streetwear-anime",
        aiPromptHint:
          "Bold retro comic pop-art poster on canary yellow halftone dots with vermilion radial burst and crisp thick black ink outlines",
      },
      {
        id: "ref-pop-anime",
        title: "Anime Street Key",
        image: "/posters/streetwear-anime.jpg",
        themeId: "pop-cartoon",
        styleId: "streetwear-anime",
        aiPromptHint:
          "Crisp cel-shaded streetwear anime illustration on solid bright canary yellow background, thick black ink outlines, halftone shadows",
      },
      {
        id: "ref-pop-wave",
        title: "Pop Cutout Wave",
        image: "/posters/pop-cutout-wave.svg",
        themeId: "pop-cartoon",
        styleId: "die-cut-sticker",
        aiPromptHint:
          "Playful layered primary-color paper-cut waves in cobalt, yellow, and vermilion with bold cartoon cutout energy",
      },
      {
        id: "ref-pop-bubblegum",
        title: "Hyper Bubblegum",
        image: "/posters/y2k-bubblegum-pop.svg",
        themeId: "pop-cartoon",
        styleId: "y2k-pixel-pop",
        aiPromptHint:
          "Vibrant bubblegum pink pop backdrop with playful pixel smiley starburst, bold ink borders, high-energy sticker aesthetic",
      },
      {
        id: "ref-pop-vinyl",
        title: "Red Vinyl Pop",
        image: "/posters/swiss-red-vinyl.svg",
        themeId: "pop-cartoon",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Graphic pop-art record sleeve aesthetic with giant vermilion circle on cream paper and bold stark black geometry",
      },
      {
        id: "ref-pop-bauhaus",
        title: "Primary Bauhaus",
        image: "/posters/bauhaus-module-035.svg",
        themeId: "pop-cartoon",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Playful geometric Bauhaus primary shapes in red, blue, and canary yellow balanced cleanly on warm cream poster stock",
      },
    ],
  },
  {
    id: "bold-editorial",
    name: "Bold Editorial",
    subtitle: "Clean Swiss layouts, warm stone paper, dramatic portraits",
    badgeColor: "blue",
    defaultStyleId: "editorial-minimal",
    references: [
      {
        id: "ref-ed-minimal",
        title: "Warm Stone Minimal",
        image: "/posters/editorial-minimal.jpg",
        themeId: "bold-editorial",
        styleId: "editorial-minimal",
        aiPromptHint:
          "Warm-stone minimalist studio portrait, quiet afternoon window shadow on textured concrete wall, generous clean headroom",
      },
      {
        id: "ref-ed-focus",
        title: "Focus Editorial",
        image: "/posters/editorial-focus-mode.svg",
        themeId: "bold-editorial",
        styleId: "editorial-minimal",
        aiPromptHint:
          "Clean Swiss editorial minimalism on warm off-white cotton stock, bold black contrast, crisp cobalt grid rules",
      },
      {
        id: "ref-ed-collage",
        title: "Torn Paper Profile",
        image: "/posters/collage-slice.jpg",
        themeId: "bold-editorial",
        styleId: "collage-slice",
        aiPromptHint:
          "Black and white portrait blended with torn archival paper collage texture and warm terracotta orange accent geometry",
      },
      {
        id: "ref-ed-motion",
        title: "Bold Crimson Motion",
        image: "/posters/kinetic-motion-04.svg",
        themeId: "bold-editorial",
        styleId: "film-grain-action",
        aiPromptHint:
          "High-energy motion-blurred editorial subject against solid bold vermilion red studio backdrop, sleek magazine composition",
      },
      {
        id: "ref-ed-riso",
        title: "Two-Drum Riso",
        image: "/posters/riso-river-sounds.svg",
        themeId: "bold-editorial",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Warm archival paper printed in teal and coral risograph duotone ink, soft halftone texture, quiet gallery feel",
      },
      {
        id: "ref-ed-signal",
        title: "Drafting Grid Print",
        image: "/posters/graph-paper-signal.svg",
        themeId: "bold-editorial",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Clean technical drafting paper aesthetic with subtle cobalt gridlines, vermilion ink accent, architectural editorial balance",
      },
    ],
  },
  {
    id: "brutalist-cyber",
    name: "Brutalist & Cyber",
    subtitle: "Glitch busts, dark monochrome, wireframe globes & neon",
    badgeColor: "purple",
    defaultStyleId: "brutalist-glitch",
    references: [
      {
        id: "ref-cyber-glitch",
        title: "Glitch Marble Bust",
        image: "/posters/brutalist-glitch.jpg",
        themeId: "brutalist-cyber",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Classical marble bust sculpture sliced with dark digital wave glitch distortion and neon vermilion block on matte black backdrop",
      },
      {
        id: "ref-cyber-wireframe",
        title: "Wireframe Globe",
        image: "/posters/cyber-wireframe-2026.svg",
        themeId: "brutalist-cyber",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Futuristic 3D wireframe globe glowing on matte black brutalist poster backdrop with subtle violet and acid lime accents",
      },
      {
        id: "ref-cyber-grid",
        title: "Cyber Signal Grid",
        image: "/posters/cyber-grid-2026.svg",
        themeId: "brutalist-cyber",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Dark brutalist perspective matrix grid with electric cyan and acid lime vector glow, crisp technical framing",
      },
      {
        id: "ref-cyber-chrome",
        title: "Liquid Chrome Slab",
        image: "/posters/y2k-chrome-liquid.svg",
        themeId: "brutalist-cyber",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Specular iridescent chrome sculpture orbiting inside sharp cobalt wireframe rings over a brutalist grid backdrop",
      },
      {
        id: "ref-cyber-noise",
        title: "Swiss Noise Block",
        image: "/posters/swiss-built-noise.svg",
        themeId: "brutalist-cyber",
        styleId: "swiss-manifesto",
        aiPromptHint:
          "Stark Swiss-brutalist black structural geometry on warm off-white stock, heavy monumental contrast and architectural grid",
      },
      {
        id: "ref-cyber-stencil",
        title: "Charcoal Acid Tag",
        image: "/posters/graffiti-neon-stencil.svg",
        themeId: "brutalist-cyber",
        styleId: "brutalist-glitch",
        aiPromptHint:
          "Matte charcoal brutalist backdrop sliced by electric acid lime and neon pink spray signals and raw xerox grain",
      },
    ],
  },
];

export function getReferenceTheme(id: ReferenceThemeId): ReferenceThemeConfig {
  return (
    REFERENCE_THEMES.find((t) => t.id === id) ?? REFERENCE_THEMES[0]!
  );
}
