import type { PosterCatalogItem } from "./posterCatalog";
import type { PosterAspect, PosterStyleId } from "./posterStyles";

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SavedPosterEntry {
  id: string;
  styleId: PosterStyleId;
  headline: string;
  aspect: PosterAspect;
  previewDataUrl: string;
  savedAt: string;
}

export interface UserProfileMeta {
  bio: string;
  role: string;
  website: string;
  avatarUrl?: string;
  bannerUrl?: string;
}

export type PosterStarMap = Record<string, { count: number; starred: boolean }>;

const USER_KEY = "dropframe_user";
const LIBRARY_KEY = "dropframe_saved_posters";
const CUSTOM_DESIGNS_KEY = "dropframe_custom_designs";
const PROFILE_META_PREFIX = "dropframe_profile_meta_";
const STARS_KEY = "dropframe_poster_stars";

export function getStoredUser(): LocalUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LocalUser;
  } catch {
    return null;
  }
}

export function signInLocalUser(name: string, email: string): LocalUser {
  const user: LocalUser = {
    id: `usr_${Date.now()}`,
    name: name.trim() || email.split("@")[0] || "Creator",
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  return user;
}

export function signOutLocalUser(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(USER_KEY);
  }
}

export function getSavedPosters(): SavedPosterEntry[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(LIBRARY_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPosterEntry[]) : [];
  } catch {
    return [];
  }
}

export function savePosterToLibrary(
  entry: Omit<SavedPosterEntry, "id" | "savedAt">
): SavedPosterEntry[] {
  const next: SavedPosterEntry = {
    ...entry,
    id: `pst_${Date.now()}`,
    savedAt: new Date().toISOString(),
  };
  const updated = [next, ...getSavedPosters()].slice(0, 8);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function deleteSavedPosterFromLibrary(id: string): SavedPosterEntry[] {
  const updated = getSavedPosters().filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LIBRARY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function getProfileMeta(userId: string): UserProfileMeta {
  const fallback: UserProfileMeta = {
    bio: "Exploring bold typography, analog textures, and viral poster blueprints.",
    role: "Poster Art Director",
    website: "",
  };
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(`${PROFILE_META_PREFIX}${userId}`);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<UserProfileMeta>;
    return {
      bio: typeof parsed.bio === "string" ? parsed.bio : fallback.bio,
      role:
        typeof parsed.role === "string" && parsed.role.trim()
          ? parsed.role
          : fallback.role,
      website: typeof parsed.website === "string" ? parsed.website : "",
      avatarUrl:
        typeof parsed.avatarUrl === "string" ? parsed.avatarUrl : undefined,
      bannerUrl:
        typeof parsed.bannerUrl === "string" ? parsed.bannerUrl : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveProfileMeta(userId: string, meta: UserProfileMeta): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${PROFILE_META_PREFIX}${userId}`,
      JSON.stringify(meta)
    );
  } catch {
    // Ignore quota exceeded silently
  }
}

export function getCustomDesigns(): PosterCatalogItem[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(CUSTOM_DESIGNS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PosterCatalogItem[]) : [];
  } catch {
    return [];
  }
}

export function addCustomDesign(
  item: PosterCatalogItem
): PosterCatalogItem[] {
  const updated = [item, ...getCustomDesigns()].slice(0, 24);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CUSTOM_DESIGNS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function getPosterStars(): PosterStarMap {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(STARS_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as PosterStarMap)
      : {};
  } catch {
    return {};
  }
}

export function savePosterStars(map: PosterStarMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STARS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota exceeded silently
  }
}

export function togglePosterStarLocal(id: string): {
  map: PosterStarMap;
  nextStarred: boolean;
  count: number;
} {
  const currentMap = getPosterStars();
  const prev = currentMap[id] ?? { count: 0, starred: false };
  const nextStarred = !prev.starred;
  const count = Math.max(0, prev.count + (nextStarred ? 1 : -1));
  const map: PosterStarMap = {
    ...currentMap,
    [id]: { count, starred: nextStarred },
  };
  savePosterStars(map);
  return { map, nextStarred, count };
}
