import { useEffect, useState } from "react";
import { AuthModal } from "./components/AuthModal";
import { Navbar } from "./components/Navbar";
import {
  type LocalUser,
  type SavedPosterEntry,
  getSavedPosters,
  getStoredUser,
  savePosterToLibrary,
  signInLocalUser,
  signOutLocalUser,
} from "./lib/authStore";
import { type PosterStyleId, getPosterStyle } from "./lib/posterStyles";
import { LandingPage } from "./pages/LandingPage";
import { StudioPage } from "./pages/StudioPage";

function readRoute(): { view: "landing" | "studio"; styleId: PosterStyleId } {
  if (typeof window === "undefined") {
    return { view: "landing", styleId: "film-grain-action" };
  }
  const params = new URLSearchParams(window.location.search);
  const styleId = getPosterStyle(params.get("style")).id;
  const view = window.location.pathname.endsWith("/studio")
    ? "studio"
    : "landing";
  return { view, styleId };
}

export function App() {
  const initial = readRoute();
  const [view, setView] = useState<"landing" | "studio">(initial.view);
  const [studioStyleId, setStudioStyleId] = useState<PosterStyleId>(
    initial.styleId
  );

  const [user, setUser] = useState<LocalUser | null>(() => getStoredUser());
  const [savedPosters, setSavedPosters] = useState<SavedPosterEntry[]>(() =>
    getSavedPosters()
  );
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");

  useEffect(() => {
    const onPopState = () => {
      const next = readRoute();
      setView(next.view);
      setStudioStyleId(next.styleId);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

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

  const openStudio = (styleId: PosterStyleId = studioStyleId) => {
    const valid = getPosterStyle(styleId).id;
    window.history.pushState({}, "", `/studio?style=${valid}`);
    setStudioStyleId(valid);
    setView("studio");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="graph-paper-bg min-h-screen text-ink">
      <Navbar
        currentView={view}
        user={user}
        onNavigateHome={navigateHome}
        onNavigateSection={navigateSection}
        onOpenStudio={() => openStudio(studioStyleId)}
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setAuthModalOpen(true);
        }}
        onSignOut={() => {
          signOutLocalUser();
          setUser(null);
        }}
      />

      {view === "landing" ? (
        <LandingPage savedPosters={savedPosters} onOpenStudio={openStudio} />
      ) : (
        <StudioPage
          initialStyleId={studioStyleId}
          onBackHome={navigateHome}
          onSavePoster={(entry) => {
            const next = savePosterToLibrary(entry);
            setSavedPosters(next);
          }}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onComplete={(name, email) => {
          const nextUser = signInLocalUser(name, email);
          setUser(nextUser);
        }}
      />
    </div>
  );
}

export default App;
