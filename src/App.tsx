import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { AddDesignModal } from "./components/AddDesignModal";
import { AuthModal, type AuthSubmitResult } from "./components/AuthModal";
import { LoadingScreen } from "./components/LoadingScreen";
import { type AppView, Navbar } from "./components/Navbar";
import { PosterModal } from "./components/PosterModal";
import {
  type LocalUser,
  type SavedPosterEntry,
  addCustomDesign,
  getCustomDesigns,
  getSavedPosters,
  getStoredUser,
  savePosterToLibrary,
  signInLocalUser,
  signOutLocalUser,
} from "./lib/authStore";
import { POSTER_CATALOG, type PosterCatalogItem } from "./lib/posterCatalog";
import {
  type PosterAspect,
  type PosterStyleId,
  getPosterStyle,
} from "./lib/posterStyles";
import { supabase } from "./lib/supabase";
import { EditorPage, type EditorSeed } from "./pages/EditorPage";
import { GeneratePage } from "./pages/GeneratePage";
import { LandingPage } from "./pages/LandingPage";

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

function readRoute(): { view: AppView; styleId: PosterStyleId } {
  if (typeof window === "undefined") {
    return { view: "landing", styleId: "film-grain-action" };
  }
  const params = new URLSearchParams(window.location.search);
  const styleId = getPosterStyle(params.get("style")).id;
  if (window.location.pathname.endsWith("/generate")) {
    return { view: "generate", styleId };
  }
  if (
    window.location.pathname.endsWith("/editor") ||
    window.location.pathname.endsWith("/studio")
  ) {
    return { view: "editor", styleId };
  }
  return { view: "landing", styleId };
}

export function App() {
  const initial = readRoute();
  const [view, setView] = useState<AppView>(initial.view);
  const [editorSeed, setEditorSeed] = useState<EditorSeed>({
    styleId: initial.styleId,
  });

  const [user, setUser] = useState<LocalUser | null>(() =>
    supabase ? null : getStoredUser()
  );
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "login" | "signup";
    pendingAction?: () => void;
  }>({ open: false, mode: "signup" });

  const [customDesigns, setCustomDesigns] = useState<PosterCatalogItem[]>(() =>
    getCustomDesigns()
  );
  const [savedPosters, setSavedPosters] = useState<SavedPosterEntry[]>(() =>
    getSavedPosters()
  );
  void savedPosters;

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
          setSavedPosters(getSavedPosters());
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
    window.history.pushState({}, "", "/");
    setView("landing");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateSection = (sectionId: string) => {
    if (view !== "landing") {
      window.history.pushState({}, "", `/#${sectionId}`);
      setView("landing");
      window.setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const openGenerate = () => {
    requireAuth(() => {
      window.history.pushState({}, "", "/generate");
      setView("generate");
      window.scrollTo({ top: 0 });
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
    if (!activePoster || allPosters.length === 0) return;
    const currentIndex = allPosters.findIndex((p) => p.id === activePoster.id);
    if (currentIndex < 0) return;
    const nextIndex =
      (currentIndex + direction + allPosters.length) % allPosters.length;
    setActivePoster(allPosters[nextIndex] ?? null);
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
    setSavedPosters(getSavedPosters());
    if (view !== "landing") navigateHome();
  };

  const handleSavePoster = (entry: Omit<SavedPosterEntry, "id" | "savedAt">) => {
    if (supabase && user) {
      void supabase
        .from("saved_posters")
        .insert({
          user_id: user.id,
          style_id: entry.styleId,
          headline: entry.headline,
          aspect: entry.aspect,
          preview_data_url: entry.previewDataUrl,
        })
        .select("id, style_id, headline, aspect, preview_data_url, created_at")
        .single()
        .then(({ data, error }) => {
          if (!error && data) {
            setSavedPosters((prev) => [
              mapSavedPosterRow(data as SavedPosterRow),
              ...prev,
            ].slice(0, 12));
          } else {
            const next = savePosterToLibrary(entry);
            setSavedPosters(next);
          }
        });
      return;
    }
    const next = savePosterToLibrary(entry);
    setSavedPosters(next);
  };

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
        user={user}
        onNavigateHome={navigateHome}
        onNavigateSection={navigateSection}
        onOpenGenerate={openGenerate}
        onOpenEditor={() => openEditorFromSeed({ styleId: editorSeed.styleId })}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        onLogout={() => {
          void handleLogout();
        }}
      />

      {view === "landing" ? (
        <LandingPage
          posters={allPosters}
          isAuthenticated={Boolean(user)}
          onSelectPoster={(poster) => setActivePoster(poster)}
          onOpenStudio={(id) =>
            id ? openEditorFromSeed({ styleId: id }) : openGenerate()
          }
          onOpenAddDesign={() => requireAuth(() => setAddModalOpen(true))}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        />
      ) : null}

      {view === "generate" ? (
        <GeneratePage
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
          onBackToGenerate={openGenerate}
          onSavePoster={handleSavePoster}
        />
      ) : null}

      <PosterModal
        poster={activePoster}
        onClose={() => setActivePoster(null)}
        onStep={handleStepPoster}
        onEditInStudio={openEditorFromCatalog}
      />

      <AddDesignModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={(item) => {
          const next = addCustomDesign(item);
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
