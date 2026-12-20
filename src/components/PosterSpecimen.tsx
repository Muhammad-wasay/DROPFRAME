import type { PosterCatalogItem } from "../lib/posterCatalog";

interface PosterSpecimenProps {
  poster: PosterCatalogItem;
  variant?: "card" | "modal";
}

export function PosterSpecimen({
  poster,
  variant = "card",
}: PosterSpecimenProps) {
  const isModal = variant === "modal";
  const headClass = isModal
    ? "specimen-display text-2xl sm:text-3xl font-bold leading-none"
    : "specimen-display text-lg sm:text-xl font-bold leading-none";

  if (poster.treatment === "raw-svg" || poster.isUserAdded) {
    return (
      <div className="specimen-print-finish aspect-[3/4] w-full overflow-hidden border border-ink/15 bg-paper-3">
        <img
          src={poster.image}
          alt={poster.title}
          className="h-full w-full object-cover contrast-105 saturate-110"
          decoding="async"
        />
      </div>
    );
  }

  if (poster.treatment === "warhol-four") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-ink bg-paper-2 p-2">
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-1.5">
          <div className="overflow-hidden bg-sun">
            <img
              src={poster.image}
              alt={`${poster.title} panel 1`}
              className="specimen-warhol-a h-full w-full object-cover mix-blend-multiply"
              loading="lazy"
            />
          </div>
          <div className="overflow-hidden bg-warhol-cyan">
            <img
              src={poster.image}
              alt={`${poster.title} panel 2`}
              className="specimen-warhol-b h-full w-full object-cover mix-blend-multiply"
              loading="lazy"
            />
          </div>
          <div className="overflow-hidden bg-warhol-magenta">
            <img
              src={poster.image}
              alt={`${poster.title} panel 3`}
              className="specimen-warhol-c h-full w-full object-cover mix-blend-multiply"
              loading="lazy"
            />
          </div>
          <div className="overflow-hidden bg-acid">
            <img
              src={poster.image}
              alt={`${poster.title} panel 4`}
              className="specimen-warhol-d h-full w-full object-cover mix-blend-multiply"
              loading="lazy"
            />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between bg-[#121210] px-2 py-1 text-[#F7F6F2]">
          <span className="specimen-display text-xs font-bold">
            {poster.title}
          </span>
          <span className="specimen-mono text-xs text-sun">{poster.stamp}</span>
        </div>
      </div>
    );
  }

  if (poster.treatment === "street-censor") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-charcoal">
        <img
          src={poster.image}
          alt={poster.title}
          className="specimen-xerox h-full w-full object-cover"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-x-0 top-[36%] -rotate-2 bg-accent px-3 py-1.5 text-center shadow-sm">
          <span className={`${headClass} text-[#F7F6F2]`}>{poster.title}</span>
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between bg-[#121210] px-2.5 py-1 text-[#F7F6F2]">
          <span className="specimen-mono text-xs">{poster.subtitle}</span>
          <span className="specimen-mono text-xs text-sun">{poster.stamp}</span>
        </div>
      </div>
    );
  }

  if (poster.treatment === "liminal-circle") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone p-3">
        <div className="relative flex h-full w-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className={`${headClass} text-ink`}>{poster.title}</span>
            <span className="specimen-mono text-xs text-ink-2">
              {poster.stamp}
            </span>
          </div>
          <div className="relative my-2 flex-1 overflow-hidden">
            <div className="specimen-scrim-olive absolute right-2 bottom-2 top-6 w-[44%]" />
            <img
              src={poster.image}
              alt={poster.title}
              className="specimen-xerox relative z-10 h-full w-full object-cover mix-blend-multiply"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-4 z-20 rounded-full border-2 border-ink" />
          </div>
          <div className="flex items-center justify-between text-xs text-ink-2">
            <span className="specimen-mono">{poster.subtitle}</span>
            <span className="specimen-mono">002</span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "riso-duotone") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone p-3">
        <div className="relative h-full w-full overflow-hidden border border-riso-teal specimen-riso-wash">
          <img
            src={poster.image}
            alt={poster.title}
            className="specimen-riso-img h-full w-full object-cover"
            loading="lazy"
          />
          <div className="pointer-events-none absolute left-3 top-3 bg-riso-coral px-2.5 py-1 text-[#F7F6F2]">
            <span className={`${headClass} text-[#F7F6F2]`}>{poster.title}</span>
          </div>
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between bg-riso-teal px-2.5 py-1 text-[#F7F6F2]">
            <span className="specimen-mono text-xs">{poster.subtitle}</span>
            <span className="specimen-mono text-xs">{poster.stamp}</span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "prism-split") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-charcoal p-2.5">
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={poster.image}
            alt={poster.title}
            className="specimen-invert h-full w-full object-cover"
            loading="lazy"
          />
          <div className="specimen-prism-cobalt pointer-events-none absolute right-[14%] top-[36%] h-[28%] w-[36%] border border-[#F7F6F2]" />
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between">
            <span className={`${headClass} text-[#F7F6F2]`}>{poster.title}</span>
            <span className="specimen-mono text-xs text-acid">
              {poster.stamp}
            </span>
          </div>
          <div className="specimen-scrim-dark pointer-events-none absolute inset-x-2.5 bottom-2.5 px-2.5 py-1 text-[#F7F6F2]">
            <span className="specimen-mono text-xs">{poster.subtitle}</span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "f1-cutout") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone p-3">
        <div className="relative h-full w-full overflow-hidden border-4 border-sun bg-cobalt">
          <img
            src={poster.image}
            alt={poster.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="pointer-events-none absolute left-2.5 top-2.5 -rotate-2 border border-[#121210] bg-sun px-2 py-0.5 text-[#121210]">
            <span className="specimen-mono text-xs font-bold">
              {poster.stamp}
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-2.5 -rotate-2 border-2 border-[#121210] bg-sun px-3 py-1 text-[#121210]">
            <span className={`${headClass} text-[#121210]`}>{poster.title}</span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "film-grain-action") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone p-3">
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between gap-2 pb-2">
            <span className={`${headClass} text-accent`}>{poster.title}</span>
            <span className="specimen-mono text-xs font-bold text-ink">
              {poster.stamp}
            </span>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <img
              src={poster.image}
              alt={poster.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <span className="pointer-events-none absolute left-2.5 top-2.5 bg-paper-2 px-2 py-0.5 text-xs font-bold text-accent">
              {poster.subtitle}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "die-cut-sticker") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-cobalt p-3">
        <div className="relative h-full w-full overflow-hidden border-2 border-ink bg-paper-2 p-1.5">
          <img
            src={poster.image}
            alt={poster.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="pointer-events-none absolute right-2 top-2 rotate-3 border border-ink bg-paper-2 px-2 py-0.5 text-ink">
            <span className="specimen-mono text-xs font-bold">
              {poster.stamp}
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-2.5 -rotate-2 border-2 border-[#121210] bg-sun px-2.5 py-1 text-[#121210]">
            <span className={`${headClass} text-[#121210]`}>{poster.title}</span>
          </div>
        </div>
      </div>
    );
  }

  if (
    poster.treatment === "y2k-pixel-pop" ||
    poster.treatment === "pixel-pink-alt"
  ) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-pop-pink">
        <img
          src={poster.image}
          alt={poster.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 text-center">
          <span
            className={`${headClass} block ${
              poster.treatment === "pixel-pink-alt"
                ? "text-sun"
                : "text-[#F7F6F2]"
            }`}
          >
            {poster.title}
          </span>
        </div>
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between bg-[#121210] px-2.5 py-1 text-[#F7F6F2]">
          <span className="specimen-mono text-xs">{poster.subtitle}</span>
          <span className="specimen-mono text-xs text-sun">{poster.stamp}</span>
        </div>
      </div>
    );
  }

  if (poster.treatment === "collage-slice") {
    return (
      <div className="relative flex aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone p-2.5">
        <div className="flex w-[38%] flex-col justify-between pr-2">
          <div>
            <span className={`${headClass} block text-ink`}>
              {poster.title}
            </span>
            <span className="specimen-mono mt-2 block text-xs text-accent">
              {poster.subtitle}
            </span>
          </div>
          <span className="specimen-mono text-xs text-ink-2">
            {poster.stamp}
          </span>
        </div>
        <div className="w-[62%] overflow-hidden">
          <img
            src={poster.image}
            alt={poster.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    );
  }

  if (
    poster.treatment === "streetwear-anime" ||
    poster.treatment === "zine-acid"
  ) {
    const outerBg =
      poster.treatment === "zine-acid" ? "bg-charcoal" : "bg-sun";
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-sm p-2.5 ${outerBg}`}
      >
        <div className="relative h-full w-full overflow-hidden border-2 border-ink">
          <img
            src={poster.image}
            alt={poster.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-x-2 top-2 bg-[#F7F6F2] px-2 py-1 text-center border border-[#121210]">
            <span className={`${headClass} text-[#121210]`}>{poster.title}</span>
          </div>
          <div className="specimen-scrim-ink pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between px-2.5 py-1 text-[#F7F6F2]">
            <span className="specimen-mono text-xs text-sun">
              {poster.subtitle}
            </span>
            <span className="specimen-mono text-xs">{poster.stamp}</span>
          </div>
        </div>
      </div>
    );
  }

  if (poster.treatment === "swiss-manifesto") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-paper-3 p-3">
        <img
          src={poster.image}
          alt={poster.title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-x-4 top-[34%] bg-sun px-2.5 py-1.5 border border-[#121210]">
          <span className={`${headClass} block text-[#121210]`}>{poster.title}</span>
        </div>
        <div className="pointer-events-none absolute left-4 top-4 bg-paper-2 px-2 py-0.5 border border-rule">
          <span className="specimen-mono text-xs text-ink">{poster.stamp}</span>
        </div>
      </div>
    );
  }

  if (poster.treatment === "brutalist-glitch") {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-charcoal p-2.5">
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={poster.image}
            alt={poster.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="specimen-prism-red pointer-events-none absolute left-[48%] top-[42%] h-[24%] w-[28%]" />
          <div className="pointer-events-none absolute inset-x-2 top-2 text-center">
            <span className={`${headClass} text-[#F7F6F2]`}>{poster.title}</span>
          </div>
          <div className="pointer-events-none absolute bottom-2 left-2 border border-[#F7F6F2] px-2 py-0.5 text-[#F7F6F2]">
            <span className="specimen-mono text-xs">{poster.stamp}</span>
          </div>
        </div>
      </div>
    );
  }

  // editorial-minimal default
  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-warm-stone">
      <img
        src={poster.image}
        alt={poster.title}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      <div className="pointer-events-none absolute inset-x-3 top-3 text-center">
        <span className="specimen-mono block text-xs text-ink-2">
          {poster.subtitle}
        </span>
        <span className={`${headClass} mt-0.5 block text-ink`}>
          {poster.title}
        </span>
      </div>
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between text-ink">
        <span className="specimen-mono text-xs bg-paper-2/90 px-2 py-0.5 border border-rule">
          {poster.stamp}
        </span>
      </div>
    </div>
  );
}
