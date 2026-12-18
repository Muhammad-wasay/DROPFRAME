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

const USER_KEY = "dropframe_user";
const LIBRARY_KEY = "dropframe_saved_posters";
const CUSTOM_DESIGNS_KEY = "dropframe_custom_designs";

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
