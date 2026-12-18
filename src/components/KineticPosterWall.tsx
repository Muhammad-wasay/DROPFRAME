import type { PosterCatalogItem } from "../lib/posterCatalog";
import { PosterSpecimen } from "./PosterSpecimen";

interface KineticPosterWallProps {
  posters: PosterCatalogItem[];
  onSelectPoster: (poster: PosterCatalogItem) => void;
}

function buildRow(
  items: PosterCatalogItem[],
  startIndex: number,
  stride: number
): PosterCatalogItem[] {
  if (items.length === 0) return [];
  const row: PosterCatalogItem[] = [];
  for (let i = startIndex; i < items.length; i += stride) {
    const entry = items[i];
    if (entry) row.push(entry);
  }
  while (row.length < 8) {
    row.push(...items.slice(0, Math.min(items.length, 8 - row.length)));
  }
  return row;
}

export function KineticPosterWall({
  posters,
  onSelectPoster,
}: KineticPosterWallProps) {
  const row1 = buildRow(posters, 0, 3);
  const row2 = buildRow(posters, 1, 3);
  const row3 = buildRow(posters, 2, 3);

  const rows = [
    { key: "row-1", items: row1, trackClass: "poster-marquee-track-left" },
    { key: "row-2", items: row2, trackClass: "poster-marquee-track-right" },
    { key: "row-3", items: row3, trackClass: "poster-marquee-track-slow" },
  ];

  return (
    <div className="space-y-6 py-4">
      {rows.map((row) => (
        <div key={row.key} className="poster-marquee-row">
          <div className={`poster-marquee-track gap-5 px-3 ${row.trackClass}`}>
            {[...row.items, ...row.items].map((poster, idx) => (
              <button
                key={`${row.key}-${poster.id}-${idx}`}
                type="button"
                onClick={() => onSelectPoster(poster)}
                aria-label={`Inspect poster ${poster.title}`}
                className="w-[195px] shrink-0 cursor-pointer rounded-lg border border-rule bg-paper-2 p-2.5 text-left shadow-xs transition-transform duration-200 hover:-translate-y-2 hover:border-ink sm:w-[235px]"
              >
                <PosterSpecimen poster={poster} variant="card" />
                <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <span className="truncate text-xs font-semibold text-ink sm:text-sm">
                    {poster.title}
                  </span>
                  <span className="shrink-0 rounded-sm bg-paper-3 px-1.5 py-0.5 text-xs font-medium text-ink-2">
                    {poster.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
