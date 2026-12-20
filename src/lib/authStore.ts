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
const LIBRARY_PREFIX = "dropframe_saved_posters_";
const CUSTOM_DESIGNS_PREFIX = "dropframe_custom_designs_";
const PROFILE_META_PREFIX = "dropframe_profile_meta_";
const STARS_PREFIX = "dropframe_poster_stars_";

const SAFE_IMAGE_DATA_URL_RE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

export function isSafeImageDataUrl(value: string): boolean {
  return SAFE_IMAGE_DATA_URL_RE.test(value);
}

function scopeKey(prefix: string, userId: string): string {
  return `${prefix}${userId}`;
}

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
  const cleanEmail = email.trim().toLowerCase();
  const user: LocalUser = {
    id: `usr_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`,
    name: name.trim() || cleanEmail.split("@")[0] || "Creator",
    email: cleanEmail,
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

export function getSavedPosters(userId: string | null): SavedPosterEntry[] {
  if (typeof window === "undefined" || !userId) return [];
  const raw = window.localStorage.getItem(scopeKey(LIBRARY_PREFIX, userId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPosterEntry[]) : [];
  } catch {
    return [];
  }
}

export function savePosterToLibrary(
  userId: string,
  entry: Omit<SavedPosterEntry, "id" | "savedAt">
): SavedPosterEntry[] {
  if (!userId) return [];
  const next: SavedPosterEntry = {
    ...entry,
    id: `pst_${Date.now()}`,
    savedAt: new Date().toISOString(),
  };
  const updated = [next, ...getSavedPosters(userId)].slice(0, 12);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        scopeKey(LIBRARY_PREFIX, userId),
        JSON.stringify(updated)
      );
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function deleteSavedPosterFromLibrary(
  userId: string,
  id: string
): SavedPosterEntry[] {
  if (!userId) return [];
  const updated = getSavedPosters(userId).filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        scopeKey(LIBRARY_PREFIX, userId),
        JSON.stringify(updated)
      );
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
  const raw = window.localStorage.getItem(
    scopeKey(PROFILE_META_PREFIX, userId)
  );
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
        typeof parsed.avatarUrl === "string" &&
        isSafeImageDataUrl(parsed.avatarUrl)
          ? parsed.avatarUrl
          : undefined,
      bannerUrl:
        typeof parsed.bannerUrl === "string" &&
        isSafeImageDataUrl(parsed.bannerUrl)
          ? parsed.bannerUrl
          : undefined,
    };
  } catch {
    return fallback;
  }
}

export function saveProfileMeta(userId: string, meta: UserProfileMeta): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.setItem(
      scopeKey(PROFILE_META_PREFIX, userId),
      JSON.stringify(meta)
    );
  } catch {
    // Ignore quota exceeded silently
  }
}

export function getCustomDesigns(userId: string | null): PosterCatalogItem[] {
  if (typeof window === "undefined" || !userId) return [];
  const raw = window.localStorage.getItem(
    scopeKey(CUSTOM_DESIGNS_PREFIX, userId)
  );
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PosterCatalogItem[]) : [];
  } catch {
    return [];
  }
}

export function addCustomDesign(
  userId: string,
  item: PosterCatalogItem
): PosterCatalogItem[] {
  if (!userId) return [];
  const updated = [item, ...getCustomDesigns(userId)].slice(0, 24);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        scopeKey(CUSTOM_DESIGNS_PREFIX, userId),
        JSON.stringify(updated)
      );
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function deleteCustomDesign(
  userId: string,
  id: string
): PosterCatalogItem[] {
  if (!userId) return [];
  const updated = getCustomDesigns(userId).filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        scopeKey(CUSTOM_DESIGNS_PREFIX, userId),
        JSON.stringify(updated)
      );
    } catch {
      // Ignore quota exceeded silently
    }
  }
  return updated;
}

export function getPosterStars(userId: string | null = null): PosterStarMap {
  if (typeof window === "undefined") return {};
  const key = scopeKey(STARS_PREFIX, userId ?? "guest");
  const raw = window.localStorage.getItem(key);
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

export function savePosterStars(
  userId: string | null,
  map: PosterStarMap
): void {
  if (typeof window === "undefined") return;
  const key = scopeKey(STARS_PREFIX, userId ?? "guest");
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore quota exceeded silently
  }
}

export function togglePosterStarLocal(
  userId: string | null,
  id: string
): {
  map: PosterStarMap;
  nextStarred: boolean;
  count: number;
} {
  const currentMap = getPosterStars(userId);
  const prev = currentMap[id] ?? { count: 0, starred: false };
  const nextStarred = !prev.starred;
  const count = Math.max(0, prev.count + (nextStarred ? 1 : -1));
  const map: PosterStarMap = {
    ...currentMap,
    [id]: { count, starred: nextStarred },
  };
  savePosterStars(userId, map);
  return { map, nextStarred, count };
}
