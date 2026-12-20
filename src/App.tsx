import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AddDesignModal } from "./components/AddDesignModal";
import { AuthModal, type AuthSubmitResult } from "./components/AuthModal";
import { LoadingScreen } from "./components/LoadingScreen";
import { type AppView, Navbar, type SiteTheme } from "./components/Navbar";
import {
  type LocalUser,
  type PosterStarMap,
  type SavedPosterEntry,
  addCustomDesign,
  deleteCustomDesign,
  deleteSavedPosterFromLibrary,
  getCustomDesigns,
  getPosterStars,
  getSavedPosters,
  getStoredUser,
  savePosterStars,
  savePosterToLibrary,
  signInLocalUser,
  signOutLocalUser,
  togglePosterStarLocal,
} from "./lib/authStore";
import {
  COMMUNITY_POSTERS,
  getCreatorByHandle,
  getCreatorPosters,
  toPosterCatalogItem,
} from "./lib/communityData";
import {
  IMPORTED_LIBRARY,
  type LibraryPosterItem,
  libraryCategoryToThemeId,
} from "./lib/importedLibrary";
import { POSTER_CATALOG, type PosterCatalogItem } from "./lib/posterCatalog";
import {
  type PosterAspect,
  type PosterStyleId,
  getPosterStyle,
} from "./lib/posterStyles";
import type { ReferenceThemeId } from "./lib/referenceThemes";
import { supabase } from "./lib/supabase";
import type { EditorSeed } from "./pages/EditorPage";
import { LandingPage } from "./pages/LandingPage";

const CommunityPage = lazy(() =>
  import("./pages/CommunityPage").then((m) => ({ default: m.CommunityPage }))
);
const EditorPage = lazy(() =>
  import("./pages/EditorPage").then((m) => ({ default: m.EditorPage }))
);
const GeneratePage = lazy(() =>
  import("./pages/GeneratePage").then((m) => ({ default: m.GeneratePage }))
);
const LibraryPage = lazy(() =>
  import("./pages/LibraryPage").then((m) => ({ default: m.LibraryPage }))
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage }))
);
const PosterModal = lazy(() =>
  import("./components/PosterModal").then((m) => ({ default: m.PosterModal }))
);

interface SavedPosterRow {
  id: string;
  style_id: string;
  headline: string;
  aspect: string;
  preview_data_url: string;
  created_at: string;
}

function mapSupabaseUser(authUser: User): LocalUser {
  const email = authUser.email ?? "";
  const metaName =
    typeof authUser.user_metadata?.full_name === "string"
      ? authUser.user_metadata.full_name.trim()
      : "";
  return {
    id: authUser.id,
    name: metaName || email.split("@")[0] || "Creator",
    email,
    createdAt: authUser.created_at,
  };
}

function toAspect(value: string): PosterAspect {
  if (value === "2:3" || value === "1:1" || value === "4:5") return value;
  return "4:5";
}

function mapSavedPosterRow(row: SavedPosterRow): SavedPosterEntry {
  return {
    id: row.id,
    styleId: getPosterStyle(row.style_id).id,
    headline: row.headline,
    aspect: toAspect(row.aspect),
    previewDataUrl: row.preview_data_url,
    savedAt: row.created_at,
  };
}

function readRoute(): {
  view: AppView;
  styleId: PosterStyleId;
  creatorHandle: string | null;
} {
  if (typeof window === "undefined") {
    return {
      view: "landing",
      styleId: "film-grain-action",
      creatorHandle: null,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const styleId = getPosterStyle(params.get("style")).id;
  const path = window.location.pathname;
  if (path.endsWith("/community") || path.endsWith("/designers")) {
    return { view: "community", styleId, creatorHandle: null };
  }
  const profileMatch = /\/profile\/@?([^/]+)$/.exec(path);
  if (profileMatch && profileMatch[1]) {
    return {
      view: "profile",
      styleId,
      creatorHandle: decodeURIComponent(profileMatch[1]),
    };
  }
  if (path.endsWith("/library")) {
    return { view: "library", styleId, creatorHandle: null };
  }
  if (path.endsWith("/profile")) {
    return { view: "profile", styleId, creatorHandle: null };
  }
  if (path.endsWith("/generate")) {
    return { view: "generate", styleId, creatorHandle: null };
  }
  if (path.endsWith("/editor") || path.endsWith("/studio")) {
    return { view: "editor", styleId, creatorHandle: null };
  }
  return { view: "landing", styleId, creatorHandle: null };
}

const THEME_STORAGE_KEY = "dropframe_site_theme";

function readInitialTheme(): SiteTheme {
  if (typeof window === "undefined") return "paper";
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "coffee" ? "coffee" : "paper";
}

export function App() {
  const initial = readRoute();
  const [view, setView] = useState<AppView>(initial.view);
  const [viewedCreatorHandle, setViewedCreatorHandle] = useState<string | null>(
    initial.creatorHandle
  );
  const [siteTheme, setSiteTheme] = useState<SiteTheme>(() => readInitialTheme());
  const [editorSeed, setEditorSeed] = useState<EditorSeed>({
    styleId: initial.styleId,
  });
  const [generateSeed, setGenerateSeed] = useState<{
    themeId?: ReferenceThemeId;
    prompt?: string;
  }>({});

  useEffect(() => {
    document.documentElement.setAttribute("data-df-theme", siteTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, siteTheme);
  }, [siteTheme]);

  const [user, setUser] = useState<LocalUser | null>(() =>
    supabase ? null : getStoredUser()
  );
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "login" | "signup";
    pendingAction?: () => void;
  }>({ open: false, mode: "signup" });

  const [customDesigns, setCustomDesigns] = useState<PosterCatalogItem[]>(() =>
    getCustomDesigns(user?.id ?? null)
  );
  const [savedPosters, setSavedPosters] = useState<SavedPosterEntry[]>(() =>
    getSavedPosters(user?.id ?? null)
  );
  const [starMap, setStarMap] = useState<PosterStarMap>(() =>
    getPosterStars(user?.id ?? null)
  );

  // Sync per-account local caches whenever the active user switches or logs out
  useEffect(() => {
    const uid = user?.id ?? null;
    setCustomDesigns(getCustomDesigns(uid));
    if (!uid) {
      setSavedPosters([]);
    } else if (!supabase) {
      setSavedPosters(getSavedPosters(uid));
    }
    const localStars = getPosterStars(uid);
    setStarMap(localStars);

    let active = true;
    fetch("/api/stars")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.ok || !data?.stars) return;
        const remote = data.stars as Record<string, number>;
        setStarMap((prev) => {
          const merged: PosterStarMap = { ...prev };
          for (const [id, count] of Object.entries(remote)) {
            const safeCount = Math.max(0, Number(count) || 0);
            merged[id] = {
              count: safeCount,
              starred: prev[id]?.starred ?? false,
            };
          }
          savePosterStars(uid, merged);
          return merged;
        });
      })
      .catch(() => {
        // Offline / local fallback already loaded
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const getAuthHeaders = useCallback(async (): Promise<
    Record<string, string>
  > => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (supabase) {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }
    return headers;
  }, []);

  const handleToggleStar = (id: string) => {
    const uid = user?.id ?? null;
    const { map, nextStarred } = togglePosterStarLocal(uid, id);
    setStarMap(map);
    void fetch(`/api/posters/${encodeURIComponent(id)}/star`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta: nextStarred ? 1 : -1 }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.ok || typeof data.stars !== "number") return;
        setStarMap((prev) => {
          const updated: PosterStarMap = {
            ...prev,
            [id]: {
              count: Math.max(0, data.stars),
              starred: prev[id]?.starred ?? nextStarred,
            },
          };
          savePosterStars(uid, updated);
          return updated;
        });
      })
      .catch(() => {
        // Local optimistic update remains persisted
      });
  };

  const [activePoster, setActivePoster] = useState<PosterCatalogItem | null>(
    null
  );
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !new URLSearchParams(window.location.search).has("noloader");
  });

  const allPosters = [...customDesigns, ...POSTER_CATALOG];
  const loaderPosters = [
    "/posters/film-grain-action.jpg",
    "/posters/swiss-built-noise.svg",
    "/posters/y2k-bubblegum-pop.svg",
    "/posters/pop-comic-boom.svg",
    "/posters/y2k-chrome-liquid.svg",
  ];
  const preloadSources = allPosters.slice(0, 12).map((p) => p.image);

  const fetchRemoteSavedPosters = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("saved_posters")
      .select("id, style_id, headline, aspect, preview_data_url, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(12);
    if (!error && Array.isArray(data)) {
      setSavedPosters((data as SavedPosterRow[]).map(mapSavedPosterRow));
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user;
      if (sessionUser) {
        const mapped = mapSupabaseUser(sessionUser);
        setUser(mapped);
        void fetchRemoteSavedPosters(mapped.id);
      } else {
        setUser(null);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        const sessionUser = session?.user;
        if (sessionUser) {
          const mapped = mapSupabaseUser(sessionUser);
          setUser(mapped);
          void fetchRemoteSavedPosters(mapped.id);
        } else {
          setUser(null);
          setSavedPosters([]);
          setCustomDesigns([]);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [fetchRemoteSavedPosters]);

  useEffect(() => {
    const onPopState = () => {
      const next = readRoute();
      setView(next.view);
      setViewedCreatorHandle(next.creatorHandle);
      setEditorSeed({ styleId: next.styleId });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const requireAuth = (action: () => void) => {
    if (user) {
      action();
      return;
    }
    setAuthModal({ open: true, mode: "signup", pendingAction: action });
  };

  const navigateHome = () => {
    setViewedCreatorHandle(null);
    window.history.pushState({}, "", "/");
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCommunity = () => {
    setViewedCreatorHandle(null);
    window.history.pushState({}, "", "/community");
    setView("community");
    window.scrollTo({ top: 0 });
  };

  const openLibrary = () => {
    setViewedCreatorHandle(null);
    window.history.pushState({}, "", "/library");
    setView("library");
    window.scrollTo({ top: 0 });
  };

  const openProfile = () => {
    setViewedCreatorHandle(null);
    window.history.pushState({}, "", "/profile");
    setView("profile");
    window.scrollTo({ top: 0 });
  };

  const openCreatorProfile = (handle: string) => {
    const clean = handle.replace(/^@/, "").trim();
    setViewedCreatorHandle(clean);
    window.history.pushState({}, "", `/profile/@${encodeURIComponent(clean)}`);
    setView("profile");
    window.scrollTo({ top: 0 });
  };

  const openGenerate = (seed?: {
    themeId?: ReferenceThemeId;
    prompt?: string;
  }) => {
    requireAuth(() => {
      if (seed) {
        setGenerateSeed(seed);
      }
      window.history.pushState({}, "", "/generate");
      setView("generate");
      window.scrollTo({ top: 0 });
    });
  };

  const handleUseLibraryAsReference = (poster: LibraryPosterItem) => {
    openGenerate({
      themeId: libraryCategoryToThemeId(poster.libraryCategory),
      prompt: poster.promptRecipe,
    });
  };

  const openEditorFromSeed = (seed: EditorSeed) => {
    requireAuth(() => {
      const valid = getPosterStyle(seed.styleId).id;
      window.history.pushState({}, "", `/editor?style=${valid}`);
      setEditorSeed({ ...seed, styleId: valid });
      setView("editor");
      window.scrollTo({ top: 0 });
    });
  };

  const openEditorFromCatalog = (poster: PosterCatalogItem) => {
    setActivePoster(null);
    openEditorFromSeed({
      styleId: poster.styleId,
      imageSrc: poster.image,
      headline: poster.title,
      subline: poster.subtitle,
      stamp: poster.stamp,
      disableOverlayByDefault:
        poster.treatment === "raw-svg" || Boolean(poster.isUserAdded),
    });
  };

  const handleStepPoster = (direction: -1 | 1) => {
    if (!activePoster) return;
    const isCommunityItem = COMMUNITY_POSTERS.some(
      (p) => p.id === activePoster.id
    );
    const isLibraryItem = IMPORTED_LIBRARY.some((p) => p.id === activePoster.id);
    const pool = isCommunityItem
      ? COMMUNITY_POSTERS.map(toPosterCatalogItem)
      : isLibraryItem
        ? IMPORTED_LIBRARY
        : allPosters;
    if (pool.length === 0) return;
    const currentIndex = pool.findIndex((p) => p.id === activePoster.id);
    if (currentIndex < 0) return;
    const nextIndex = (currentIndex + direction + pool.length) % pool.length;
    setActivePoster(pool[nextIndex] ?? null);
  };

  const handleSubmitAuth = async ({
    mode,
    name,
    email,
    password,
  }: {
    mode: "login" | "signup";
    name: string;
    email: string;
    password: string;
  }): Promise<AuthSubmitResult> => {
    if (!supabase) {
      const nextUser = signInLocalUser(name, email);
      setUser(nextUser);
      const pending = authModal.pendingAction;
      setAuthModal({ open: false, mode: "signup" });
      if (pending) pending();
      return { ok: true };
    }

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) {
        return { ok: false, message: error.message };
      }
      if (data.session?.user) {
        const mapped = mapSupabaseUser(data.session.user);
        setUser(mapped);
        void fetchRemoteSavedPosters(mapped.id);
        const pending = authModal.pendingAction;
        setAuthModal({ open: false, mode: "signup" });
        if (pending) pending();
        return { ok: true };
      }
      return {
        ok: true,
        needsConfirmation: true,
        message:
          "Account created! Check your email to confirm it, then come back and log in.",
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    if (data.user) {
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      void fetchRemoteSavedPosters(mapped.id);
    }
    const pending = authModal.pendingAction;
    setAuthModal({ open: false, mode: "login" });
    if (pending) pending();
    return { ok: true };
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    signOutLocalUser();
    setUser(null);
    setSavedPosters([]);
    setCustomDesigns([]);
    setStarMap(getPosterStars(null));
    if (view !== "landing") navigateHome();
  };

  const handleUpdateUserName = (nextName: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, name: nextName };
      if (!supabase && typeof window !== "undefined") {
        window.localStorage.setItem("dropframe_user", JSON.stringify(updated));
      }
      return updated;
    });
  };

  const handleSavePoster = (entry: Omit<SavedPosterEntry, "id" | "savedAt">) => {
    if (!user) {
      requireAuth(() => {
        // Prompt user to sign in before saving drafts
      });
      return;
    }
    const uid = user.id;
    const syncToLocalApi = async (saved: SavedPosterEntry) => {
      try {
        const headers = await getAuthHeaders();
        await fetch("/api/posters", {
          method: "POST",
          headers,
          body: JSON.stringify({
            userId: uid,
            id: saved.id,
            styleId: saved.styleId,
            headline: saved.headline,
            aspect: saved.aspect,
            previewDataUrl: saved.previewDataUrl,
          }),
        });
      } catch {
        // Local storage already holds saved poster
      }
    };

    if (supabase) {
      void supabase
        .from("saved_posters")
        .insert({
          user_id: uid,
          style_id: entry.styleId,
          headline: entry.headline,
          aspect: entry.aspect,
          preview_data_url: entry.previewDataUrl,
        })
        .select("id, style_id, headline, aspect, preview_data_url, created_at")
        .single()
        .then(({ data, error }) => {
          if (!error && data) {
            const mapped = mapSavedPosterRow(data as SavedPosterRow);
            setSavedPosters((prev) => [mapped, ...prev].slice(0, 12));
            void syncToLocalApi(mapped);
          } else {
            const next = savePosterToLibrary(uid, entry);
            setSavedPosters(next);
            if (next[0]) void syncToLocalApi(next[0]);
          }
        });
      return;
    }
    const next = savePosterToLibrary(uid, entry);
    setSavedPosters(next);
    if (next[0]) void syncToLocalApi(next[0]);
  };

  const handleDeleteSavedPoster = (id: string) => {
    if (!user) return;
    const uid = user.id;
    setSavedPosters((prev) => prev.filter((item) => item.id !== id));
    deleteSavedPosterFromLibrary(uid, id);
    if (supabase) {
      void supabase
        .from("saved_posters")
        .delete()
        .eq("id", id)
        .eq("user_id", uid);
    }
    void getAuthHeaders().then((headers) =>
      fetch(
        `/api/posters/${encodeURIComponent(id)}?userId=${encodeURIComponent(uid)}`,
        { method: "DELETE", headers }
      ).catch(() => {
        // Already deleted locally
      })
    );
  };

  const handleDeleteCustomDesign = (id: string) => {
    if (!user) return;
    const next = deleteCustomDesign(user.id, id);
    setCustomDesigns(next);
  };

  const viewedCreator = viewedCreatorHandle
    ? getCreatorByHandle(viewedCreatorHandle) ?? null
    : null;
  const viewedCreatorPosters = viewedCreator
    ? getCreatorPosters(viewedCreator.id)
    : [];

  return (
    <div className="graph-paper-bg min-h-screen text-ink">
      {showLoader ? (
        <LoadingScreen
          posterSources={loaderPosters}
          preloadSources={preloadSources}
          onDone={() => setShowLoader(false)}
        />
      ) : null}

      <Navbar
        currentView={view}
        siteTheme={siteTheme}
        user={user}
        onChangeTheme={setSiteTheme}
        onNavigateHome={navigateHome}
        onOpenCommunity={openCommunity}
        onOpenLibrary={openLibrary}
        onOpenGenerate={() => openGenerate()}
        onOpenEditor={() => openEditorFromSeed({ styleId: editorSeed.styleId })}
        onOpenProfile={openProfile}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onLogout={() => {
          void handleLogout();
        }}
      />

      {view === "landing" ? (
        <LandingPage
          posters={allPosters}
          siteTheme={siteTheme}
          isAuthenticated={Boolean(user)}
          onSelectPoster={(poster) => setActivePoster(poster)}
          onOpenStudio={(id) =>
            id ? openEditorFromSeed({ styleId: id }) : openGenerate()
          }
          onOpenCommunity={openCommunity}
          onOpenAddDesign={() => requireAuth(() => setAddModalOpen(true))}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        />
      ) : null}

      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-rule-2 bg-paper-2 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink-2">
              Loading Studio…
            </span>
          </div>
        }
      >
        {view === "community" ? (
          <CommunityPage
            user={user}
            customDesigns={customDesigns}
            starMap={starMap}
            onToggleStar={handleToggleStar}
            onViewCreator={openCreatorProfile}
            onViewOwnProfile={openProfile}
            onSelectPoster={(poster) => setActivePoster(poster)}
            onOpenInEditor={openEditorFromCatalog}
            onOpenAddDesign={() => requireAuth(() => setAddModalOpen(true))}
          />
        ) : null}

        {view === "library" ? (
          <LibraryPage
            onSelectPoster={(poster) => setActivePoster(poster)}
            onUseAsReference={handleUseLibraryAsReference}
            onOpenInEditor={openEditorFromCatalog}
          />
        ) : null}

        {view === "generate" ? (
          <GeneratePage
            initialThemeId={generateSeed.themeId}
            initialPrompt={generateSeed.prompt}
            onProceedToEditor={(payload) =>
              openEditorFromSeed({
                styleId: payload.styleId,
                imageSrc: payload.imageSrc,
                headline: payload.headline,
                subline: payload.subline,
                isCutout: payload.isCutout,
                composedLayers: payload.composedLayers,
                composedBgHex: payload.composedBgHex,
              })
            }
          />
        ) : null}

        {view === "editor" ? (
          <EditorPage
            seed={editorSeed}
            onBackToGenerate={() => openGenerate()}
            onSavePoster={handleSavePoster}
          />
        ) : null}

        {view === "profile" ? (
          <ProfilePage
            user={user}
            savedPosters={savedPosters}
            customDesigns={customDesigns}
            starMap={starMap}
            viewedCreator={viewedCreator}
            viewedCreatorPosters={viewedCreatorPosters}
            onBackToCommunity={openCommunity}
            onToggleStar={handleToggleStar}
            onUpdateUserName={handleUpdateUserName}
            onEditSavedPoster={(entry) =>
              openEditorFromSeed({
                styleId: entry.styleId,
                imageSrc: entry.previewDataUrl,
                headline: entry.headline,
                disableOverlayByDefault: true,
              })
            }
            onDeleteSavedPoster={handleDeleteSavedPoster}
            onDeleteCustomDesign={handleDeleteCustomDesign}
            onSelectCustomDesign={(item) => setActivePoster(item)}
            onEditCustomDesign={openEditorFromCatalog}
            onOpenAddDesign={() => requireAuth(() => setAddModalOpen(true))}
            onOpenGenerate={() => openGenerate()}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onLogout={() => {
              void handleLogout();
            }}
          />
        ) : null}

        {activePoster ? (
          <PosterModal
            poster={activePoster}
            onClose={() => setActivePoster(null)}
            onStep={handleStepPoster}
            onEditInStudio={openEditorFromCatalog}
            onUsePrompt={(poster) => {
              setActivePoster(null);
              const libMatch = IMPORTED_LIBRARY.find((p) => p.id === poster.id);
              openGenerate({
                themeId: libMatch
                  ? libraryCategoryToThemeId(libMatch.libraryCategory)
                  : undefined,
                prompt: poster.promptRecipe,
              });
            }}
          />
        ) : null}
      </Suspense>

      <AddDesignModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={(item) => {
          if (!user) {
            requireAuth(() => setAddModalOpen(true));
            return;
          }
          const next = addCustomDesign(user.id, item);
          setCustomDesigns(next);
        }}
      />

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onSubmitAuth={handleSubmitAuth}
      />
    </div>
  );
}

export default App;
