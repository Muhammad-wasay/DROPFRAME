import type { PosterStarMap } from "./authStore";
import { IMPORTED_LIBRARY } from "./importedLibrary";
import {
  type CatalogCategory,
  POSTER_CATALOG,
  type PosterCatalogItem,
} from "./posterCatalog";
import type { PosterStyleId } from "./posterStyles";

export interface CommunityCreator {
  id: string;
  handle: string;
  name: string;
  role: string;
  city: string;
  bio: string;
  avatarBg: string;
  avatarInitials: string;
  verified?: boolean;
  joinedAt: string;
}

export interface CommunityPoster {
  id: string;
  creatorId: string;
  title: string;
  subtitle: string;
  stamp: string;
  category: CatalogCategory;
  image: string;
  promptRecipe: string;
  styleId: PosterStyleId;
  baseStars: number;
  createdAt: string;
  isFeatured?: boolean;
}

const FIRST_NAMES = [
  "Aarav",
  "Ayesha",
  "Haruki",
  "Mina",
  "Mateo",
  "Zara",
  "Lucas",
  "Nadia",
  "Bilal",
  "Sofia",
  "Kenji",
  "Hana",
  "Tariq",
  "Elena",
  "Omar",
  "Sana",
  "Diego",
  "Yuki",
  "Hamza",
  "Chloe",
  "Faisal",
  "Jisoo",
  "Marco",
  "Amina",
  "Rayan",
  "Mei",
  "Noah",
  "Kira",
  "Usman",
  "Lina",
];

const LAST_NAMES = [
  "Qureshi",
  "Sato",
  "Raza",
  "Moreno",
  "Kim",
  "Lindqvist",
  "Siddiqui",
  "Vargas",
  "Tanaka",
  "Almeida",
  "Farooq",
  "Novak",
  "Hussain",
  "Park",
  "Bianchi",
  "Nadeem",
  "Kowalski",
  "Nakamura",
  "Malik",
  "Duarte",
];

const ROLES = [
  "Poster Art Director",
  "Type Designer",
  "Risograph Printmaker",
  "Visual Identity Designer",
  "Street Collage Artist",
  "Editorial Layout Designer",
  "Pixel & Y2K Illustrator",
  "Brutalist Graphic Designer",
  "Zine Maker",
  "Motion Poster Artist",
];

const CITIES = [
  "Karachi",
  "Lahore",
  "Tokyo",
  "Seoul",
  "London",
  "Berlin",
  "Islamabad",
  "New York",
  "Amsterdam",
  "Sao Paulo",
  "Milan",
  "Barcelona",
  "Toronto",
  "Osaka",
  "Lisbon",
];

const BIOS = [
  "Obsessed with bold Swiss grids, tactile ink grain, and raw poster contrast.",
  "Mixing street photography with heavy condensed display type and risograph tones.",
  "Crafting Y2K chrome graphics, pixel stickers, and late-night zine covers.",
  "Editorial minimalism meets brutalist geometry. Every poster starts on paper.",
  "Building loud graphic compositions with spot colors and analog xerox textures.",
  "Independent print designer sharing visual studies, cuts, and poster prompts.",
  "Exploring halftone portraits, die-cut badges, and kinetic type experiments.",
  "Turning everyday moments into high-contrast exhibition-grade poster drops.",
];

const AVATAR_SWATCHES = [
  "#E63B2E",
  "#1D4ED8",
  "#F4C430",
  "#0E5A5A",
  "#6B2CF5",
  "#EC4899",
  "#141412",
  "#FF5B1F",
  "#2F241C",
  "#0B2D7A",
];

function slugifyHandle(name: string, idx: number): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
  return idx < 20 ? base : `${base}_${(idx % 9) + 1}`;
}

function getInitials(name: string): string {
  const parts = name.split(/\s+/);
  return `${parts[0]?.[0] ?? "D"}${parts[1]?.[0] ?? "F"}`.toUpperCase();
}

// 120 unique realistic designer accounts (deterministic across reloads)
export const COMMUNITY_CREATORS: CommunityCreator[] = Array.from(
  { length: 120 },
  (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length] ?? "Creator";
    const last =
      LAST_NAMES[(Math.floor(i / FIRST_NAMES.length) * 5 + i * 3) % LAST_NAMES.length] ??
      "Studio";
    const fullName = `${first} ${last}`;
    const role = ROLES[(i * 7) % ROLES.length] ?? "Poster Art Director";
    const city = CITIES[(i * 11) % CITIES.length] ?? "Karachi";
    const bio = BIOS[(i * 3) % BIOS.length] ?? BIOS[0]!;
    const avatarBg = AVATAR_SWATCHES[i % AVATAR_SWATCHES.length] ?? "#1D4ED8";
    const month = String((i % 12) + 1).padStart(2, "0");
    const year = i % 3 === 0 ? "2024" : "2025";
    return {
      id: `cr_${i + 1}`,
      handle: slugifyHandle(fullName, i),
      name: fullName,
      role,
      city,
      bio,
      avatarBg,
      avatarInitials: getInitials(fullName),
      verified: i < 18,
      joinedAt: `${year}-${month}-15T10:00:00.000Z`,
    };
  }
);

const HIGH_STAR_IDS = new Set([
  "lib-new-1",
  "lib-new-2",
  "lib-new-3",
  "lib-new-4",
  "lib-new-5",
  "lib-new-6",
  "lib-new-7",
  "lib-clear-1",
  "lib-clear-3",
  "lib-special-2",
  "lib-special-3",
  "orig-swiss-built-noise",
  "orig-y2k-chrome-liquid",
  "orig-acid-visual-mind",
  "orig-soul-circle-invert",
  "orig-voxel-lift-mode",
]);

function computeBaseStars(id: string, idx: number): number {
  if (HIGH_STAR_IDS.has(id)) {
    return 240 + ((idx * 53) % 390);
  }
  return 28 + ((idx * 29) % 158);
}

// 60 curated community posters pulling from both original catalog + imported archive
const SOURCE_POSTERS: PosterCatalogItem[] = [
  ...IMPORTED_LIBRARY,
  ...POSTER_CATALOG,
];

export const COMMUNITY_POSTERS: CommunityPoster[] = SOURCE_POSTERS.map(
  (item, idx) => {
    // Concentrate standout posters among the first 24 creators so profiles feel rich
    const creatorPoolIndex =
      idx < 24 ? idx % 14 : (idx * 3 + 5) % COMMUNITY_CREATORS.length;
    const creator =
      COMMUNITY_CREATORS[creatorPoolIndex] ?? COMMUNITY_CREATORS[0]!;
    const day = String((idx % 28) + 1).padStart(2, "0");
    const month = String(((idx * 2) % 12) + 1).padStart(2, "0");
    return {
      id: `cmp_${item.id}`,
      creatorId: creator.id,
      title: item.title,
      subtitle: item.subtitle,
      stamp: item.stamp,
      category: item.category,
      image: item.image,
      promptRecipe: item.promptRecipe,
      styleId: item.styleId,
      baseStars: computeBaseStars(item.id, idx),
      createdAt: `2026-${month}-${day}T12:00:00.000Z`,
      isFeatured: HIGH_STAR_IDS.has(item.id) || idx < 8,
    };
  }
);

export function getCreatorById(id: string): CommunityCreator | undefined {
  return COMMUNITY_CREATORS.find((c) => c.id === id);
}

export function getCreatorByHandle(handle: string): CommunityCreator | undefined {
  const normalized = handle.replace(/^@/, "").trim().toLowerCase();
  return COMMUNITY_CREATORS.find((c) => c.handle.toLowerCase() === normalized);
}

export function getCreatorPosters(creatorId: string): CommunityPoster[] {
  return COMMUNITY_POSTERS.filter((p) => p.creatorId === creatorId);
}

export function getPosterEffectiveStars(
  posterId: string,
  baseStars: number,
  starMap: PosterStarMap
): { count: number; starred: boolean } {
  const entry = starMap[posterId];
  const starred = Boolean(entry?.starred);
  const count = baseStars + (starred ? 1 : 0);
  return { count, starred };
}

export function getCreatorTotalStars(
  creatorId: string,
  starMap: PosterStarMap
): number {
  return getCreatorPosters(creatorId).reduce((sum, poster) => {
    return (
      sum + getPosterEffectiveStars(poster.id, poster.baseStars, starMap).count
    );
  }, 0);
}

export function toPosterCatalogItem(poster: CommunityPoster): PosterCatalogItem {
  return {
    id: poster.id,
    title: poster.title,
    subtitle: poster.subtitle,
    stamp: poster.stamp,
    category: poster.category,
    image: poster.image,
    treatment: "raw-svg",
    concept: `${poster.category} drop crafted by ${getCreatorById(poster.creatorId)?.name ?? "DROPFRAME Creator"}.`,
    promptRecipe: poster.promptRecipe,
    styleId: poster.styleId,
  };
}
