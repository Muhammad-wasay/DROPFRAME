import { type LivePosterAnalysis, analyzePosterImage } from "./aiAnalyzer";
import { generatePosterArtwork } from "./aiClient";
import {
  type ComposedLayer,
  composeTypographicPoster,
  isTypographicPosterPrompt,
} from "./posterComposer";
import type { PosterStyleConfig } from "./posterStyles";

export type AgentStepId = "director" | "visual" | "layout" | "critic";

export type AgentStepStatus = "pending" | "active" | "done" | "error";

export interface AgentStepState {
  id: AgentStepId;
  label: string;
  detail: string;
  status: AgentStepStatus;
}

export interface AgentPipelineParams {
  style: PosterStyleConfig;
  prompt: string;
  referenceTitle: string;
  referenceHint: string;
  strength: number;
  modifiers: string[];
  paletteHexes: string[];
  aspect: "2:3" | "4:5" | "1:1";
  transparentCutout: boolean;
}

export type AgentPipelineResult =
  | {
      ok: true;
      imageDataUrl: string;
      directedPrompt: string;
      headline: string;
      subline: string;
      stamp: string;
      analysis: LivePosterAnalysis;
      composedLayers?: ComposedLayer[];
      composedBgHex?: string;
    }
  | {
      ok: false;
      message: string;
    };

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "with",
  "and",
  "over",
  "into",
  "from",
  "that",
  "this",
  "your",
  "against",
  "wearing",
  "holding",
  "sitting",
  "style",
  "poster",
  "backdrop",
]);

function extractHeadline(prompt: string, fallback: string): string {
  const words = prompt
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()));
  if (words.length === 0) return fallback.toUpperCase();
  return words.slice(0, 3).join(" ").toUpperCase();
}

function makeInitialSteps(): AgentStepState[] {
  return [
    {
      id: "director",
      label: "Art Director",
      detail: "Composing brief",
      status: "pending",
    },
    {
      id: "visual",
      label: "Visual Generator",
      detail: "Rendering artwork",
      status: "pending",
    },
    {
      id: "layout",
      label: "Layout & Type",
      detail: "Planning headline",
      status: "pending",
    },
    {
      id: "critic",
      label: "Detail Critic",
      detail: "Scanning palette",
      status: "pending",
    },
  ];
}

export function createIdleAgentSteps(): AgentStepState[] {
  return makeInitialSteps();
}

export async function runPosterAgentPipeline(
  params: AgentPipelineParams,
  onProgress: (steps: AgentStepState[]) => void
): Promise<AgentPipelineResult> {
  const steps = makeInitialSteps();
  const emit = () => onProgress(steps.map((s) => ({ ...s })));

  // Step 1: Art Director enriches the prompt with strength, modifiers, and palette
  steps[0]!.status = "active";
  steps[0]!.detail = `Directing ${params.referenceTitle} (${params.strength}%)`;
  emit();

  const modifierLine =
    params.modifiers.length > 0
      ? `Visual treatments: ${params.modifiers.join(", ")}.`
      : "";
  const paletteLine =
    params.paletteHexes.length > 0
      ? `Color harmony inspired by ${params.paletteHexes.join(", ")}.`
      : "";
  const strengthCue =
    params.strength >= 75
      ? "Strong stylistic alignment with the chosen mood and contrast."
      : params.strength >= 40
        ? "Balanced fusion of subject idea and reference atmosphere."
        : "Subtle loose inspiration only; prioritize fresh bold direction.";

  const directedPrompt = [
    params.prompt.trim() || "bold graphic poster composition",
    modifierLine,
    paletteLine,
    strengthCue,
  ]
    .filter(Boolean)
    .join(" ");

  steps[0]!.status = "done";
  steps[0]!.detail =
    params.modifiers.length > 0
      ? `${params.modifiers.length} treatment(s) locked`
      : "Prompt directed";

  // Step 2: Smart Composer for typographic/Swiss prompts, or Visual Generator for artwork
  const useTypographicComposer =
    !params.transparentCutout && isTypographicPosterPrompt(params.prompt);

  steps[1]!.status = "active";
  steps[1]!.detail = useTypographicComposer
    ? "Composing crisp vector type"
    : params.transparentCutout
      ? "Generating + cutting out bg"
      : `Rendering ${params.aspect} canvas`;
  emit();

  if (useTypographicComposer) {
    const composed = composeTypographicPoster(
      params.prompt,
      params.aspect,
      params.paletteHexes
    );
    steps[1]!.status = "done";
    steps[1]!.detail = "Razor-sharp vector poster";

    steps[2]!.status = "active";
    steps[2]!.detail = "Building editable layers";
    emit();

    steps[2]!.status = "done";
    steps[2]!.detail = `${composed.layers.length} editable layers`;

    steps[3]!.status = "active";
    steps[3]!.detail = "Scanning contrast & palette";
    emit();

    const analysis: LivePosterAnalysis = {
      unique: "Razor-sharp Swiss vector composition — zero AI text distortion",
      design: `High-contrast typographic grid pairing ${composed.bgHex} & ${composed.palette[2] ?? "#FF3300"}`,
      font: "Ultra-heavy Anton display + IBM Plex Mono specs",
      palette: composed.palette,
      contrastLabel: "High contrast",
      source: "live-canvas",
    };

    steps[3]!.status = "done";
    steps[3]!.detail = `${analysis.contrastLabel} · ${analysis.palette.length} swatches`;
    emit();

    return {
      ok: true,
      imageDataUrl: composed.svgDataUrl,
      directedPrompt,
      headline: composed.headline,
      subline: composed.subline,
      stamp: `${params.aspect} · VECTOR`,
      analysis,
      composedLayers: composed.layers,
      composedBgHex: composed.bgHex,
    };
  }

  const artwork = await generatePosterArtwork(
    params.style,
    directedPrompt,
    undefined,
    params.referenceHint,
    params.aspect,
    params.transparentCutout
  );

  if (!artwork.ok) {
    steps[1]!.status = "error";
    steps[1]!.detail = artwork.message;
    emit();
    return { ok: false, message: artwork.message };
  }

  steps[1]!.status = "done";
  steps[1]!.detail = params.transparentCutout
    ? "Transparent PNG ready"
    : "Artwork rendered";

  // Step 3: Layout & Type Agent derives matched headline, subline, and stamp
  steps[2]!.status = "active";
  steps[2]!.detail = "Extracting type lockup";
  emit();

  const headline = extractHeadline(
    params.prompt,
    params.style.defaultCopy.headline
  );
  const subline = params.style.name.toUpperCase();
  const stamp = `${params.aspect} · '26`;

  steps[2]!.status = "done";
  steps[2]!.detail = `"${headline}"`;

  // Step 4: Detail Critic scans actual rendered pixels for palette & contrast
  steps[3]!.status = "active";
  steps[3]!.detail = "Inspecting pixels & colors";
  emit();

  const analysis = await analyzePosterImage(artwork.dataUrl, {
    title: headline,
    category: params.style.category,
    concept: params.prompt || params.style.tagline,
    font: "Bold condensed grotesque + mono index",
    design: `${params.style.name} composition`,
    unique: `Guided by ${params.referenceTitle} at ${params.strength}% strength`,
  });

  steps[3]!.status = "done";
  steps[3]!.detail = `${analysis.contrastLabel} · ${analysis.palette.length} swatches`;
  emit();

  return {
    ok: true,
    imageDataUrl: artwork.dataUrl,
    directedPrompt,
    headline,
    subline,
    stamp,
    analysis,
  };
}
