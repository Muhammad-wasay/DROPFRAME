import { useEffect, useState } from "react";
import { AddDesignModal } from "./components/AddDesignModal";
import { Navbar } from "./components/Navbar";
import { PosterModal } from "./components/PosterModal";
import {
  type SavedPosterEntry,
  addCustomDesign,
  getCustomDesigns,
  getSavedPosters,
  savePosterToLibrary,
} from "./lib/authStore";
import { POSTER_CATALOG, type PosterCatalogItem } from "./lib/posterCatalog";
import { type PosterStyleId, getPosterStyle } from "./lib/posterStyles";
import { LandingPage } from "./pages/LandingPage";
import { StudioPage, type StudioSeed } from "./pages/StudioPage";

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
  const [studioSeed, setStudioSeed] = useState<StudioSeed>({
    styleId: initial.styleId,
  });

  const [customDesigns, setCustomDesigns] = useState<PosterCatalogItem[]>(() =>
    getCustomDesigns()
  );
  const [savedPosters, setSavedPosters] = useState<SavedPosterEntry[]>(() =>
    getSavedPosters()
  );

  const [activePoster, setActivePoster] = useState<PosterCatalogItem | null>(
    null
  );
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);

  const allPosters = [...customDesigns, ...POSTER_CATALOG];

  useEffect(() => {
    const onPopState = () => {
      const next = readRoute();
      setView(next.view);
      setStudioSeed({ styleId: next.styleId });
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

  const openStudioFromStyle = (styleId: PosterStyleId = studioSeed.styleId) => {
    const valid = getPosterStyle(styleId).id;
    window.history.pushState({}, "", `/studio?style=${valid}`);
    setStudioSeed({ styleId: valid });
    setView("studio");
    window.scrollTo({ top: 0 });
  };

  const openStudioFromCatalog = (poster: PosterCatalogItem) => {
    setActivePoster(null);
    window.history.pushState({}, "", `/studio?style=${poster.styleId}`);
    setStudioSeed({
      styleId: poster.styleId,
      imageSrc: poster.image,
      headline: poster.title,
      subline: poster.subtitle,
      stamp: poster.stamp,
      disableOverlayByDefault:
        poster.treatment === "raw-svg" || Boolean(poster.isUserAdded),
    });
    setView("studio");
    window.scrollTo({ top: 0 });
  };

  const handleStepPoster = (direction: -1 | 1) => {
    if (!activePoster || allPosters.length === 0) return;
    const currentIndex = allPosters.findIndex((p) => p.id === activePoster.id);
    if (currentIndex < 0) return;
    const nextIndex =
      (currentIndex + direction + allPosters.length) % allPosters.length;
    setActivePoster(allPosters[nextIndex] ?? null);
  };

  return (
    <div className="graph-paper-bg min-h-screen text-ink">
      <Navbar
        currentView={view}
        onNavigateHome={navigateHome}
        onNavigateSection={navigateSection}
        onOpenStudio={() => openStudioFromStyle()}
        onOpenAddDesign={() => setAddModalOpen(true)}
      />

      {view === "landing" ? (
        <LandingPage
          posters={allPosters}
          savedPosters={savedPosters}
          onSelectPoster={(poster) => setActivePoster(poster)}
          onOpenStudio={(id) => openStudioFromStyle(id)}
          onOpenAddDesign={() => setAddModalOpen(true)}
        />
      ) : (
        <StudioPage
          seed={studioSeed}
          onBackHome={navigateHome}
          onSavePoster={(entry) => {
            const next = savePosterToLibrary(entry);
            setSavedPosters(next);
          }}
        />
      )}

      <PosterModal
        poster={activePoster}
        onClose={() => setActivePoster(null)}
        onStep={handleStepPoster}
        onEditInStudio={openStudioFromCatalog}
      />

      <AddDesignModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAdd={(item) => {
          const next = addCustomDesign(item);
          setCustomDesigns(next);
        }}
      />
    </div>
  );
}

export default App;
