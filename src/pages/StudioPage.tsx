import { type ChangeEvent, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  Download,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import { PosterCanvas } from "../components/PosterCanvas";
import {
  generatePosterArtwork,
  getSavedWorkerUrl,
  saveWorkerUrl,
} from "../lib/aiClient";
import { exportPosterPng } from "../lib/posterRenderer";
import {
  POSTER_STYLES,
  type PosterAspect,
  type PosterCopyState,
  type PosterStyleId,
  getPosterStyle,
} from "../lib/posterStyles";

export interface StudioSeed {
  styleId: PosterStyleId;
  imageSrc?: string;
  headline?: string;
  subline?: string;
  stamp?: string;
  disableOverlayByDefault?: boolean;
}

interface StudioPageProps {
  seed: StudioSeed;
  onBackHome: () => void;
  onSavePoster: (payload: {
    styleId: PosterStyleId;
    headline: string;
    aspect: PosterAspect;
    previewDataUrl: string;
  }) => void;
}

const ASPECTS: PosterAspect[] = ["4:5", "2:3", "1:1"];

export function StudioPage({
  seed,
  onBackHome,
  onSavePoster,
}: StudioPageProps) {
  const [styleId, setStyleId] = useState<PosterStyleId>(seed.styleId);
  const activeStyle = getPosterStyle(styleId);

  const [copy, setCopy] = useState<PosterCopyState>(() => ({
    ...getPosterStyle(seed.styleId).defaultCopy,
    ...(seed.headline ? { headline: seed.headline } : {}),
    ...(seed.subline ? { subline: seed.subline } : {}),
    ...(seed.stamp ? { stamp: seed.stamp } : {}),
  }));
  const [aspect, setAspect] = useState<PosterAspect>("4:5");
  const [accentHex, setAccentHex] = useState<string>(activeStyle.swatches[0]);
  const [grainAmount, setGrainAmount] = useState<number>(18);
  const [showTypography, setShowTypography] = useState<boolean>(
    !seed.disableOverlayByDefault
  );

  const [customImageSrc, setCustomImageSrc] = useState<string | null>(
    seed.imageSrc ?? null
  );
  const [sourceKind, setSourceKind] = useState<"sample" | "upload" | "ai">(
    seed.imageSrc ? "upload" : "sample"
  );
  const [sourceTab, setSourceTab] = useState<"upload" | "ai">("upload");

  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [workerUrl, setWorkerUrl] = useState<string>(() => getSavedWorkerUrl());
  const [showWorkerConfig, setShowWorkerConfig] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [aiNotice, setAiNotice] = useState<{
    tone: "info" | "ok" | "error";
    text: string;
  } | null>(null);
  const [savedFlag, setSavedFlag] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const next = getPosterStyle(seed.styleId);
    setStyleId(seed.styleId);
    setCopy({
      ...next.defaultCopy,
      ...(seed.headline ? { headline: seed.headline } : {}),
      ...(seed.subline ? { subline: seed.subline } : {}),
      ...(seed.stamp ? { stamp: seed.stamp } : {}),
    });
    setAccentHex(next.swatches[0]);
    setCustomImageSrc(seed.imageSrc ?? null);
    setSourceKind(seed.imageSrc ? "upload" : "sample");
    setShowTypography(!seed.disableOverlayByDefault);
  }, [seed]);

  const handleSelectStyle = (nextId: PosterStyleId) => {
    const next = getPosterStyle(nextId);
    setStyleId(nextId);
    setCopy(next.defaultCopy);
    setAccentHex(next.swatches[0]);
    setShowTypography(true);
    setAiNotice(null);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomImageSrc(reader.result);
        setSourceKind("upload");
        setAiNotice(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetToSample = () => {
    setCustomImageSrc(null);
    setSourceKind("sample");
    setShowTypography(true);
    setAiNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerateAi = async () => {
    setIsGenerating(true);
    setAiNotice(null);
    const res = await generatePosterArtwork(activeStyle, aiPrompt, workerUrl);
    setIsGenerating(false);
    if (res.ok) {
      setCustomImageSrc(res.dataUrl);
      setSourceKind("ai");
      setAiNotice({
        tone: "ok",
        text: "New artwork generated and applied to your canvas.",
      });
    } else {
      setAiNotice({
        tone: res.code === "NOT_CONFIGURED" ? "info" : "error",
        text: res.message,
      });
      if (res.code === "NOT_CONFIGURED") {
        setShowWorkerConfig(true);
      }
    }
  };

  const handleSaveWorker = () => {
    saveWorkerUrl(workerUrl);
    setAiNotice({
      tone: "ok",
      text: workerUrl.trim()
        ? "Worker URL saved in this browser."
        : "Worker URL cleared.",
    });
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const slug = (copy.headline || styleId)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    exportPosterPng(canvasRef.current, `dropframe-${slug || "poster"}.png`);
  };

  const handleSaveClick = () => {
    if (!canvasRef.current) return;
    const previewDataUrl = canvasRef.current.toDataURL("image/jpeg", 0.86);
    onSavePoster({
      styleId,
      headline: copy.headline || activeStyle.name,
      aspect,
      previewDataUrl,
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const effectiveImageSrc = customImageSrc ?? activeStyle.sampleImage;
  const sourceBadgeLabel =
    sourceKind === "upload"
      ? "Selected artwork"
      : sourceKind === "ai"
      ? "AI artwork"
      : "Curated sample";

  return (
    <main className="pb-20">
      {/* Studio Action Bar */}
      <div className="border-b border-rule bg-paper-2">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule-2 bg-paper px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              Archive
            </button>
            <div className="h-5 w-px bg-rule" aria-hidden="true" />
            <h1 className="text-base font-bold text-ink sm:text-lg">
              {activeStyle.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div
              className="inline-flex rounded-md border border-rule-2 bg-paper p-0.5"
              role="group"
              aria-label="Poster aspect ratio"
            >
              {ASPECTS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspect(ratio)}
                  className={`cursor-pointer rounded-sm px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                    aspect === ratio
                      ? "bg-ink text-paper-2"
                      : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSaveClick}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule-2 bg-paper-2 px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-paper-3 whitespace-nowrap"
            >
              {savedFlag ? (
                <Check className="h-4 w-4 text-ok" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
              {savedFlag ? "Saved" : "Save"}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-paper-2 shadow-xs transition-colors hover:bg-accent-2 whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Download PNG
            </button>
          </div>
        </div>
      </div>

      {/* Spacious Two-Column Workspace */}
      <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Canvas Stage */}
        <section className="lg:col-span-7" aria-label="Poster canvas preview">
          <div className="flex flex-col items-center rounded-lg border border-rule bg-paper-3/70 p-6 sm:p-10">
            <PosterCanvas
              canvasRef={canvasRef}
              imageSrc={effectiveImageSrc}
              style={activeStyle}
              copy={copy}
              aspect={aspect}
              accentHex={accentHex}
              grainAmount={grainAmount}
              showTypography={showTypography}
            />

            <div className="mt-6 flex w-full max-w-[460px] flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
              <span className="inline-flex items-center rounded-full border border-rule bg-paper-2 px-3 py-1 font-mono text-xs font-medium text-ink-2">
                {sourceBadgeLabel}
              </span>
              <div className="flex items-center gap-3">
                {customImageSrc ? (
                  <button
                    type="button"
                    onClick={handleResetToSample}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink whitespace-nowrap"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Use blueprint sample
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setCopy(activeStyle.defaultCopy)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-2 hover:text-ink whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset text
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Controls Column */}
        <aside className="space-y-6 lg:col-span-5" aria-label="Poster controls">
          {/* Card 1: Style Picker */}
          <div className="rounded-lg border border-rule bg-paper-2 p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">Style Direction</h2>
              <span className="text-xs font-medium text-ink-2">
                {activeStyle.category}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2.5">
              {POSTER_STYLES.map((item) => {
                const selected = item.id === styleId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectStyle(item.id)}
                    title={item.name}
                    className={`cursor-pointer overflow-hidden rounded-sm border transition-opacity ${
                      selected
                        ? "border-ink ring-2 ring-accent"
                        : "border-rule opacity-80 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={item.sampleImage}
                      alt={item.name}
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card 2: Artwork Source */}
          <div className="rounded-lg border border-rule bg-paper-2 p-6 shadow-2xs">
            <h2 className="text-base font-bold text-ink">Artwork Source</h2>

            <div className="mt-4 grid grid-cols-2 rounded-md border border-rule bg-paper p-1">
              <button
                type="button"
                onClick={() => setSourceTab("upload")}
                className={`cursor-pointer rounded-sm py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  sourceTab === "upload"
                    ? "bg-paper-2 text-ink shadow-2xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => setSourceTab("ai")}
                className={`cursor-pointer rounded-sm py-1.5 text-sm font-semibold transition-colors whitespace-nowrap ${
                  sourceTab === "ai"
                    ? "bg-paper-2 text-ink shadow-2xs"
                    : "text-ink-2 hover:text-ink"
                }`}
              >
                AI Generate
              </button>
            </div>

            {sourceTab === "upload" ? (
              <div className="mt-4 space-y-4">
                <input
                  ref={fileInputRef}
                  id="poster-photo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
                <label
                  htmlFor="poster-photo-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-rule-2 bg-paper px-4 py-6 text-center transition-colors hover:border-ink hover:bg-paper-3/60"
                >
                  <Upload className="h-5 w-5 text-ink-2" />
                  <span className="mt-2 text-sm font-semibold text-ink">
                    Drop or browse your photo
                  </span>
                  <span className="mt-1 text-xs text-ink-2">
                    JPG, PNG, or WebP stays private in your browser
                  </span>
                </label>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-ink-2">
                    <label htmlFor="grain-slider">Print Grain</label>
                    <span className="font-mono">{grainAmount}%</span>
                  </div>
                  <input
                    id="grain-slider"
                    type="range"
                    min={0}
                    max={60}
                    value={grainAmount}
                    onChange={(e) => setGrainAmount(Number(e.target.value))}
                    className="mt-2 w-full accent-accent"
                  />
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="ai-prompt-input"
                    className="block text-xs font-medium text-ink-2"
                  >
                    Describe what should appear inside this {activeStyle.name}{" "}
                    poster
                  </label>
                  <textarea
                    id="ai-prompt-input"
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. vintage racing helmet resting on stone pedestal in bright sun"
                    className="mt-1.5 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerateAi}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-ink py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4" />
                  {isGenerating ? "Generating..." : "Generate Artwork"}
                </button>

                {aiNotice ? (
                  <p
                    role="status"
                    className={`rounded-md border px-3 py-2 text-xs leading-relaxed ${
                      aiNotice.tone === "error"
                        ? "border-accent/40 bg-accent/10 text-accent"
                        : aiNotice.tone === "ok"
                        ? "border-ok/40 bg-ok/10 text-ok"
                        : "border-rule-2 bg-paper text-ink-2"
                    }`}
                  >
                    {aiNotice.text}
                  </p>
                ) : null}

                <div className="border-t border-rule pt-3">
                  <button
                    type="button"
                    onClick={() => setShowWorkerConfig((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between text-xs font-semibold text-ink-2 hover:text-ink"
                  >
                    <span>Free Cloudflare AI Setup</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        showWorkerConfig ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {showWorkerConfig ? (
                    <div className="mt-3 space-y-2.5 rounded-md bg-paper p-3">
                      <p className="text-xs leading-relaxed text-ink-2">
                        Deploy{" "}
                        <code className="font-mono text-ink">
                          worker/cloudflare-flux-worker.js
                        </code>{" "}
                        on Cloudflare free tier and paste your Worker URL here.
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={workerUrl}
                          onChange={(e) => setWorkerUrl(e.target.value)}
                          placeholder="https://dropframe-ai.username.workers.dev"
                          className="min-w-0 flex-1 rounded-sm border border-rule-2 bg-paper-2 px-2.5 py-1.5 text-xs text-ink focus:border-ink focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveWorker}
                          className="cursor-pointer rounded-sm border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-paper-3 whitespace-nowrap"
                        >
                          Save URL
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            )}
          </div>

          {/* Card 3: Typography & Ink */}
          <div className="rounded-lg border border-rule bg-paper-2 p-6 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink">Typography & Ink</h2>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-2">
                <input
                  type="checkbox"
                  checked={showTypography}
                  onChange={(e) => setShowTypography(e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                Show text layer
              </label>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="headline-input"
                  className="block text-xs font-medium text-ink-2"
                >
                  Headline
                </label>
                <input
                  id="headline-input"
                  type="text"
                  maxLength={28}
                  value={copy.headline}
                  onChange={(e) =>
                    setCopy((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm font-medium text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="subline-input"
                    className="block text-xs font-medium text-ink-2"
                  >
                    Subline
                  </label>
                  <input
                    id="subline-input"
                    type="text"
                    maxLength={26}
                    value={copy.subline}
                    onChange={(e) =>
                      setCopy((prev) => ({ ...prev, subline: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="stamp-input"
                    className="block text-xs font-medium text-ink-2"
                  >
                    Corner Stamp
                  </label>
                  <input
                    id="stamp-input"
                    type="text"
                    maxLength={14}
                    value={copy.stamp}
                    onChange={(e) =>
                      setCopy((prev) => ({ ...prev, stamp: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-rule-2 bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-1">
                <span className="block text-xs font-medium text-ink-2">
                  Accent Ink
                </span>
                <div className="mt-2 flex items-center gap-3">
                  {activeStyle.swatches.map((hex) => {
                    const active = accentHex === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Select accent color ${hex}`}
                        onClick={() => setAccentHex(hex)}
                        style={{ backgroundColor: hex }}
                        className={`h-8 w-8 cursor-pointer rounded-full border-2 transition-transform ${
                          active
                            ? "scale-110 border-ink ring-2 ring-paper-2 ring-offset-2"
                            : "border-rule-2 hover:scale-105"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
