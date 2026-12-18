import { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Sparkles,
  X,
} from "lucide-react";
import type { PosterCatalogItem } from "../lib/posterCatalog";
import { PosterSpecimen } from "./PosterSpecimen";

interface PosterModalProps {
  poster: PosterCatalogItem | null;
  onClose: () => void;
  onStep: (direction: -1 | 1) => void;
  onEditInStudio: (poster: PosterCatalogItem) => void;
}

export function PosterModal({
  poster,
  onClose,
  onStep,
  onEditInStudio,
}: PosterModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [poster?.id]);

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

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(poster.promptRecipe);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poster-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-reveal relative w-full max-w-4xl overflow-hidden rounded-lg border-2 border-ink bg-paper-2 p-5 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close poster lightbox"
          className="absolute right-4 top-4 cursor-pointer rounded-md border border-rule bg-paper p-2 text-ink transition-colors hover:bg-paper-3"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          {/* Left Poster Frame */}
          <div className="flex flex-col items-center rounded-lg border border-rule bg-paper-3/80 p-4 md:col-span-6">
            <div className="w-full max-w-[330px]">
              <PosterSpecimen poster={poster} variant="modal" />
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onStep(-1)}
                aria-label="Previous poster"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-3 whitespace-nowrap"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => onStep(1)}
                aria-label="Next poster"
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-3 whitespace-nowrap"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Poster Details & Actions */}
          <div className="space-y-5 pr-2 md:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-sm bg-sun px-2.5 py-1 text-xs font-bold text-ink">
                {poster.category}
              </span>
              <span className="rounded-sm border border-rule bg-paper px-2.5 py-1 font-mono text-xs text-ink-2">
                {poster.stamp}
              </span>
            </div>

            <div>
              <h2
                id="poster-modal-title"
                className="text-2xl font-bold text-ink sm:text-3xl"
              >
                {poster.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-2 sm:text-base">
                {poster.concept}
              </p>
            </div>

            <div className="rounded-md border border-rule bg-paper p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  Art Direction Prompt
                </span>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-accent hover:underline whitespace-nowrap"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-ok" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy prompt"}
                </button>
              </div>
              <p className="mt-2 font-mono text-xs leading-relaxed text-ink-2">
                {poster.promptRecipe}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onEditInStudio(poster)}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md bg-ink px-5 py-3 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" />
                Edit in Studio
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-rule-2 bg-paper-2 px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
