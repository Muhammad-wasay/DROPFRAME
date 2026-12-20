import { type CSSProperties, useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";
import type { PosterCatalogItem } from "../lib/posterCatalog";
import {
  type LivePosterAnalysis,
  analyzePosterImage,
} from "../lib/aiAnalyzer";
import { getPosterDetail } from "../lib/posterDetails";
import FlipCard from "./FlipCard";
import { PosterSpecimen } from "./PosterSpecimen";

interface PosterModalProps {
  poster: PosterCatalogItem | null;
  onClose: () => void;
  onStep: (direction: -1 | 1) => void;
  onEditInStudio: (poster: PosterCatalogItem) => void;
  onUsePrompt?: (poster: PosterCatalogItem) => void;
}

const STAGE_W = 860;
const STAGE_H = 504;
const CARD_W = 330;
const CARD_H = 440;
const CARD_LEFT = (STAGE_W - CARD_W) / 2;
const CARD_TOP = 32;

export function PosterModal({
  poster,
  onClose,
  onStep,
  onEditInStudio,
  onUsePrompt,
}: PosterModalProps) {
  const [copied, setCopied] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [liveAnalysis, setLiveAnalysis] = useState<LivePosterAnalysis | null>(
    null
  );
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    setCopied(false);
    setFlipped(false);
    setLiveAnalysis(null);
    setIsScanning(false);
  }, [poster?.id]);

  useEffect(() => {
    if (!poster || !flipped) return;
    let cancelled = false;
    const baseDetail = getPosterDetail(poster);
    setIsScanning(true);
    void analyzePosterImage(poster.image, {
      title: poster.title,
      category: poster.category,
      concept: poster.concept,
      font: baseDetail.font,
      design: baseDetail.design,
      unique: baseDetail.unique,
    }).then((result) => {
      if (!cancelled) {
        setLiveAnalysis(result);
        setIsScanning(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [poster, flipped]);

  useEffect(() => {
    if (!poster) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [poster, onClose, onStep]);

  if (!poster) return null;

  const detail = getPosterDetail(poster);
  const activeUnique = liveAnalysis?.unique ?? detail.unique;
  const activeDesign = liveAnalysis?.design ?? detail.design;
  const activeFont = liveAnalysis?.font ?? detail.font;
  const activePalette = liveAnalysis?.palette ?? [];

  // Exact 1:1 edge-to-edge anchors against the 860x504 stage (card left=265, right=595)
  const uniqueY = 92;
  const lowerY = 384;

  const handleCopyPrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(poster.promptRecipe);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const ext = poster.image.endsWith(".svg") ? "svg" : "jpg";
    const slug = poster.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.href = poster.image;
    link.download = `dropframe-${slug || "poster"}.${ext}`;
    link.click();
  };

  const frontFace = (
    <div className="relative h-full w-full overflow-hidden rounded-[18px] border-2 border-[#F7F6F2]/20 bg-charcoal p-2">
      <div className="h-full w-full overflow-hidden rounded-[12px]">
        <PosterSpecimen poster={poster} variant="modal" />
      </div>
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between rounded-full bg-[#121210]/85 px-3 py-1.5 text-[11px] font-medium text-[#F7F6F2] backdrop-blur-xs">
        <span className="truncate font-mono">{poster.stamp}</span>
        <span className="inline-flex items-center gap-1 text-sun whitespace-nowrap">
          <RotateCw className="h-3 w-3" />
          Click to flip
        </span>
      </div>
    </div>
  );

  const backFace = (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-[18px] border-2 border-sun/40 bg-charcoal p-5 text-[#F7F6F2]">
      <div className="space-y-3 overflow-y-auto pr-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-sun px-2 py-0.5 text-[11px] font-bold text-[#121210]">
            {poster.category}
          </span>
          <span className="rounded-sm border border-[#F7F6F2]/20 px-2 py-0.5 font-mono text-[11px] text-[#F7F6F2]/80">
            {poster.stamp}
          </span>
          <span className="inline-flex items-center gap-1 rounded-sm bg-[#DDF542] px-2 py-0.5 font-mono text-[10px] font-bold text-[#121210] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#121210]" />
            {isScanning ? "Scanning…" : "Live AI Scan"}
          </span>
        </div>

        {activePalette.length > 0 ? (
          <div className="flex items-center gap-1.5 pt-0.5">
            {activePalette.map((hex) => (
              <span
                key={hex}
                title={hex}
                style={{ backgroundColor: hex }}
                className="h-3.5 w-3.5 rounded-full border border-[#F7F6F2]/40"
              />
            ))}
            {liveAnalysis?.contrastLabel ? (
              <span className="ml-1 font-mono text-[10px] text-[#F7F6F2]/65">
                {liveAnalysis.contrastLabel}
              </span>
            ) : null}
          </div>
        ) : null}

        <h2
          id="poster-modal-title"
          className="text-xl font-bold leading-tight text-[#F7F6F2]"
        >
          {poster.title}
        </h2>
        <p className="text-xs leading-relaxed text-[#F7F6F2]/75">
          {poster.concept}
        </p>

        <div
          className="rounded-xl border border-sun/35 bg-[#121210]/85 p-3"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
              Detailed Recreation Prompt
            </span>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#F7F6F2]/15 px-2.5 py-1 text-[10px] font-bold text-[#F7F6F2] transition-colors hover:bg-sun hover:text-[#121210]"
            >
              {copied ? (
                <Check className="h-3 w-3 text-current" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copied ? "Copied!" : "Copy Prompt"}
            </button>
          </div>
          <p className="mt-2 max-h-[180px] overflow-y-auto pr-1 font-mono text-xs leading-relaxed text-[#F7F6F2]/90">
            {poster.promptRecipe}
          </p>
        </div>
      </div>

      <div
        className="mt-3 flex items-center gap-2 border-t border-[#F7F6F2]/15 pt-3"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {onUsePrompt ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUsePrompt(poster);
            }}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-sun px-3 py-2 text-xs font-bold text-[#121210] transition-colors hover:bg-accent hover:text-[#F7F6F2] whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Generate Similar
          </button>
        ) : null}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditInStudio(poster);
          }}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
            onUsePrompt
              ? "border border-[#F7F6F2]/25 bg-[#F7F6F2]/10 text-[#F7F6F2] hover:bg-[#F7F6F2]/20"
              : "flex-1 bg-sun text-[#121210] hover:bg-accent hover:text-[#F7F6F2]"
          }`}
        >
          {onUsePrompt ? "Edit" : "Edit in Studio"}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          aria-label="Download poster"
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[#F7F6F2]/25 bg-[#F7F6F2]/10 p-2 text-[#F7F6F2] transition-colors hover:bg-[#F7F6F2]/20"
        >
          <Download className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto bg-[#0b0b0a]/92 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Top close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close poster popup"
        className="fixed right-4 top-4 z-50 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F7F6F2]/25 bg-charcoal px-3.5 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:border-sun hover:text-sun"
      >
        <X className="h-4 w-4" />
        Close
      </button>

      {/* Desktop annotated stage (locked 860px width so SVG viewBox maps 1:1 to CSS px) */}
      <div
        key={poster.id}
        className="relative mx-auto hidden w-[860px] shrink-0 lg:block"
        style={{ height: `${STAGE_H}px` }}
      >
        {/* Center FlipCard */}
        <div
          className="absolute z-10"
          style={{ left: `${CARD_LEFT}px`, top: `${CARD_TOP}px` }}
        >
          <FlipCard
            front={frontFace}
            back={backFace}
            flipped={flipped}
            onFlipChange={setFlipped}
            width={CARD_W}
            height={CARD_H}
            radius={18}
            background="#181816"
            color="#F7F6F2"
            shadowColor="#000000"
            shadowOpacity={0.55}
            ariaLabel={`Flip ${poster.title} poster`}
          />
        </div>

        {/* Callout SVG leader lines (z-20) + label boxes (z-30), edge-connected with zero gap */}
        {flipped ? (
          <>
            <svg
              viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
              aria-hidden="true"
            >
              {/* Something Unique -> right box left edge (x=640) */}
              <path
                d={`M 595 ${uniqueY} L 640 ${uniqueY}`}
                pathLength="1"
                fill="none"
                stroke="#FDFCFA"
                strokeWidth="2.5"
                className="callout-line"
                style={{ "--cd": "80ms" } as CSSProperties}
              />
              <circle
                cx={595}
                cy={uniqueY}
                r="6"
                fill="#121210"
                stroke="#FDFCFA"
                strokeWidth="3"
              />

              {/* Design -> bottom right box left edge (x=640) */}
              <path
                d={`M 595 ${lowerY} L 640 ${lowerY}`}
                pathLength="1"
                fill="none"
                stroke="#FDFCFA"
                strokeWidth="2.5"
                className="callout-line"
                style={{ "--cd": "200ms" } as CSSProperties}
              />
              <circle
                cx={595}
                cy={lowerY}
                r="6"
                fill="#121210"
                stroke="#FDFCFA"
                strokeWidth="3"
              />

              {/* Font -> bottom left box right edge (x=220) */}
              <path
                d={`M 265 ${lowerY} L 220 ${lowerY}`}
                pathLength="1"
                fill="none"
                stroke="#FDFCFA"
                strokeWidth="2.5"
                className="callout-line"
                style={{ "--cd": "320ms" } as CSSProperties}
              />
              <circle
                cx={265}
                cy={lowerY}
                r="6"
                fill="#121210"
                stroke="#FDFCFA"
                strokeWidth="3"
              />
            </svg>

            <div
              className="callout-box absolute right-0 top-[48px] z-30 flex min-h-[88px] w-[220px] flex-col justify-center rounded-md border-2 border-[#F7F6F2]/90 bg-charcoal/95 px-3.5 py-2.5 text-left"
              style={{ "--cd": "80ms" } as CSSProperties}
            >
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Something Unique
              </span>
              <p className="mt-1 text-xs leading-snug text-[#F7F6F2]">
                {activeUnique}
              </p>
            </div>

            <div
              className="callout-box absolute right-0 top-[340px] z-30 flex min-h-[88px] w-[220px] flex-col justify-center rounded-md border-2 border-[#F7F6F2]/90 bg-charcoal/95 px-3.5 py-2.5 text-left"
              style={{ "--cd": "200ms" } as CSSProperties}
            >
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Design
              </span>
              <p className="mt-1 text-xs leading-snug text-[#F7F6F2]">
                {activeDesign}
              </p>
            </div>

            <div
              className="callout-box absolute left-0 top-[340px] z-30 flex min-h-[88px] w-[220px] flex-col justify-center rounded-md border-2 border-[#F7F6F2]/90 bg-charcoal/95 px-3.5 py-2.5 text-left"
              style={{ "--cd": "320ms" } as CSSProperties}
            >
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Font
              </span>
              <p className="mt-1 text-xs leading-snug text-[#F7F6F2]">
                {activeFont}
              </p>
            </div>
          </>
        ) : null}
      </div>

      {/* Mobile / tablet compact FlipCard + stacked callouts */}
      <div className="flex w-full max-w-[340px] flex-col items-center gap-4 pt-12 lg:hidden">
        <FlipCard
          front={frontFace}
          back={backFace}
          flipped={flipped}
          onFlipChange={setFlipped}
          width={290}
          height={388}
          radius={18}
          background="#181816"
          color="#F7F6F2"
          shadowColor="#000000"
          shadowOpacity={0.55}
          ariaLabel={`Flip ${poster.title} poster`}
        />

        {flipped ? (
          <div className="grid w-full grid-cols-1 gap-2">
            <div className="rounded-md border border-[#F7F6F2]/85 bg-charcoal px-3 py-2">
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Something Unique
              </span>
              <p className="mt-0.5 text-xs text-[#F7F6F2]">{activeUnique}</p>
            </div>
            <div className="rounded-md border border-[#F7F6F2]/85 bg-charcoal px-3 py-2">
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Design
              </span>
              <p className="mt-0.5 text-xs text-[#F7F6F2]">{activeDesign}</p>
            </div>
            <div className="rounded-md border border-[#F7F6F2]/85 bg-charcoal px-3 py-2">
              <span className="font-mono text-[10px] font-bold tracking-wider text-sun uppercase">
                Font
              </span>
              <p className="mt-0.5 text-xs text-[#F7F6F2]">{activeFont}</p>
            </div>
          </div>
        ) : (
          <p className="text-center text-xs text-[#F7F6F2]/75">
            Tap poster to flip &amp; inspect font, design, and unique details
          </p>
        )}
      </div>

      {/* Bottom controls */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous poster"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F7F6F2]/25 bg-charcoal px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:border-sun hover:text-sun whitespace-nowrap"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </button>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sun bg-sun/15 px-4 py-2 text-xs font-semibold text-sun transition-colors hover:bg-sun hover:text-[#121210] whitespace-nowrap"
        >
          <RotateCw className="h-3.5 w-3.5" />
          {flipped ? "Show front" : "Flip poster"}
        </button>

        <button
          type="button"
          onClick={() => onEditInStudio(poster)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F7F6F2] px-4 py-2 text-xs font-bold text-[#121210] transition-colors hover:bg-accent hover:text-[#F7F6F2] whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Edit in Studio
        </button>

        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next poster"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F7F6F2]/25 bg-charcoal px-4 py-2 text-xs font-semibold text-[#F7F6F2] transition-colors hover:border-sun hover:text-sun whitespace-nowrap"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
