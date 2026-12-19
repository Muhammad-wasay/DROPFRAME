import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Edit3,
  Search,
  Star,
  Upload,
  X,
} from "lucide-react";
import type { LocalUser, PosterStarMap } from "../lib/authStore";
import {
  COMMUNITY_CREATORS,
  COMMUNITY_POSTERS,
  getCreatorById,
  getCreatorTotalStars,
  getPosterEffectiveStars,
  toPosterCatalogItem,
} from "../lib/communityData";
import {
  CATALOG_CATEGORIES,
  type CatalogCategory,
  type PosterCatalogItem,
} from "../lib/posterCatalog";

type SortMode = "top" | "featured" | "newest";

interface CommunityPageProps {
  user: LocalUser | null;
  customDesigns: PosterCatalogItem[];
  starMap: PosterStarMap;
  onToggleStar: (id: string) => void;
  onViewCreator: (handle: string) => void;
  onViewOwnProfile: () => void;
  onSelectPoster: (poster: PosterCatalogItem) => void;
  onOpenInEditor: (poster: PosterCatalogItem) => void;
  onOpenAddDesign: () => void;
}

export function CommunityPage({
  user,
  customDesigns,
  starMap,
  onToggleStar,
  onViewCreator,
  onViewOwnProfile,
  onSelectPoster,
  onOpenInEditor,
  onOpenAddDesign,
}: CommunityPageProps) {
  const [category, setCategory] = useState<"All" | CatalogCategory>("All");
  const [sortMode, setSortMode] = useState<SortMode>("top");
  const [query, setQuery] = useState<string>("");

  const topDesigners = useMemo(() => {
    return [...COMMUNITY_CREATORS]
      .map((creator) => ({
        creator,
        stars: getCreatorTotalStars(creator.id, starMap),
      }))
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 12);
  }, [starMap]);

  const filteredPosters = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = COMMUNITY_POSTERS.filter((poster) => {
      if (category !== "All" && poster.category !== category) return false;
      if (!needle) return true;
      const creator = getCreatorById(poster.creatorId);
      return (
        poster.title.toLowerCase().includes(needle) ||
        poster.category.toLowerCase().includes(needle) ||
        Boolean(creator?.name.toLowerCase().includes(needle)) ||
        Boolean(creator?.handle.toLowerCase().includes(needle))
      );
    });

    if (sortMode === "top") {
      return [...list].sort(
        (a, b) =>
          getPosterEffectiveStars(b.id, b.baseStars, starMap).count -
          getPosterEffectiveStars(a.id, a.baseStars, starMap).count
      );
    }
    if (sortMode === "featured") {
      return [...list].sort((a, b) => {
        if (Boolean(b.isFeatured) !== Boolean(a.isFeatured)) {
          return b.isFeatured ? 1 : -1;
        }
        return (
          getPosterEffectiveStars(b.id, b.baseStars, starMap).count -
          getPosterEffectiveStars(a.id, a.baseStars, starMap).count
        );
      });
    }
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [category, query, sortMode, starMap]);

  const matchingCustomDesigns = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return customDesigns.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        Boolean(user?.name.toLowerCase().includes(needle))
      );
    });
  }, [category, customDesigns, query, user?.name]);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-5 border-b border-rule pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Community // {COMMUNITY_CREATORS.length} Designers
            </span>
            <span className="rounded-full border border-rule-2 bg-paper-2 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-2">
              {COMMUNITY_POSTERS.length + customDesigns.length} Posters Live
            </span>
          </div>
          <h1 className="font-heavy text-4xl leading-[0.96] tracking-tight text-ink sm:text-5xl">
            Built by Designers
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-ink-2 sm:text-base">
            Explore posters published by our creator community, star your
            favorites, open any designer&apos;s profile, or upload your own.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-2"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posters or @handle..."
              aria-label="Search community posters and designers"
              className="w-full rounded-full border border-rule-2 bg-paper-2 py-2.5 pl-10 pr-9 text-xs text-ink placeholder:text-ink-2/60 focus:border-ink focus:outline-none sm:text-sm"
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

          <button
            type="button"
            onClick={onOpenAddDesign}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent whitespace-nowrap sm:text-sm"
          >
            <Upload className="h-4 w-4 text-sun" />
            Upload Your Poster
          </button>
        </div>
      </header>

      {/* Top Designers Strip */}
      <section aria-label="Top Designers" className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-2">
            Top Rated Designers
          </h2>
          <span className="font-mono text-[10px] text-ink-3">
            Tap any creator to view profile
          </span>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-2">
          {topDesigners.map(({ creator, stars }) => (
            <button
              key={creator.id}
              type="button"
              onClick={() => onViewCreator(creator.handle)}
              className="group flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-rule-2 bg-paper-2 py-1.5 pl-1.5 pr-3.5 text-left transition-all hover:border-ink hover:bg-paper-3"
            >
              <span
                style={{ backgroundColor: creator.avatarBg }}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
              >
                {creator.avatarInitials}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-xs font-bold text-ink whitespace-nowrap">
                  {creator.name}
                  {creator.verified ? (
                    <BadgeCheck className="h-3.5 w-3.5 text-accent" />
                  ) : null}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-ink-2">
                  <Star className="h-2.5 w-2.5 fill-sun text-sun" />
                  {stars}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Category & Sort Controls */}
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter community posters by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATALOG_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "border-ink bg-ink text-paper-2"
                    : "border-rule-2 bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "top", label: "Top Rated ★" },
              { id: "featured", label: "Featured" },
              { id: "newest", label: "Newest" },
            ] as Array<{ id: SortMode; label: string }>
          ).map((opt) => {
            const active = sortMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortMode(opt.id)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "border-ink bg-sun text-[#121210]"
                    : "border-rule-2 bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Poster Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {/* User's own uploaded posters */}
        {matchingCustomDesigns.map((item) => {
          const info = getPosterEffectiveStars(item.id, 1, starMap);
          return (
            <article
              key={`mine_${item.id}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                <button
                  type="button"
                  onClick={() => onSelectPoster(item)}
                  className="h-full w-full cursor-pointer text-left"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#DDF542] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#121210]">
                  Yours
                </span>
                <button
                  type="button"
                  onClick={() => onToggleStar(item.id)}
                  aria-pressed={info.starred}
                  aria-label={`Star ${item.title}`}
                  className={`absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-xs transition-colors ${
                    info.starred
                      ? "border-sun bg-sun text-[#121210]"
                      : "border-white/25 bg-[#121210]/75 text-white hover:bg-[#121210]"
                  }`}
                >
                  <Star
                    className={`h-3 w-3 ${
                      info.starred ? "fill-[#121210]" : "fill-sun text-sun"
                    }`}
                  />
                  {info.count}
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-3.5">
                <h3 className="truncate text-sm font-bold text-ink">
                  {item.title}
                </h3>
                <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={onViewOwnProfile}
                    className="flex min-w-0 cursor-pointer items-center gap-2 text-left hover:opacity-80"
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[10px] font-bold text-[#DDF542]">
                      {(user?.name ?? "YU").slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-ink">
                        {user?.name ?? "You"}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-ink-2">
                        View profile
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenInEditor(item)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-rule-2 bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-ink"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {/* Seeded 60 Community Posters */}
        {filteredPosters.map((poster) => {
          const creator =
            getCreatorById(poster.creatorId) ?? COMMUNITY_CREATORS[0]!;
          const info = getPosterEffectiveStars(
            poster.id,
            poster.baseStars,
            starMap
          );
          const catalogItem = toPosterCatalogItem(poster);
          return (
            <article
              key={poster.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                <button
                  type="button"
                  onClick={() => onSelectPoster(catalogItem)}
                  className="h-full w-full cursor-pointer text-left"
                >
                  <img
                    src={poster.image}
                    alt={poster.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Top-right floating Star Rating pill */}
                <button
                  type="button"
                  onClick={() => onToggleStar(poster.id)}
                  aria-pressed={info.starred}
                  aria-label={`${info.starred ? "Remove star from" : "Star"} ${poster.title}`}
                  className={`absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-xs transition-colors ${
                    info.starred
                      ? "border-sun bg-sun text-[#121210]"
                      : "border-white/25 bg-[#121210]/75 text-white hover:bg-[#121210]"
                  }`}
                >
                  <Star
                    className={`h-3 w-3 ${
                      info.starred ? "fill-[#121210]" : "fill-sun text-sun"
                    }`}
                  />
                  {info.count}
                </button>

                {poster.isFeatured ? (
                  <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/20 bg-[#121210]/70 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-sun backdrop-blur-xs">
                    Top Pick
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col gap-3 p-3.5">
                <h3 className="truncate text-sm font-bold text-ink">
                  {poster.title}
                </h3>

                <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onViewCreator(creator.handle)}
                    className="flex min-w-0 cursor-pointer items-center gap-2 text-left transition-opacity hover:opacity-80"
                  >
                    <span
                      style={{ backgroundColor: creator.avatarBg }}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold text-white"
                    >
                      {creator.avatarInitials}
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 truncate text-xs font-semibold text-ink">
                        <span className="truncate">{creator.name}</span>
                        {creator.verified ? (
                          <BadgeCheck className="h-3 w-3 shrink-0 text-accent" />
                        ) : null}
                      </span>
                      <span className="block truncate font-mono text-[10px] text-ink-2">
                        @{creator.handle}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenInEditor(catalogItem)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-rule-2 bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-ink"
                  >
                    <Edit3 className="h-3 w-3" />
                    Remix
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
