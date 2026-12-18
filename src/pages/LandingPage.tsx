import { useState } from "react";
import { ArrowUpRight, Plus, Sparkles } from "lucide-react";
import { BubbleLogo } from "../components/BubbleLogo";
import { BubbleWordmark } from "../components/BubbleWordmark";
import { KineticPosterWall } from "../components/KineticPosterWall";
import { PosterSpecimen } from "../components/PosterSpecimen";
import type { SavedPosterEntry } from "../lib/authStore";
import {
  CATALOG_CATEGORIES,
  type CatalogCategory,
  type PosterCatalogItem,
} from "../lib/posterCatalog";
import type { PosterStyleId } from "../lib/posterStyles";

interface LandingPageProps {
  posters: PosterCatalogItem[];
  savedPosters: SavedPosterEntry[];
  onSelectPoster: (poster: PosterCatalogItem) => void;
  onOpenStudio: (styleId?: PosterStyleId) => void;
  onOpenAddDesign: () => void;
}

export function LandingPage({
  posters,
  savedPosters,
  onSelectPoster,
  onOpenStudio,
  onOpenAddDesign,
}: LandingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CatalogCategory
  >("All");

  const visiblePosters =
    selectedCategory === "All"
      ? posters
      : posters.filter((item) => item.category === selectedCategory);

  const scrollToShowcase = () => {
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-rule-2 bg-paper-2 px-4 py-1.5 text-xs font-medium text-ink-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            {posters.length} Curated Poster Concepts
          </span>

          <div className="mt-8">
            <BubbleWordmark />
          </div>

          <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
            Discover bold graphic poster directions you will not stumble into by
            accident. Pause any moving piece to inspect, customize inside
            Studio, or add your own design.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={scrollToShowcase}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-ink px-6 py-3 text-sm font-semibold text-paper-2 shadow-sm transition-colors hover:bg-accent whitespace-nowrap"
            >
              Explore Moving Wall
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio("film-grain-action")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-rule-2 bg-paper-2 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
            >
              Open Studio
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Kinetic 3-Row Moving Poster Stream */}
      <section
        id="showcase"
        className="border-t border-rule py-12 lg:py-16"
        aria-label="Kinetic poster stream"
      >
        <div className="mx-auto mb-5 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg font-bold text-ink sm:text-xl">
            Live Poster Wall
          </h2>
          <p className="text-xs font-medium text-ink-2 sm:text-sm">
            Hover any poster to pause motion. Click to open full preview.
          </p>
        </div>

        <KineticPosterWall posters={posters} onSelectPoster={onSelectPoster} />
      </section>

      {/* Filterable Poster Archive */}
      <section
        id="explore"
        className="border-t border-rule bg-paper-2/60 py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Full Poster Archive
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-2 sm:text-base">
                Browse Swiss manifestos, Risograph prints, Pop-Art grids, and
                streetwear covers, or pin your own poster right into the grid.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter posters by category"
              >
                {CATALOG_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "bg-ink text-paper-2"
                          : "border border-rule-2 bg-paper-2 text-ink-2 hover:text-ink"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={onOpenAddDesign}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-ink bg-sun px-4 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-accent hover:text-paper-2 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add Design
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {visiblePosters.map((poster) => (
              <article
                key={poster.id}
                className="flex flex-col rounded-lg border border-rule bg-paper-2 p-3 shadow-xs transition-transform duration-200 hover:-translate-y-1 hover:border-ink"
              >
                <button
                  type="button"
                  onClick={() => onSelectPoster(poster)}
                  className="cursor-pointer text-left"
                >
                  <PosterSpecimen poster={poster} variant="card" />
                  <div className="mt-4 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-base font-bold text-ink">
                        {poster.title}
                      </h3>
                      <span className="shrink-0 rounded-sm border border-rule bg-paper px-2 py-0.5 text-xs font-medium text-ink-2">
                        {poster.category}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-ink-2">
                      {poster.concept}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>

          {savedPosters.length > 0 ? (
            <div className="mt-16 border-t border-rule pt-12">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-ink">
                  Saved from Studio
                </h3>
                <span className="text-xs font-medium text-ink-2">
                  {savedPosters.length} saved
                </span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
                {savedPosters.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-rule bg-paper-2 p-2.5"
                  >
                    <img
                      src={item.previewDataUrl}
                      alt={item.headline}
                      className="aspect-[4/5] w-full rounded-sm object-cover"
                    />
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                      <span className="truncate text-xs font-semibold text-ink">
                        {item.headline}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenStudio(item.styleId)}
                        className="cursor-pointer text-xs font-semibold text-accent hover:underline whitespace-nowrap"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-rule bg-paper-2/85 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BubbleLogo
            showWordmark={true}
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          <p className="text-sm text-ink-2">
            Curated poster concepts and live print studio for Banao Express.
          </p>
          <button
            type="button"
            onClick={() => onOpenStudio("film-grain-action")}
            className="cursor-pointer rounded-md border border-rule-2 bg-paper px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
          >
            Launch Studio
          </button>
        </div>
      </footer>
    </main>
  );
}
