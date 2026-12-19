import type { PosterCatalogItem } from "./posterCatalog";
import type { ReferenceThemeId } from "./referenceThemes";

export type LibraryCategory =
  | "All"
  | "Human Editorial"
  | "Brutalist & Type"
  | "Pixel & Tech"
  | "Y2K & Pop"
  | "Street & Graffiti";

export interface LibraryPosterItem extends PosterCatalogItem {
  libraryCategory: Exclude<LibraryCategory, "All">;
}

export const LIBRARY_CATEGORIES: LibraryCategory[] = [
  "All",
  "Human Editorial",
  "Brutalist & Type",
  "Pixel & Tech",
  "Y2K & Pop",
  "Street & Graffiti",
];

export function libraryCategoryToThemeId(
  category: Exclude<LibraryCategory, "All">
): ReferenceThemeId {
  switch (category) {
    case "Human Editorial":
      return "bold-editorial";
    case "Brutalist & Type":
      return "brutalist-cyber";
    case "Pixel & Tech":
      return "pixel-y2k";
    case "Y2K & Pop":
      return "pop-cartoon";
    case "Street & Graffiti":
      return "graffiti-street";
  }
}

export const IMPORTED_LIBRARY: LibraryPosterItem[] = [
  // ---------- NEW POSTER DROPS (7) ----------
  {
    id: "lib-new-1",
    title: "MIXED MEDIA PORTRAIT",
    subtitle: "REFERENCE DROP 01",
    stamp: "REF 01",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/new-poster-1.jpg",
    treatment: "raw-svg",
    concept: "Violet and orange mixed-media portrait collage layered with expressive hand-drawn ink lines.",
    promptRecipe:
      "Vertical 4:5 mixed-media editorial graphic poster. Subject: stylish young creative seated casually on a wooden chair, high-contrast black-and-white studio photography cutout placed dead center. Typography: massive stacked condensed sans-serif background letters in vivid tangerine orange (#FF5B1F) bleeding edge-to-edge behind the subject, tiny Swiss editorial micro-captions aligned along both outer margins. Accents: electric violet (#9B5CFF) marker brush strokes slicing diagonally over the eyes and corner, expressive tangled white and black hand-drawn pen scribble lines wrapping around the torso. Texture & finish: matte off-white archival paper (#F1EFEA) with subtle halftone dots, light risograph grain, and crisp editorial magazine polish.",
    styleId: "collage-slice",
  },
  {
    id: "lib-new-2",
    title: "GO BIG OR GO HOME",
    subtitle: "REFERENCE DROP 02",
    stamp: "REF 02",
    category: "Street",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/new-poster-2.jpg",
    treatment: "raw-svg",
    concept: "Electric cobalt background type slashed by bold dripping black graffiti brush lettering.",
    promptRecipe:
      "Vertical 4:5 raw street-culture typography poster. Composition: two overlapping layers of monumental lettering centered on pale cool-grey textured cotton paper (#E5E6E4). Background type: ultra-heavy condensed grotesque uppercase letters printed in saturated electric cobalt-indigo (#3B28FF), tightly stacked from top to bottom with zero breathing room. Foreground layer: aggressive hand-painted black acrylic brush lettering dripping ink vertically over the blue type, rough dry-brush edges and tiny splatter flecks. Accents: minimalist small geometric eye symbol centered at the bottom and subtle boxed header label at top edge. Texture & finish: screen-printed zine grain, subtle creases, matte underground poster stock.",
    styleId: "film-grain-action",
  },
  {
    id: "lib-new-3",
    title: "SPRING INTO ACTION",
    subtitle: "REFERENCE DROP 03",
    stamp: "REF 03",
    category: "Pop-Art",
    libraryCategory: "Y2K & Pop",
    image: "/imported_posters/new-poster-3.png",
    treatment: "raw-svg",
    concept: "High-energy vermilion red and deep navy fluid blobs wrapping around crisp cream poster stock.",
    promptRecipe:
      "Vertical 4:5 modernist liquid-typography graphic poster. Background: warm soft cream cotton paper (#F4E4D3) with delicate fine paper tooth. Composition: towering ultra-condensed navy blue (#0B2D7A) display typography filling 85% of the frame, dynamically sliced and masked by bold organic fluid blobs in vivid vermilion red-orange (#FF2A08) that curve and ripple organically across the letterforms. Hierarchy: small crisp uppercase secondary word neatly nestled on the middle right negative space, tiny editorial footer credits along the bottom border. Lighting & finish: flat high-impact silkscreen ink layering with slight vintage ink bleed and sharp vector edges.",
    styleId: "swiss-manifesto",
  },
  {
    id: "lib-new-4",
    title: "SHAPE OF A SOUL",
    subtitle: "REFERENCE DROP 04",
    stamp: "REF 04",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/new-poster-4.jpg",
    treatment: "raw-svg",
    concept: "High-contrast inverted black-and-cream circular composition anchored by monumental brutalist form.",
    promptRecipe:
      "Vertical 4:5 Swiss brutalist inverted-typography poster. Background: deep matte ink-black (#0E0E0D) paper stock with faint analog grain. Centerpiece: a massive solid warm-cream circle (#E5D8C1) centered cleanly across the canvas. Typography: heavy wide brutalist grotesque uppercase letters packed edge-to-edge vertically, engineered with exact color inversion so letters appear cream outside the circle and deep black strictly inside the circle perimeter. Details: ultra-small vertical rotated editorial captions pinned near the bottom right edge for museum-exhibition balance. Finish: razor-sharp print geometry, subtle uncoated paper texture, zero gradients.",
    styleId: "swiss-manifesto",
  },
  {
    id: "lib-new-5",
    title: "LIFT MODE DRONE",
    subtitle: "REFERENCE DROP 05",
    stamp: "REF 05",
    category: "Cyber",
    libraryCategory: "Pixel & Tech",
    image: "/imported_posters/new-poster-5.jpg",
    treatment: "raw-svg",
    concept: "Isometric voxel pixel-art racing drone suspended inside a technical blueprint specification sheet.",
    promptRecipe:
      "Vertical 4:5 retro-futuristic isometric voxel pixel-art technical poster. Subject: detailed chunky 3D pixel-art racing quadcopter drone in bright vermilion red (#E6281E), crisp white, matte black, and neon lime battery pack with cyan front lens, hovering diagonally at center above a sharp solid black angled drop shadow. Background: warm off-white drafting paper (#F4F1EA) framed with thin black blueprint specification panels, vertical grid tick marks, tiny barcode strips, and monospace data tables along the sides and bottom edge. Typography: massive blocky red 8-bit pixel headline stacked across the top third and a bold black pixel caption anchored below. Finish: crisp nearest-neighbor pixel precision blended with fine archival paper grain.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "lib-new-6",
    title: "VISUAL MIND CRT",
    subtitle: "REFERENCE DROP 06",
    stamp: "REF 06",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/new-poster-6.jpg",
    treatment: "raw-svg",
    concept: "Cracked retro CRT computer entwined with chrome tubing on blinding acid-lime stock.",
    promptRecipe:
      "Vertical 4:5 high-voltage neo-brutalist tech poster. Background: blinding solid electric acid-lime green (#A8FF24) matte poster stock. Centerpiece: a grainy black-and-white halftone vintage CRT computer monitor and keyboard with a shattered glass crack across the screen, wrapped dramatically in thick glossy metallic black chrome tubing looping through the headline and down around the frame. Typography: ultra-wide heavy black geometric sans-serif title stacked across the top third, crisp minimalist date stamp at bottom right, wireframe globe icon and asterisk glyphs floating in balanced corners. Finish: gritty xerox bitmap texture paired with sharp vector chrome highlights.",
    styleId: "brutalist-glitch",
  },
  {
    id: "lib-new-7",
    title: "MEET THE DESIGNER",
    subtitle: "REFERENCE DROP 07",
    stamp: "REF 07",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/new-poster-7.jpg",
    treatment: "raw-svg",
    concept: "Tactile bubblegum-pink woven halftone print paired with a monochrome cutout portrait and die-cut star.",
    promptRecipe:
      "Vertical 4:5 tactile zine-editorial creator portrait poster. Background: vibrant bubblegum pink (#DF6592) overlaid with pronounced woven halftone fabric screen-print texture. Subject: joyful laughing candid black-and-white portrait cutout anchored cleanly at the bottom edge with a bold dark shadow silhouette behind it, paired with a crisp white black-outlined five-point die-cut star overlapping the shoulder. Typography: slim black-box inverted sans-serif subtitle stacked right above a huge elegant high-contrast condensed serif headline in pure white. Framing: thin white hairline rectangular header and footer rules with centered monospace captions. Finish: authentic risograph screen texture and crisp editorial charm.",
    styleId: "die-cut-sticker",
  },

  // ---------- CLEAN INDIVIDUAL STUDIES (9) ----------
  {
    id: "lib-clear-0",
    title: "CLEAR STUDY 00",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 00",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/design(clear_0).jpg",
    treatment: "raw-svg",
    concept: "Clean focal subject framing inspired by modern editorial print series.",
    promptRecipe:
      "Vertical 4:5 minimalist editorial magazine poster. Subject: confident studio portrait lit with crisp directional daylight and subtle rim highlights, framed slightly off-center for generous negative space. Background: warm alabaster cream cotton stock (#EFECE4) with faint natural paper fibers. Typography: tall condensed ink-black serif headline positioned cleanly in the upper third, understated tracked monospace issue stamp in the top right corner, balanced wide margins. Lighting & finish: clean medium-format 35mm analog film grain, subtle contrast curve, museum-print sophistication.",
    styleId: "editorial-minimal",
  },
  {
    id: "lib-clear-1",
    title: "CLEAR STUDY 01",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 01",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/design(clear-1).jpg",
    treatment: "raw-svg",
    concept: "Stark black-and-accent graphic layout with crisp typographic margins.",
    promptRecipe:
      "Vertical 4:5 Swiss brutalist graphic architecture poster. Background: textured warm off-white newsprint (#EDEBE4) anchored by a massive vivid canary yellow (#FFD200) vertical ribbon band and deep cobalt blue (#0044CC) semicircle intersecting behind the subject. Centerpiece: monumental black-and-white brutalist concrete architectural facade angled sharply upward from the bottom edge. Typography: colossal heavy distressed ink-black condensed headline spanning edge-to-edge across the center, complemented by sharp barcode graphics, dot matrix grids, crosshair plus mark, and neat black editorial rules. Finish: dry-ink print grain, fearless high-contrast modernist power.",
    styleId: "swiss-manifesto",
  },
  {
    id: "lib-clear-2",
    title: "CLEAR STUDY 02",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 02",
    category: "Street",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/design(clear-2).jpg",
    treatment: "raw-svg",
    concept: "Raw street visual composition with bold pigment hits and analog grain.",
    promptRecipe:
      "Vertical 4:5 dynamic street-culture action poster shot on grainy 35mm film. Palette: saturated vermilion red (#E62E20) studio field contrasted with deep charcoal black shadows and stark white display lettering. Composition: high-speed motion-blurred urban subject slicing diagonally across the frame with crisp thin white hand-drawn contour loops trailing the movement. Typography: towering ultra-tight condensed white headline cropped seamlessly along the upper margin, minimal stacked corner captions and a sharp plus registration mark. Finish: tactile analog film grain, electric athletic energy.",
    styleId: "film-grain-action",
  },
  {
    id: "lib-clear-3",
    title: "CLEAR STUDY 03",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 03",
    category: "Pop-Art",
    libraryCategory: "Y2K & Pop",
    image: "/imported_posters/design(clear-3).jpg",
    treatment: "raw-svg",
    concept: "High-saturation graphic energy combining crisp illustration lines with bold pop color.",
    promptRecipe:
      "Vertical 4:5 bold cel-shaded streetwear pop-art illustration poster. Background: pure flat electric canary yellow (#FFF000) studio backdrop with zero gradients. Subject: expressive stylized anime-inspired streetwear character in chunky sneakers, puffer jacket, and retro visor goggles perched playfully on top of a vintage grey CRT television alongside a tiny leaping cartoon cat, drawn with crisp thick black ink outlines and flat comic shading. Typography: sleek chrome-outlined futuristic Y2K bubble wordmark arcing across the top edge, tiny technical advisory badges aligned in neat rows along the bottom margin. Finish: razor-sharp vinyl sticker print clarity.",
    styleId: "streetwear-anime",
  },
  {
    id: "lib-clear-4",
    title: "CLEAR STUDY 04",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 04",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/design(clear-4).jpg",
    treatment: "raw-svg",
    concept: "Clean portrait editorial built around studio lighting and crisp visual rhythm.",
    promptRecipe:
      "Vertical 4:5 contemporary fashion-studio portrait poster. Background: rich textured solid backdrop in vivid primary pigment with subtle studio falloff. Subject: crisp direct-flash editorial portrait positioned dynamically to leave clean headroom across the upper third. Typography: sharp high-contrast geometric sans-serif title paired with small magazine metadata tags, issue numbers, and subtle masking-tape accents near the edges. Finish: high-fashion print magazine gloss meets raw film grain.",
    styleId: "die-cut-sticker",
  },
  {
    id: "lib-clear-5",
    title: "CLEAR STUDY 05",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 05",
    category: "Cyber",
    libraryCategory: "Pixel & Tech",
    image: "/imported_posters/design(clear-5).jpg",
    treatment: "raw-svg",
    concept: "Digital-first composition mixing geometric chrome shapes with crisp grid structure.",
    promptRecipe:
      "Vertical 4:5 Y2K cyber-graphic design poster. Background: deep matte obsidian charcoal (#111114) overlaid with subtle violet ambient glow and faint pixel grid lines. Centerpiece: glossy 3D metallic wireframe globe or iridescent liquid chrome sculpture suspended dramatically near the center. Typography: ultra-tall cream-white condensed display lettering spanning the top left paired with electric acid-lime (#D6FF2A) pill stickers, small barcode strips, and crisp technical coordinates. Finish: razor-sharp futuristic exhibition poster quality with fine halftone dust.",
    styleId: "brutalist-glitch",
  },
  {
    id: "lib-clear-6",
    title: "CLEAR STUDY 06",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 06",
    category: "Risograph",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/design(clear-6).jpg",
    treatment: "raw-svg",
    concept: "Tactile risograph print aesthetic with offset grain and gritty stencil energy.",
    promptRecipe:
      "Vertical 4:5 two-tone analog risograph street poster. Palette: deep carbon black ink (#141412) and fluorescent orange-red (#FF441A) overprinted onto warm speckled cream stock (#F2EDE2). Composition: bold cut-paper graphic shapes layered with coarse halftone dot gradients, slight color misregistration offsets, and raw xerox distressed edges. Typography: bold blocky uppercase poster lettering integrated asymmetrically with tiny stencil margin stamps. Finish: authentic independent zine print feel with visible ink texture.",
    styleId: "collage-slice",
  },
  {
    id: "lib-clear-7",
    title: "CLEAR STUDY 07",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 07",
    category: "Pop-Art",
    libraryCategory: "Y2K & Pop",
    image: "/imported_posters/design(clear-7).jpg",
    treatment: "raw-svg",
    concept: "Playful Y2K visual collage layered with vibrant pastel and neon accents.",
    promptRecipe:
      "Vertical 4:5 vibrant Y2K pop-culture collage poster. Palette: bubblegum pink (#FF69B4), electric sky blue (#2894FF), sunshine yellow (#FFD833), and crisp white accents. Composition: layered die-cut sticker shapes, playful geometric checkers, sparkling four-point stars, and crisp direct-flash hero imagery arranged with energetic overlap. Typography: chunky rounded bubble display lettering paired with tiny retro pixel tags and clean margin badges. Finish: punchy glossy zine brightness with subtle halftone texture.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "lib-clear-8",
    title: "CLEAR STUDY 08",
    subtitle: "ARCHIVE SPECIMEN",
    stamp: "CL 08",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/design(clear-8).jpg",
    treatment: "raw-svg",
    concept: "Architectural monochrome composition interrupted by a single fearless accent color.",
    promptRecipe:
      "Vertical 4:5 contemporary brutalist exhibition poster. Background: pitch matte charcoal black (#0E0E0D) paper texture with zero gradients. Typography: massive slanted electric acid-lime green (#D7FF00) geometric condensed headline spanning diagonally across the entire canvas, flanked above and below by crisp hollow white wireframe outline subheadings and giant faint dark-grey echoed letters in the background. Details: minimal white grid metrics in the top corner and neat footer contact micro-icons. Finish: ultra-sharp agency branding poster contrast.",
    styleId: "swiss-manifesto",
  },

  // ---------- SPECIAL PORTRAIT REFERENCES (3) ----------
  {
    id: "lib-special-1",
    title: "SELF PORTRAIT I",
    subtitle: "HUMAN EDITORIAL",
    stamp: "SP 01",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/special(onwself-image).jpg",
    treatment: "raw-svg",
    concept: "Human-centered editorial framing with crisp studio lighting and strong presence.",
    promptRecipe:
      "Vertical 4:5 high-craft editorial creator portrait poster. Subject: stylish young creative framed waist-up in dramatic soft studio rim lighting with crisp skin texture and authentic expression. Background: clean warm-stone plaster or deep studio monochrome backdrop with subtle analog grain. Typography: confident minimal geometric sans-serif title anchored asymmetrically with thin hairline divider rules and understated edition metadata. Finish: gallery-grade photography print quality with calm visual hierarchy.",
    styleId: "editorial-minimal",
  },
  {
    id: "lib-special-2",
    title: "SELF PORTRAIT II",
    subtitle: "HUMAN EDITORIAL",
    stamp: "SP 02",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/special(onwself-image-2).jpg",
    treatment: "raw-svg",
    concept: "Layered portrait direction merging photography with graphic design badge framing.",
    promptRecipe:
      "Vertical 4:5 playful graphic-designer ID-badge poster. Background: vibrant electric royal violet (#6B2CF5) textured paper with subtle faded outlined giant tool-name typography and tiny dot-matrix grids. Centerpiece: a crisp rounded-corner cream-white hanging plastic studio pass suspended from an acid-lime (#A6E800) lanyard with a shiny metallic silver lobster clasp at the top center. Inside badge: clean rounded square portrait photo tinted over neon lime studio light, bold lowercase geometric sans-serif title, minimal vertical icon bar, clean name tag highlighted in lime, and a crisp barcode strip at bottom. Accents: spiky lime starburst peeking behind the card and a thin swirling lime ribbon line.",
    styleId: "die-cut-sticker",
  },
  {
    id: "lib-special-3",
    title: "SELF PORTRAIT III",
    subtitle: "HUMAN EDITORIAL",
    stamp: "SP 03",
    category: "Street",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/special(onwself-image-3).jpg",
    treatment: "raw-svg",
    concept: "Expressive streetwear portrait balanced with bold geometric foreground accents.",
    promptRecipe:
      "Vertical 4:5 Gen-Z streetwear editorial portrait poster. Background: textured bright off-white paper (#F6F7FA) accented with fine halftone dust, a narrow cobalt blue (#1255CC) checkerboard strip along the left edge, and subtle sparkle stars. Subject: confident young model wearing sleek lime-tinted retro sunglasses, graphic streetwear tee, and metallic silver cargo pants seated low across the lower half of the frame. Typography: bold mixed-font headline across the top half combining an acid-lime highlighter brush bar under crisp black pixel type, stacked chunky cobalt blue 8-bit pixel capitals, and a flowing black hand-written script accent word tucked beside the shoulder. Finish: razor-sharp magazine editorial energy.",
    styleId: "y2k-pixel-pop",
  },

  // ---------- DESIGN SPECIMEN SERIES (11) ----------
  {
    id: "lib-design-1",
    title: "SPECIMEN 01",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-01",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/design-1.png",
    treatment: "raw-svg",
    concept: "High-impact layout built on bold color blocking and monumental scale.",
    promptRecipe:
      "Vertical 4:5 Swiss modernist graphic poster built on bold color-blocked rectangles. Palette: ink-black (#111110), vermilion red (#E63B2E), warm cream archival stock (#F4EFE6), and electric cobalt accent (#1D4ED8). Composition: clean asymmetric grid intersections anchored by oversized sans-serif headline blocks and tight micro-captions aligned cleanly to hairline rules. Texture: subtle matte screen-print grain, razor-sharp edges, museum-ready clarity.",
    styleId: "swiss-manifesto",
  },
  {
    id: "lib-design-2",
    title: "SPECIMEN 02",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-02",
    category: "Pop-Art",
    libraryCategory: "Y2K & Pop",
    image: "/imported_posters/design-2.png",
    treatment: "raw-svg",
    concept: "Playful poster balance pairing punchy color fields with expressive focal art.",
    promptRecipe:
      "Vertical 4:5 vibrant pop-art graphic poster. Palette: tangerine orange (#FF6A00), electric cobalt blue (#1B4DFF), canary yellow (#FFD600), and crisp black ink. Composition: expressive bold illustrated centerpiece framed by dynamic sunburst rays, playful comic halftone shadow dots, and crisp thick black sticker contours. Typography: loud blocky uppercase title angled dynamically near the upper margin. Finish: flat glossy vinyl-poster vibrancy.",
    styleId: "streetwear-anime",
  },
  {
    id: "lib-design-3",
    title: "SPECIMEN 03",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-03",
    category: "Cyber",
    libraryCategory: "Pixel & Tech",
    image: "/imported_posters/design-3.png",
    treatment: "raw-svg",
    concept: "Digital-age graphic grid infused with electric contrast and clean modular geometry.",
    promptRecipe:
      "Vertical 4:5 retro-futuristic wireframe & pixel-art poster. Background: deep matte obsidian (#0D0E12) with subtle electric violet ambient haze and crisp grid coordinates. Centerpiece: glowing geometric 3D wireframe object sliced with sharp horizontal pixel-glitch blocks in neon acid-lime (#D6FF2A) and cyan. Typography: crisp monospace data headers paired with heavy geometric sans-serif title. Finish: sharp digital print clarity with faint CRT scanline texture.",
    styleId: "brutalist-glitch",
  },
  {
    id: "lib-design-4",
    title: "SPECIMEN 04",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-04",
    category: "Street",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/design-4.png",
    treatment: "raw-svg",
    concept: "Energetic urban collage mixing torn-edge textures with bold graphic stamps.",
    promptRecipe:
      "Vertical 4:5 raw wheatpaste street-art collage poster. Background: distressed matte concrete-grey and charcoal layered with torn paper edges, masking tape strips, and gritty spray-paint stencil speckles. Accents: bold vermilion red (#E63B2E) and stark white cutout graphic shapes framing a dynamic central focal visual. Typography: bold condensed distressed stencil headline stamped tightly along the top. Finish: authentic analog photocopier grain.",
    styleId: "film-grain-action",
  },
  {
    id: "lib-design-5",
    title: "SPECIMEN 05",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-05",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/design-5.png",
    treatment: "raw-svg",
    concept: "Minimal editorial poster framed with calm proportions and studio lighting.",
    promptRecipe:
      "Vertical 4:5 calm contemporary art-gallery editorial poster. Background: warm off-white cotton archival paper (#F3EFE8) with soft tactile tooth. Subject: sculptural central form bathed in sharp diagonal late-afternoon window shadows creating dramatic quiet contrast. Typography: restrained tracked sans-serif masthead centered near top margin, tiny edition number tucked neatly at bottom right. Finish: refined minimalist printmaking elegance.",
    styleId: "editorial-minimal",
  },
  {
    id: "lib-design-6",
    title: "SPECIMEN 06",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-06",
    category: "Brutalist",
    libraryCategory: "Brutalist & Type",
    image: "/imported_posters/design-6.png",
    treatment: "raw-svg",
    concept: "Kinetic ribbon graphic framing bold central negative space.",
    promptRecipe:
      "Vertical 4:5 kinetic typography graphic poster. Background: stark clean off-white gallery paper (#FFFFFF). Composition: towering ultra-condensed jet-black (#0A0A0A) uppercase statement stacked edge-to-edge in four massive centered lines, woven cleanly over and under a twisting vibrant neon-green (#42E800) curved ribbon carrying repeating tiny uppercase black motto text and bullet dots. Finish: razor-sharp modern editorial minimalism, zero shadows, fearless contrast.",
    styleId: "swiss-manifesto",
  },
  {
    id: "lib-design-7",
    title: "SPECIMEN 07",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-07",
    category: "Risograph",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/design-7.png",
    treatment: "raw-svg",
    concept: "Risograph-textured graphic poster blending distressed edges with bright ink overlays.",
    promptRecipe:
      "Vertical 4:5 layered risograph ink-overprint poster. Palette: fluorescent pink (#FF3E9D), deep cobalt blue (#1A3BE6), and warm off-white textured stock (#F4EFE4), creating crisp violet zones where inks overlap. Composition: bold analog cut-paper shapes paired with chunky halftone dot gradients and deliberate 2px print misregistration offsets. Typography: heavy geometric uppercase letters anchored asymmetrically. Finish: tactile independent art-book print grain.",
    styleId: "collage-slice",
  },
  {
    id: "lib-design-8",
    title: "SPECIMEN 08",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-08",
    category: "Cyber",
    libraryCategory: "Pixel & Tech",
    image: "/imported_posters/design-8.png",
    treatment: "raw-svg",
    concept: "Crisp modular pixel aesthetic fused with high-contrast contemporary color.",
    promptRecipe:
      "Vertical 4:5 crisp 8-bit modular pixel-art poster. Palette: saturated cobalt blue (#1B4DFF), canary yellow (#FFD600), ink-black (#121210), and warm cream cotton paper (#F4F1EA). Composition: sharp grid-locked pixel icons, checkered corner accents, and geometric block illustrations framed cleanly with thin technical hairline borders. Typography: bold chunky bitmap display headline stacked cleanly across the top third. Finish: razor-sharp nearest-neighbor pixel aesthetic with subtle matte paper texture.",
    styleId: "y2k-pixel-pop",
  },
  {
    id: "lib-design-9",
    title: "SPECIMEN 09",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-09",
    category: "Pop-Art",
    libraryCategory: "Y2K & Pop",
    image: "/imported_posters/design-9.png",
    treatment: "raw-svg",
    concept: "High-energy cartoon graphic styling with thick ink contours and loud framing.",
    promptRecipe:
      "Vertical 4:5 energetic comic pop-art poster. Background: vivid solid primary yellow or hot pink starburst backdrop filled with radial comic speed lines and chunky halftone dot fades. Subject: expressive stylized graphic character or streetwear object rendered with bold 4px black ink outlines and crisp flat cel-shading. Typography: playful thick-stroked bubble display title bursting across the upper edge. Finish: bold silkscreen zine punch.",
    styleId: "streetwear-anime",
  },
  {
    id: "lib-design-10",
    title: "SPECIMEN 10",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-10",
    category: "Editorial",
    libraryCategory: "Human Editorial",
    image: "/imported_posters/design-10.png",
    treatment: "raw-svg",
    concept: "Clean editorial study pairing dramatic monochrome shadow with one vivid highlight.",
    promptRecipe:
      "Vertical 4:5 stark monochrome-plus-spot-color editorial poster. Subject: dramatic high-contrast black-and-white silhouette or portrait framed squarely inside wide warm cream archival cotton borders (#EFECE4). Accent: a single bold solid vermilion red circle (#FF2B14) positioned precisely as an iconic graphic focal point behind the subject. Typography: towering ultra-condensed black display lettering split cleanly above and below the photo box with understated side notes. Finish: timeless Swiss-Japanese editorial minimalism.",
    styleId: "editorial-minimal",
  },
  {
    id: "lib-design-11",
    title: "SPECIMEN 11",
    subtitle: "GRAPHIC ARCHIVE",
    stamp: "D-11",
    category: "Street",
    libraryCategory: "Street & Graffiti",
    image: "/imported_posters/design-11.png",
    treatment: "raw-svg",
    concept: "Raw stencil-style composition designed for bold street poster wall impact.",
    promptRecipe:
      "Vertical 4:5 raw stencil street-poster composition. Background: gritty matte charcoal black (#141413) with dusty spray-paint mist and faint concrete wall grain. Graphics: crisp stark-white cut-paper geometric blocks and bold electric acid-lime (#D6FF2A) stencil highlights layered diagonally. Typography: aggressive distressed stencil uppercase headline stamped tight across the center with tiny numeric serial stamps in the lower margin. Finish: raw underground exhibition flyer energy.",
    styleId: "film-grain-action",
  },
];
