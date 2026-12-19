import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookmarkCheck,
  Edit3,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  IMPORTED_LIBRARY,
  LIBRARY_CATEGORIES,
  type LibraryCategory,
  type LibraryPosterItem,
} from "../lib/importedLibrary";

interface LibraryPageProps {
  onSelectPoster: (poster: LibraryPosterItem) => void;
  onUseAsReference: (poster: LibraryPosterItem) => void;
  onOpenInEditor: (poster: LibraryPosterItem) => void;
}

export function LibraryPage({
  onSelectPoster,
  onUseAsReference,
  onOpenInEditor,
}: LibraryPageProps) {
  const [category, setCategory] = useState<LibraryCategory>("All");
  const [query, setQuery] = useState<string>("");

  const categoryCounts = useMemo(() => {
    const counts = new Map<LibraryCategory, number>();
    counts.set("All", IMPORTED_LIBRARY.length);
    for (const item of IMPORTED_LIBRARY) {
      counts.set(
        item.libraryCategory,
        (counts.get(item.libraryCategory) ?? 0) + 1
      );
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return IMPORTED_LIBRARY.filter((item) => {
      if (category !== "All" && item.libraryCategory !== category) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.subtitle.toLowerCase().includes(needle) ||
        item.libraryCategory.toLowerCase().includes(needle) ||
        item.promptRecipe.toLowerCase().includes(needle)
      );
    });
  }, [category, query]);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-5 border-b border-rule pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              02 / Curated Reference Archive
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-2">
              <BookmarkCheck className="h-3 w-3 text-accent" />
              {IMPORTED_LIBRARY.length} Individual Posters
            </span>
          </div>
          <h1 className="font-heavy text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
            Imported Library
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-ink-2 sm:text-base">
            Curated visual references — use any poster as AI inspiration or open
            directly in Studio Editor.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search style, mood, or title..."
            aria-label="Search imported library"
            className="w-full rounded-full border border-rule-2 bg-paper-2 py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-ink-2/60 focus:border-ink focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-2 hover:bg-paper-3 hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </header>

      {/* Disclaimer Pill */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule-2 bg-paper-2 px-4 py-3 text-xs text-ink-2">
        <p className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-sun" />
          <span>
            This archive keeps imported reference posters separate from our 100%
            original Landing showcase. Pick any piece to extract its direction
            in the Generator.
          </span>
        </p>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
          Showing {filtered.length} / {IMPORTED_LIBRARY.length}
        </span>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter reference posters by category"
        className="mb-8 flex flex-wrap items-center gap-2"
      >
        {LIBRARY_CATEGORIES.map((cat) => {
          const active = category === cat;
          const count = categoryCounts.get(cat) ?? 0;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                active
                  ? "border-ink bg-ink text-paper-2"
                  : "border-rule-2 bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
              }`}
            >
              <span>{cat}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  active ? "bg-paper-2/20 text-paper-2" : "bg-paper-3 text-ink-2"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rule-2 bg-paper-2 px-6 py-20 text-center">
          <p className="font-heavy text-xl text-ink">No matching references</p>
          <p className="mt-2 max-w-sm text-sm text-ink-2">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="mt-5 cursor-pointer rounded-full border border-ink bg-ink px-5 py-2 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent hover:border-accent"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((poster) => (
            <article
              key={poster.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-1"
            >
              <button
                type="button"
                onClick={() => onSelectPoster(poster)}
                className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden bg-paper-3 text-left"
              >
                <img
                  src={poster.image}
                  alt={poster.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3 top-3 rounded-full border border-ink/20 bg-paper-2/95 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-ink backdrop-blur-xs">
                  {poster.stamp}
                </span>
                <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 bg-paper-2/95 text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                    {poster.libraryCategory}
                  </p>
                  <h2 className="mt-1 truncate text-sm font-bold text-ink">
                    {poster.title}
                  </h2>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onUseAsReference(poster)}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-2 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-sun" />
                    Use as Ref
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenInEditor(poster)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-rule-2 bg-paper px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
