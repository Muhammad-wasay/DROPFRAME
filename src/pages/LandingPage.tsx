import { useState } from "react";
import { ArrowUpRight, Layers, Sparkles, SlidersHorizontal } from "lucide-react";
import { BubbleLogo } from "../components/BubbleLogo";
import { BubbleWordmark } from "../components/BubbleWordmark";
import type { SavedPosterEntry } from "../lib/authStore";
import {
  POSTER_STYLES,
  type PosterCategory,
  type PosterStyleId,
} from "../lib/posterStyles";

interface LandingPageProps {
  savedPosters: SavedPosterEntry[];
  onOpenStudio: (styleId?: PosterStyleId) => void;
}

const CATEGORIES: Array<"All" | PosterCategory> = [
  "All",
  "Editorial",
  "Street",
  "Print",
  "Digital",
];

const HERO_FEATURE_IDS: PosterStyleId[] = [
  "film-grain-action",
  "die-cut-sticker",
  "y2k-pixel-pop",
  "editorial-minimal",
];

export function LandingPage({ savedPosters, onOpenStudio }: LandingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | PosterCategory
  >("All");

  const heroStyles = HERO_FEATURE_IDS.map((id) =>
    POSTER_STYLES.find((s) => s.id === id)
  ).filter((s): s is NonNullable<typeof s> => Boolean(s));

  const visibleStyles =
    selectedCategory === "All"
      ? POSTER_STYLES
      : POSTER_STYLES.filter((s) => s.category === selectedCategory);

  const scrollToExplore = () => {
    const el = document.getElementById("explore");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-rule-2 bg-paper-2 px-4 py-1.5 text-xs font-medium text-ink-2 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Interactive Poster Direction Studio
          </span>

          <div className="mt-8">
            <BubbleWordmark />
          </div>

          <p className="mt-7 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
            Browse curated editorial aesthetics, drop in your photo or simple
            prompt, customize typography live, and export crisp print-ready PNGs.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenStudio("film-grain-action")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-ink px-6 py-3 text-sm font-semibold text-paper-2 shadow-sm transition-colors hover:bg-accent whitespace-nowrap"
            >
              Open Studio
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scrollToExplore}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-rule-2 bg-paper-2 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
            >
              Explore styles
            </button>
          </div>
        </div>

        {/* Spacious 4-Poster Hero Strip */}
        <div className="mt-16 grid grid-cols-2 gap-5 lg:grid-cols-4 lg:gap-8">
          {heroStyles.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => onOpenStudio(style.id)}
              className="group cursor-pointer rounded-lg border border-rule bg-paper-2 p-2.5 text-left shadow-sm transition-transform duration-200 hover:-translate-y-1.5 hover:border-ink"
            >
              <div className="overflow-hidden rounded-sm bg-paper-3">
                <img
                  src={style.sampleImage}
                  alt={`${style.name} curated poster direction`}
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <span className="text-sm font-semibold text-ink">
                  {style.name}
                </span>
                <span className="rounded-sm bg-paper-3 px-2 py-0.5 text-xs font-medium text-ink-2">
                  {style.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Explore Gallery Section */}
      <section
        id="explore"
        className="border-t border-rule bg-paper-2/60 py-20 lg:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Curated Style Directions
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-2 sm:text-base">
                Pick any visual language below. Each blueprint locks lighting,
                paper framing, and crisp editorial typography inside Studio.
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter poster styles"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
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
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {visibleStyles.map((style) => (
              <article
                key={style.id}
                className="flex flex-col rounded-lg border border-rule bg-paper-2 p-3 shadow-xs transition-transform duration-200 hover:-translate-y-1 hover:border-rule-2 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onOpenStudio(style.id)}
                  className="group cursor-pointer text-left"
                >
                  <div className="overflow-hidden rounded-sm bg-paper-3">
                    <img
                      src={style.sampleImage}
                      alt={`${style.name} poster specimen`}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </div>
                  <div className="mt-4 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-ink">
                        {style.name}
                      </h3>
                      <span className="rounded-sm border border-rule bg-paper px-2 py-0.5 text-xs font-medium text-ink-2">
                        {style.category}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-snug text-ink-2">
                      {style.tagline}
                    </p>
                  </div>
                </button>
                <div className="mt-4 border-t border-rule pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenStudio(style.id)}
                    className="inline-flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
                  >
                    Use this direction
                    <ArrowUpRight className="h-4 w-4 text-accent" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {savedPosters.length > 0 ? (
            <div className="mt-16 border-t border-rule pt-12">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-ink">
                  Saved in this browser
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

      {/* How It Works Section */}
      <section id="how-it-works" className="border-t border-rule py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              How DROPFRAME works
            </h2>
            <p className="mt-2 text-sm text-ink-2 sm:text-base">
              Built for people with great taste who do not want complicated
              layer timelines.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-rule bg-paper-2 p-7 shadow-2xs">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-paper-3 text-ink">
                <Layers className="h-5 w-5" />
              </div>
              <p className="mt-5 text-xs font-semibold text-accent">
                Step 01
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-ink">
                Start from visual proof
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Choose an editorial, street, or archival direction instead of
                staring at a blank canvas or writing complex prompt syntax.
              </p>
            </div>

            <div className="rounded-lg border border-rule bg-paper-2 p-7 shadow-2xs">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-paper-3 text-ink">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="mt-5 text-xs font-semibold text-accent">
                Step 02
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-ink">
                Add your photo or scene
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Upload any portrait or product photo for instant layout framing,
                or connect a free Cloudflare FLUX worker to generate visuals.
              </p>
            </div>

            <div className="rounded-lg border border-rule bg-paper-2 p-7 shadow-2xs">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-paper-3 text-ink">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <p className="mt-5 text-xs font-semibold text-accent">
                Step 03
              </p>
              <h3 className="mt-1.5 text-lg font-bold text-ink">
                Refine type and export PNG
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                Edit crisp headline typography, pick an ink swatch, adjust paper
                grain, and download a clean high-resolution PNG poster.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-rule bg-paper-2/85 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BubbleLogo
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
          <p className="text-sm text-ink-2">
            Built for Banao Express. Clean visual poster direction on a light
            grid.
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
