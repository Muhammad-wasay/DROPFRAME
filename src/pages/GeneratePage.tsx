import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Minus,
  Paintbrush,
  Palette,
  Plus,
  RefreshCw,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Wand2,
  Zap,
} from "lucide-react";
import RefineFrame from "../components/RefineFrame";
import {
  type AgentStepState,
  createIdleAgentSteps,
  runPosterAgentPipeline,
} from "../lib/posterAgents";
import type { ComposedLayer } from "../lib/posterComposer";
import {
  type PosterAspect,
  type PosterStyleId,
  getPosterStyle,
} from "../lib/posterStyles";
import {
  REFERENCE_THEMES,
  type ReferencePosterItem,
  type ReferenceThemeId,
  getReferenceTheme,
} from "../lib/referenceThemes";

interface GeneratePageProps {
  initialThemeId?: ReferenceThemeId;
  initialPrompt?: string;
  onProceedToEditor: (payload: {
    styleId: PosterStyleId;
    imageSrc: string;
    headline?: string;
    subline?: string;
    isCutout?: boolean;
    composedLayers?: ComposedLayer[];
    composedBgHex?: string;
  }) => void;
}

const THEME_PROMPTS: Record<ReferenceThemeId, string[]> = {
  "pixel-y2k": [
    "Street fashion portrait wearing tinted retro sunglasses against a hot pink studio backdrop, risograph textures, Y2K aesthetic",
    "Iridescent liquid chrome 3D sculpture floating over an electric cobalt pixel grid with acid lime sparkles",
    "Retro 8-bit smiley starburst floating over pink and blue checkerboard collage with bold geometric framing",
  ],
  "graffiti-street": [
    "Low-angle 35mm analog film shot of a skateboarder mid-air against a deep cobalt sky with puffy white clouds",
    "Raw matte charcoal street poster with neon pink and acid lime spray-paint stencil arcs and xerox grit",
    "Dramatic monochrome street portrait framed by torn wheatpaste paper strips and bold orange paint marks",
  ],
  "pop-cartoon": [
    "Bold cel-shaded anime streetwear character perched on a retro CRT TV, solid canary yellow backdrop, crisp black ink outlines",
    "Playful comic pop-art explosion with thick black ink halftone dots, vermilion sunburst, and loud primary energy",
    "Vibrant cartoon sneaker floating through layered cobalt, yellow, and red paper-cut waves",
  ],
  "bold-editorial": [
    "Quiet afternoon studio portrait in a dark hoodie on warm-stone concrete with dramatic window shadows and wide headroom",
    "High-energy motion-blurred runner against a solid bold vermilion red editorial backdrop, Swiss magazine framing",
    "Architectural chrome chair casting sharp sunlight stripes against a deep cobalt studio wall",
  ],
  "brutalist-cyber": [
    "Classical marble bust sculpture sliced vertically with dark digital glitch distortion and a neon vermilion block",
    "Glowing 3D wireframe globe suspended on matte black brutalist stock with subtle violet glow and acid lime accents",
    "Monumental black geometric blocks locking cleanly across textured off-white cotton archival paper",
  ],
};

const MODIFIER_CHIPS = [
  "Add Bold Typography",
  "Halftone Textures",
  "Neon Splatters",
  "Metallic Foil",
] as const;

const PALETTE_PRESETS: Array<{ id: string; label: string; hexes: string[] }> = [
  {
    id: "y2k-pop",
    label: "Y2K Neon Pop",
    hexes: ["#121210", "#1D4ED8", "#FF4DA6", "#DDF542", "#F4C430"],
  },
  {
    id: "swiss-ink",
    label: "Swiss Primary",
    hexes: ["#121210", "#E63B2E", "#1D4ED8", "#F4C430", "#F7F6F2"],
  },
  {
    id: "acid-street",
    label: "Acid Street",
    hexes: ["#141412", "#C8FF00", "#FF2E88", "#F7F6F2", "#52504A"],
  },
  {
    id: "warm-editorial",
    label: "Warm Stone",
    hexes: ["#2F241C", "#EA580C", "#D97706", "#EAE2D6", "#121210"],
  },
];

const THEME_ICONS: Record<ReferenceThemeId, typeof Sparkles> = {
  "pixel-y2k": Sparkles,
  "graffiti-street": Paintbrush,
  "pop-cartoon": Zap,
  "bold-editorial": Layers,
  "brutalist-cyber": Wand2,
};

const ASPECT_RATIO_CSS: Record<PosterAspect, string> = {
  "2:3": "2 / 3",
  "4:5": "4 / 5",
  "1:1": "1 / 1",
};

export function GeneratePage({
  initialThemeId = "pixel-y2k",
  initialPrompt,
  onProceedToEditor,
}: GeneratePageProps) {
  const [themeId, setThemeId] = useState<ReferenceThemeId>(initialThemeId);
  const activeTheme = getReferenceTheme(themeId);

  const [selectedRef, setSelectedRef] = useState<ReferencePosterItem>(
    () => activeTheme.references[0]!
  );
  const [prompt, setPrompt] = useState<string>(
    () => initialPrompt ?? THEME_PROMPTS[initialThemeId]?.[0] ?? ""
  );

  useEffect(() => {
    setThemeId(initialThemeId);
    const nextTheme = getReferenceTheme(initialThemeId);
    setSelectedRef(nextTheme.references[0]!);
    if (initialPrompt && initialPrompt.trim()) {
      setPrompt(initialPrompt);
    }
  }, [initialThemeId, initialPrompt]);
  const [activeModifiers, setActiveModifiers] = useState<string[]>([
    "Halftone Textures",
  ]);
  const [aspect, setAspect] = useState<PosterAspect>("2:3");
  const [strength, setStrength] = useState<number>(85);
  const [paletteId, setPaletteId] = useState<string>(PALETTE_PRESETS[0]!.id);
  const [transparentCutout, setTransparentCutout] = useState<boolean>(false);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(100);

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedHeadline, setGeneratedHeadline] = useState<
    string | undefined
  >(undefined);
  const [generatedSubline, setGeneratedSubline] = useState<string | undefined>(
    undefined
  );
  const [composedLayers, setComposedLayers] = useState<
    ComposedLayer[] | undefined
  >(undefined);
  const [composedBgHex, setComposedBgHex] = useState<string | undefined>(
    undefined
  );
  const [livePalette, setLivePalette] = useState<string[] | null>(null);
  const [agentSteps, setAgentSteps] = useState<AgentStepState[]>(() =>
    createIdleAgentSteps()
  );
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [refineStatus, setRefineStatus] = useState<
    "idle" | "generating" | "complete" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activePalette = useMemo(
    () => PALETTE_PRESETS.find((p) => p.id === paletteId) ?? PALETTE_PRESETS[0]!,
    [paletteId]
  );

  const handleSelectTheme = (nextThemeId: ReferenceThemeId) => {
    const nextTheme = getReferenceTheme(nextThemeId);
    setThemeId(nextThemeId);
    setSelectedRef(nextTheme.references[0]!);
    setPrompt(THEME_PROMPTS[nextThemeId]?.[0] ?? "");
    setErrorMsg(null);
  };

  const handleToggleModifier = (mod: string) => {
    setActiveModifiers((current) =>
      current.includes(mod)
        ? current.filter((item) => item !== mod)
        : [...current, mod]
    );
  };

  const handleSurpriseMe = () => {
    const list = THEME_PROMPTS[themeId] ?? [];
    if (list.length === 0) return;
    const currentIdx = list.indexOf(prompt.trim());
    setPrompt(list[(currentIdx + 1) % list.length] ?? list[0]!);
    const refs = activeTheme.references;
    const refIdx = refs.findIndex((r) => r.id === selectedRef.id);
    setSelectedRef(refs[(refIdx + 1) % refs.length] ?? refs[0]!);
  };

  const handleRemixStyle = () => {
    const refs = activeTheme.references;
    const idx = refs.findIndex((r) => r.id === selectedRef.id);
    const nextRef = refs[(idx + 1) % refs.length] ?? refs[0]!;
    setSelectedRef(nextRef);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setRefineStatus("generating");
    setErrorMsg(null);

    const style = getPosterStyle(selectedRef.styleId);
    const result = await runPosterAgentPipeline(
      {
        style,
        prompt,
        referenceTitle: selectedRef.title,
        referenceHint: selectedRef.aiPromptHint,
        strength,
        modifiers: activeModifiers,
        paletteHexes: activePalette.hexes,
        aspect,
        transparentCutout,
      },
      (steps) => setAgentSteps(steps)
    );

    setIsGenerating(false);
    if (result.ok) {
      setGeneratedImage(result.imageDataUrl);
      setGeneratedHeadline(result.headline);
      setGeneratedSubline(result.subline);
      setComposedLayers(result.composedLayers);
      setComposedBgHex(result.composedBgHex);
      setLivePalette(result.analysis.palette);
      setRefineStatus("complete");
    } else {
      setRefineStatus("error");
      setErrorMsg(result.message);
    }
  };

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setGeneratedImage(reader.result);
        setGeneratedHeadline(undefined);
        setGeneratedSubline(undefined);
        setComposedLayers(undefined);
        setComposedBgHex(undefined);
        setRefineStatus("complete");
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadPreview = () => {
    const targetSrc = generatedImage ?? selectedRef.image;
    const ext = targetSrc.startsWith("data:image/png")
      ? "png"
      : targetSrc.endsWith(".svg")
        ? "svg"
        : "jpg";
    const slug = (generatedHeadline ?? selectedRef.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.href = targetSrc;
    link.download = `dropframe-${slug || "poster"}.${ext}`;
    link.click();
  };

  const handleOpenInEditor = () => {
    onProceedToEditor({
      styleId: selectedRef.styleId,
      imageSrc: generatedImage ?? selectedRef.image,
      headline: generatedHeadline ?? (generatedImage ? undefined : selectedRef.title),
      subline: generatedSubline,
      isCutout: transparentCutout,
      composedLayers,
      composedBgHex,
    });
  };

  const activeSwatches = livePalette ?? activePalette.hexes;
  const previewSrc = generatedImage ?? selectedRef.image;
  const hasAgentActivity =
    isGenerating || agentSteps.some((s) => s.status !== "pending");

  return (
    <main className="relative mx-auto max-w-7xl overflow-x-clip px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Subtle organic wave accent ribbon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-[-80px] top-[-12px] z-0 h-[180px] w-[calc(100%+160px)] opacity-45 sm:h-[210px]"
      >
        <path
          d="M-30,68 C40,24 125,20 205,58 C275,92 365,44 455,66 C535,86 610,48 700,82 C785,114 875,78 965,116 C1050,152 1140,126 1235,168 C1320,206 1395,194 1475,232 L1475,240 L-30,240 Z"
          fill="#F4C430"
          fillOpacity="0.28"
        />
        <path
          d="M-30,96 C55,58 145,58 230,90 C310,120 395,78 485,102 C565,124 645,92 735,122 C820,150 905,118 995,152 C1080,184 1165,164 1255,202 C1335,236 1405,224 1475,236 L1475,240 L-30,240 Z"
          fill="#DDF542"
          fillOpacity="0.32"
        />
      </svg>

      {/* Clean Calm Studio Header */}
      <header className="relative z-10 max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          AI Poster Generator
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-2 sm:text-base">
          Choose a direction, describe your poster, and refine it in Studio.
        </p>
      </header>

      {/* Main 2-Column Studio Workspace */}
      <div className="relative z-10 mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* LEFT COLUMN: Prompt First + Collapsible Advanced + Compact Ref Picker */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Card 1: Prompt & Generate (top priority) */}
          <section className="rounded-2xl border border-rule-2 bg-paper-2 p-4 shadow-2xs sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="gen-prompt-input"
                className="font-display text-sm font-bold text-ink"
              >
                Describe your poster
              </label>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rule-2 bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-[#DDF542] hover:text-[#121210]"
              >
                <Shuffle className="h-3 w-3" />
                Surprise Me
              </button>
            </div>

            <textarea
              id="gen-prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your poster scene, subject, mood, and lighting..."
              className="mt-3 w-full rounded-xl border border-rule-2 bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
            />

            {/* Primary & Secondary Actions */}
            <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-b-[3px] border-b-[#DDF542] bg-ink px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-paper-2 uppercase transition-all hover:bg-accent hover:text-paper-2 disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-3"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin text-paper-2" />
                ) : (
                  <Sparkles className="h-4 w-4 text-paper-2" />
                )}
                {isGenerating ? "Generating..." : "Generate Poster"}
              </button>

              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
                id="gen-upload-input"
              />
              <label
                htmlFor="gen-upload-input"
                className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rule-2 bg-paper px-3 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3 sm:col-span-2"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload
              </label>
            </div>

            {/* Collapsible Advanced Options */}
            <div className="mt-3.5 border-t border-rule pt-3">
              <button
                type="button"
                aria-expanded={showAdvanced}
                onClick={() => setShowAdvanced((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-left text-xs font-semibold text-ink-2 transition-colors hover:text-ink"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Advanced Options
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="rounded-full border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-2">
                    {aspect} · {strength}%{transparentCutout ? " · Cutout" : ""}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      showAdvanced ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </button>

              {showAdvanced ? (
                <div className="mt-3 space-y-3.5 rounded-xl border border-rule bg-paper p-3.5">
                  {/* Style Modifier Chips */}
                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold text-ink-2">
                      Style Modifiers
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {MODIFIER_CHIPS.map((mod) => {
                        const active = activeModifiers.includes(mod);
                        return (
                          <button
                            key={mod}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleToggleModifier(mod)}
                            className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              active
                                ? "border-ink bg-ink text-paper-2"
                                : "border-rule-2 bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
                            }`}
                          >
                            {active ? "✓ " : "+ "}
                            {mod}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Transparent Cutout Toggle */}
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-rule bg-paper-2 px-3 py-2">
                    <div>
                      <span className="block text-xs font-semibold text-ink">
                        Transparent Cutout
                      </span>
                      <span className="block text-[10px] text-ink-3">
                        Remove solid background for layered editing
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={transparentCutout}
                      onChange={(e) => setTransparentCutout(e.target.checked)}
                      className="h-4 w-4 accent-ink"
                    />
                  </label>

                  {/* Aspect, Strength, Palette */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="gen-aspect-select"
                        className="mb-1 block text-[11px] font-semibold text-ink-2"
                      >
                        Aspect Ratio
                      </label>
                      <select
                        id="gen-aspect-select"
                        value={aspect}
                        onChange={(e) =>
                          setAspect(e.target.value as PosterAspect)
                        }
                        className="w-full cursor-pointer rounded-lg border border-rule-2 bg-paper-2 px-2 py-1.5 text-xs font-semibold text-ink"
                      >
                        <option value="2:3">2:3 Poster</option>
                        <option value="4:5">4:5 Editorial</option>
                        <option value="1:1">1:1 Square</option>
                      </select>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between">
                        <label
                          htmlFor="gen-strength-range"
                          className="text-[11px] font-semibold text-ink-2"
                        >
                          Strength
                        </label>
                        <span className="font-mono text-[10px] font-bold text-ink">
                          {strength}%
                        </span>
                      </div>
                      <input
                        id="gen-strength-range"
                        type="range"
                        min={15}
                        max={100}
                        step={5}
                        value={strength}
                        onChange={(e) => setStrength(Number(e.target.value))}
                        className="mt-1.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-rule-2 accent-ink"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="gen-palette-select"
                        className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-ink-2"
                      >
                        <Palette className="h-3 w-3" />
                        Palette
                      </label>
                      <select
                        id="gen-palette-select"
                        value={paletteId}
                        onChange={(e) => setPaletteId(e.target.value)}
                        className="w-full cursor-pointer rounded-lg border border-rule-2 bg-paper-2 px-2 py-1.5 text-xs font-semibold text-ink"
                      >
                        {PALETTE_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Compact 4-Agent Pipeline Progress Strip */}
            {hasAgentActivity ? (
              <div
                aria-live="polite"
                className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-rule bg-paper p-3 sm:grid-cols-4"
              >
                {agentSteps.map((step, idx) => (
                  <div
                    key={step.id}
                    className={`rounded-lg border px-2.5 py-2 transition-colors ${
                      step.status === "active"
                        ? "border-ink bg-[#DDF542]/40"
                        : step.status === "done"
                          ? "border-rule-2 bg-paper-2"
                          : step.status === "error"
                            ? "border-accent/50 bg-accent/10"
                            : "border-transparent bg-paper-3/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[9px] font-bold text-ink-3">
                        0{idx + 1}
                      </span>
                      {step.status === "done" ? (
                        <Check className="h-3 w-3 text-ok" />
                      ) : step.status === "active" ? (
                        <Loader2 className="h-3 w-3 animate-spin text-ink" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] font-bold text-ink">
                      {step.label}
                    </p>
                    <p className="truncate text-[10px] text-ink-2">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {errorMsg ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-xs font-medium text-accent"
              >
                {errorMsg}
              </p>
            ) : null}
          </section>

          {/* Card 2: Compact Reference Style Picker */}
          <section className="rounded-2xl border border-rule-2 bg-paper-2 p-4 shadow-2xs sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-ink">
                Reference Style
              </h2>
              <span className="font-mono text-[11px] text-ink-3">
                {activeTheme.name}
              </span>
            </div>

            {/* Compact Theme Pills */}
            <div
              role="tablist"
              aria-label="Poster reference categories"
              className="mb-3 flex flex-wrap items-center gap-1.5"
            >
              {REFERENCE_THEMES.map((theme) => {
                const Icon = THEME_ICONS[theme.id];
                const isActive = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTheme(theme.id)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      isActive
                        ? "border-ink bg-ink text-paper-2"
                        : "border-rule-2 bg-paper text-ink-2 hover:border-ink hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {theme.name}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {activeTheme.references.map((ref) => {
                const isSelected = ref.id === selectedRef.id;
                return (
                  <button
                    key={ref.id}
                    type="button"
                    onClick={() => setSelectedRef(ref)}
                    title={ref.title}
                    className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-paper text-left transition-all ${
                      isSelected
                        ? "border-ink ring-2 ring-[#DDF542]/80"
                        : "border-rule hover:border-ink/50"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                      <img
                        src={ref.image}
                        alt={ref.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {isSelected ? (
                        <span className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-ink bg-[#DDF542] text-[#121210] shadow-2xs">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      ) : null}
                    </div>
                    <span className="truncate px-2 py-1.5 text-[11px] font-semibold text-ink">
                      {ref.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Clean Preview Canvas */}
        <section className="lg:col-span-7">
          <div className="sticky top-24 flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 shadow-2xs">
            {/* Canvas Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-2 px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold tracking-wider text-ink uppercase">
                  Preview Canvas
                </span>
                <span className="hidden h-3.5 w-px bg-rule-2 sm:inline-block" />
                <span className="font-mono text-[11px] text-ink-2">
                  {selectedRef.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-ink-3">
                  {aspect}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF542] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#121210] uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#121210]" />
                  Live
                </span>
              </div>
            </div>

            {/* Subtle Graph-Paper Canvas Stage */}
            <div
              className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden p-5 sm:min-h-[540px] sm:p-7"
              style={{
                backgroundColor: "#F6F5F0",
                backgroundImage:
                  "linear-gradient(to right, rgba(18,18,16,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(18,18,16,0.05) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            >
              {/* Floating Top Canvas Toolbar */}
              <div className="mb-4 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-rule-2 bg-paper-2/95 p-1 shadow-xs backdrop-blur-xs">
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerate}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-paper-3 disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Re-Roll
                </button>
                <button
                  type="button"
                  onClick={handleRemixStyle}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-paper-3"
                >
                  <Shuffle className="h-3 w-3" />
                  Remix Style
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-paper-3"
                >
                  <Download className="h-3 w-3" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={handleOpenInEditor}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-[#DDF542] hover:text-[#121210]"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open in Editor
                </button>
              </div>

              {/* Figma-style Selected Artwork Frame with 8px Corner Handles */}
              <div
                className="relative transition-transform duration-200"
                style={{
                  width: "100%",
                  maxWidth: "360px",
                  transform: `scale(${zoom / 100})`,
                }}
              >
                <div className="relative border border-ink/40 bg-paper-2/40 p-1 shadow-md">
                  {/* 4 corner selection handles */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-1 -top-1 z-20 h-2 w-2 border border-ink bg-paper-2"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-1 -top-1 z-20 h-2 w-2 border border-ink bg-paper-2"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 -left-1 z-20 h-2 w-2 border border-ink bg-paper-2"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-1 -right-1 z-20 h-2 w-2 border border-ink bg-paper-2"
                  />

                  <div
                    className="relative w-full overflow-hidden rounded-sm"
                    style={{ aspectRatio: ASPECT_RATIO_CSS[aspect] }}
                  >
                    {refineStatus === "idle" && !generatedImage ? (
                      <div className="relative h-full w-full">
                        <img
                          src={selectedRef.image}
                          alt={selectedRef.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-3 bottom-3 rounded-lg bg-[#121210]/85 px-3 py-2 text-center backdrop-blur-xs">
                          <p className="font-mono text-[10px] font-bold tracking-wider text-[#DDF542] uppercase">
                            Reference Preview
                          </p>
                          <p className="text-[11px] text-[#F7F6F2]/90">
                            Click{" "}
                            <strong className="text-[#F7F6F2]">
                              Generate Poster
                            </strong>{" "}
                            to create an original AI variation
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div
                        className="h-full w-full"
                        style={
                          transparentCutout
                            ? {
                                backgroundImage:
                                  "linear-gradient(45deg, #e5e5e0 25%, transparent 25%), linear-gradient(-45deg, #e5e5e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e5e0 75%), linear-gradient(-45deg, transparent 75%, #e5e5e0 75%)",
                                backgroundSize: "16px 16px",
                                backgroundPosition:
                                  "0 0, 0 8px, 8px -8px, -8px 0px",
                              }
                            : undefined
                        }
                      >
                        <RefineFrame
                          status={
                            refineStatus === "error"
                              ? "error"
                              : isGenerating
                                ? "generating"
                                : "complete"
                          }
                          aspectRatio={ASPECT_RATIO_CSS[aspect]}
                          width={350}
                          radius={4}
                          background="#181816"
                          color="#F7F6F2"
                          stageDuration={420}
                          sweep={true}
                          showStatus={true}
                          hideAfter={1300}
                          onRetry={handleGenerate}
                        >
                          <img
                            src={previewSrc}
                            alt="Generated poster artwork"
                            className={`h-full w-full ${
                              transparentCutout ? "object-contain" : "object-cover"
                            }`}
                          />
                        </RefineFrame>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Palette Swatches + Zoom + CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 px-4 py-3 sm:px-5">
              <div className="flex items-center gap-1.5">
                {activeSwatches.slice(0, 5).map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    style={{ backgroundColor: hex }}
                    className="h-5 w-5 rounded-sm border border-ink/20"
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-full border border-rule-2 bg-paper px-1.5 py-0.5">
                  <button
                    type="button"
                    aria-label="Zoom out preview"
                    onClick={() => setZoom((z) => Math.max(90, z - 10))}
                    className="cursor-pointer rounded-full p-1 text-ink-2 hover:bg-paper-3 hover:text-ink"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[36px] text-center font-mono text-[10px] font-semibold text-ink">
                    {zoom}%
                  </span>
                  <button
                    type="button"
                    aria-label="Zoom in preview"
                    onClick={() => setZoom((z) => Math.min(110, z + 10))}
                    className="cursor-pointer rounded-full p-1 text-ink-2 hover:bg-paper-3 hover:text-ink"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInEditor}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent whitespace-nowrap"
                >
                  <span>Send to Studio Editor</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-paper-2" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
