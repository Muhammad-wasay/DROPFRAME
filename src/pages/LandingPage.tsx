import { useState } from "react";
import { ArrowUpRight, Lock, Plus, Sparkles } from "lucide-react";
import { BubbleLogo } from "../components/BubbleLogo";
import { KineticPosterWall } from "../components/KineticPosterWall";
import { PosterSpecimen } from "../components/PosterSpecimen";
import TechText from "../components/TechText";
import TextLoop from "../components/TextLoop";
import {
  CATALOG_CATEGORIES,
  type CatalogCategory,
  type PosterCatalogItem,
} from "../lib/posterCatalog";
import type { PosterStyleId } from "../lib/posterStyles";

interface LandingPageProps {
  posters: PosterCatalogItem[];
  isAuthenticated: boolean;
  onSelectPoster: (poster: PosterCatalogItem) => void;
  onOpenStudio: (styleId?: PosterStyleId) => void;
  onOpenAddDesign: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}

const GUEST_VISIBLE_COUNT = 8;

export function LandingPage({
  posters,
  isAuthenticated,
  onSelectPoster,
  onOpenStudio,
  onOpenAddDesign,
  onOpenAuth,
}: LandingPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | CatalogCategory
  >("All");

  const filteredPosters =
    selectedCategory === "All"
      ? posters
      : posters.filter((item) => item.category === selectedCategory);

  const isLockedForGuest =
    !isAuthenticated && filteredPosters.length > GUEST_VISIBLE_COUNT;
  const visiblePosters = isLockedForGuest
    ? filteredPosters.slice(0, GUEST_VISIBLE_COUNT)
    : filteredPosters;
  const lockedPreviewPosters = isLockedForGuest
    ? filteredPosters.slice(GUEST_VISIBLE_COUNT, GUEST_VISIBLE_COUNT + 4)
    : [];

  const scrollToShowcase = () => {
    document.getElementById("showcase")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="overflow-x-clip">
      {/* Hero Section — Clean Studio Desk with TechText & Organic S-Wave */}
      <section className="relative mx-auto max-w-7xl overflow-hidden px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-16">
        {/* Organic sweeping S-wave ribbon flowing bottom-left to top-right */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          {/* Tapered warm sun-yellow sweeping brush wave */}
          <path
            d="M -80 390 C 200 395, 360 210, 720 220 C 1060 230, 1210 110, 1520 55 L 1520 135 C 1220 190, 1060 305, 710 292 C 360 280, 190 430, -80 425 Z"
            fill="#F4C430"
            fillOpacity="0.26"
          />
          {/* Flowing vermilion accent curve */}
          <path
            d="M -60 402 C 210 385, 380 225, 735 236 C 1075 246, 1225 130, 1465 82"
            fill="none"
            stroke="#E63B2E"
            strokeWidth="3.5"
            strokeOpacity="0.48"
            strokeLinecap="round"
          />
          {/* Secondary delicate cobalt guide wave */}
          <path
            d="M -40 370 C 240 355, 420 195, 760 205 C 1090 214, 1245 96, 1490 46"
            fill="none"
            stroke="#1D4ED8"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            strokeOpacity="0.28"
          />
          {/* Expressive tapered arrow tip at top-right */}
          <path
            d="M 1402 68 L 1428 84 L 1408 106"
            fill="none"
            stroke="#E63B2E"
            strokeWidth="3.5"
            strokeOpacity="0.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 xl:grid-cols-12">
          {/* Left pinned poster column (xl only, never collides with text) */}
          <div
            aria-hidden="true"
            className="hidden flex-col items-start gap-5 xl:col-span-2 xl:flex"
          >
            {/* Hand-drawn curved arrow + mini crown doodle above left poster */}
            <div className="flex w-full items-end justify-between pl-2 pr-1 text-accent">
              <svg width="34" height="28" viewBox="0 0 34 28" fill="none">
                <path
                  d="M4 5C14 6 20 14 23 23M23 23L16 20M23 23L27 16"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg width="34" height="28" viewBox="0 0 34 28" fill="none">
                <path
                  d="M5 21L3 11L11 16L17 7L23 16L31 11L29 21H5Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div
              className="collage-item relative w-40 rounded-xl border-2 border-ink bg-paper-2 p-1.5 shadow-md"
              style={
                {
                  "--rot": "-6deg",
                  "--dur": "6.5s",
                  "--delay": "0s",
                } as React.CSSProperties
              }
            >
              <div className="absolute -top-2.5 left-1/2 h-5 w-12 -translate-x-1/2 -rotate-2 bg-sun/90" />
              <img
                src="/posters/film-grain-action.jpg"
                alt=""
                className="aspect-[3/4] w-full rounded-lg object-cover"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 bg-paper-2 px-2.5 py-1.5 shadow-xs">
              <span className="h-3 w-3 rounded-full bg-ink" />
              <span className="h-3 w-3 rounded-full bg-cobalt" />
              <span className="h-3 w-3 rounded-full bg-accent" />
              <span className="h-3 w-3 rounded-full bg-sun" />
              <span className="h-3 w-3 rounded-full bg-pop-pink" />
            </div>
          </div>

          {/* Centerpiece Hero */}
          <div className="flex flex-col items-center text-center xl:col-span-8">
            {/* React Bits TechText Hero Wordmark */}
            <div
              className="mt-2 w-full max-w-[760px] overflow-hidden"
              style={{ height: "clamp(96px, 18vw, 190px)" }}
              aria-label="DROPFRAME"
            >
              <TechText
                text="DROPFRAME"
                fontFamily='"Space Grotesk", sans-serif'
                fontWeight={700}
                fontSize={132}
                letterSpacing={-0.04}
                color="#121210"
                accentColor="#E63B2E"
                reach={180}
                lineStyle="dashed"
                reveal="letter"
                specks={12}
                labels={false}
                guides={false}
                intro="none"
                introDuration={1.4}
                style={{}}
              />
            </div>

            <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-2 sm:text-lg">
              Discover bold graphic poster directions you will not stumble into
              by accident. Inspect every detail, flip any poster for its prompt
              recipe, or generate your own.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => onOpenStudio()}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper-2 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4 text-sun" />
                Create Your Poster
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={scrollToShowcase}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-ink bg-paper-2 px-6 py-3 text-sm font-semibold text-ink shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-sun whitespace-nowrap"
              >
                Explore Moving Wall
              </button>
            </div>
          </div>

          {/* Right pinned poster column (xl only, never collides with text) */}
          <div
            aria-hidden="true"
            className="hidden flex-col items-end gap-4 xl:col-span-2 xl:flex"
          >
            <p className="font-mono text-xs italic text-ink-2">
              Imagine. Generate. Edit.
            </p>
            <div
              className="collage-item relative w-40 rounded-xl border-2 border-ink bg-paper-2 p-1.5 shadow-md"
              style={
                {
                  "--rot": "6deg",
                  "--dur": "7.2s",
                  "--delay": "0.6s",
                } as React.CSSProperties
              }
            >
              <div className="absolute -top-2.5 left-1/2 h-5 w-12 -translate-x-1/2 rotate-2 bg-accent/85" />
              <img
                src="/posters/swiss-built-noise.svg"
                alt=""
                className="aspect-[3/4] w-full rounded-lg object-cover"
              />
            </div>
            {/* Hand-drawn curved arrow under right poster */}
            <svg
              width="36"
              height="36"
              viewBox="0 0 36 36"
              fill="none"
              className="mr-6 mt-1 text-accent"
            >
              <path
                d="M14 31C22 25 24 16 20 7M20 7L14 12M20 7L27 11"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* Crossing Curved Wavy Typography Ribbons (TextLoop) */}
      <section
        aria-label="Creative manifesto bands"
        className="relative my-2 overflow-hidden py-6 sm:py-10"
      >
        {/* Band 1: Dark ink curved wavy ribbon with sun-yellow type */}
        <div className="relative z-10 -mx-6 flex h-[190px] items-center overflow-hidden sm:h-[230px]">
          <TextLoop
            text="BOLD TYPE ✦ PRINT GRAIN ✦ NO TEMPLATES ✦ LAYERED ART ✦ PIXEL & Y2K"
            separator="✦"
            shape="wave"
            curviness={26}
            path=""
            speed={85}
            direction="forward"
            fontSize={38}
            fontWeight={800}
            color="#F4C430"
            ribbon={true}
            ribbonColor="#121210"
            ribbonWidth={68}
            crossColor="#121210"
            pauseOnHover={true}
          />
        </div>

        {/* Band 2: Vermilion curved wavy ribbon crossing over Band 1 */}
        <div className="relative z-20 -mx-6 -mt-32 flex h-[190px] items-center overflow-hidden sm:-mt-36 sm:h-[230px]">
          <TextLoop
            text="THINK IN LAYERS ✦ BREAK THE GRID ✦ MAKE IT LOUD ✦ BUILT FOR CREATORS"
            separator="✦"
            shape="wave"
            curviness={34}
            tilt={-2}
            path=""
            speed={95}
            direction="reverse"
            fontSize={38}
            fontWeight={800}
            color="#FDFCFA"
            ribbon={true}
            ribbonColor="#E63B2E"
            ribbonWidth={68}
            crossColor="#E63B2E"
            pauseOnHover={true}
          />
        </div>
      </section>

      {/* Kinetic 3-Row Moving Poster Stream — Deep Studio Charcoal 2-Color Combo Band */}
      <section
        id="showcase"
        className="border-t-2 border-ink bg-ink py-14 text-paper-2 lg:py-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(247,246,242,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(247,246,242,0.06) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
        aria-label="Kinetic poster stream"
      >
        <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF542] px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-ink uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              02 / Live Studio Wall
            </span>
            <h2 className="mt-2.5 text-2xl font-bold text-paper-2 sm:text-3xl">
              Live Poster Wall
            </h2>
          </div>
          <p className="text-xs font-medium text-paper-2/75 sm:text-sm">
            Hover to pause. Click any poster to inspect live AI callouts &amp;
            flip it.
          </p>
        </div>

        <KineticPosterWall posters={posters} onSelectPoster={onSelectPoster} />
      </section>

      {/* Filterable Poster Archive with Guest Scroll-Lock Gate */}
      <section
        id="explore"
        className="border-t border-rule bg-paper-2/60 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Full Poster Archive
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-2 sm:text-base">
                Browse Swiss manifestos, Pixel grids, Graffiti zines, and
                Pop-Art covers, or pin your own poster right into the grid.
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

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visiblePosters.map((poster) => (
              <article
                key={poster.id}
                className="flex flex-col rounded-xl border border-rule bg-paper-2 p-2.5 shadow-xs transition-transform duration-200 hover:-translate-y-1 hover:border-ink"
              >
                <button
                  type="button"
                  onClick={() => onSelectPoster(poster)}
                  className="cursor-pointer text-left"
                >
                  <PosterSpecimen poster={poster} variant="card" />
                  <div className="mt-3.5 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate text-base font-bold text-ink">
                        {poster.title}
                      </h3>
                      <span className="shrink-0 rounded-sm border border-rule bg-paper px-2 py-0.5 text-xs font-medium text-ink-2">
                        {poster.category}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink-2">
                      {poster.concept}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>

          {/* Guest Scroll-Lock Gate */}
          {isLockedForGuest ? (
            <div className="relative mt-8 overflow-hidden rounded-2xl border border-rule-2 bg-paper-2/70 p-4">
              <div
                aria-hidden="true"
                className="pointer-events-none grid grid-cols-2 gap-5 opacity-45 blur-md select-none sm:grid-cols-4"
              >
                {lockedPreviewPosters.map((poster) => (
                  <div
                    key={poster.id}
                    className="rounded-lg border border-rule bg-paper-2 p-2.5"
                  >
                    <PosterSpecimen poster={poster} variant="card" />
                  </div>
                ))}
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-paper via-paper/92 to-paper/70 p-6 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-sun text-ink shadow-xs">
                  <Lock className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink sm:text-2xl">
                  Sign up or Log in to unlock all {filteredPosters.length}{" "}
                  unique designs
                </h3>
                <p className="mt-2 max-w-md text-sm text-ink-2">
                  Create a free account to explore the full poster vault,
                  generate AI artwork, and customize stickers in the Editor.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenAuth("signup")}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent"
                  >
                    <Sparkles className="h-4 w-4 text-sun" />
                    Sign up free
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("login")}
                    className="cursor-pointer rounded-full border-2 border-ink bg-paper-2 px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper-3"
                  >
                    Log in
                  </button>
                </div>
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
            onClick={() => onOpenStudio()}
            className="cursor-pointer rounded-full border border-rule-2 bg-paper px-5 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-sun whitespace-nowrap"
          >
            Create Poster
          </button>
        </div>
      </footer>
    </main>
  );
}
