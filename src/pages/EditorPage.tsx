import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bookmark,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Hexagon,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  Redo2,
  Scissors,
  Search,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Undo2,
  Wand2,
  X,
} from "lucide-react";
import {
  type FabricEditorHandle,
  FabricPosterCanvas,
  type SelectionInfo,
} from "../components/FabricPosterCanvas";
import { generateObjectGraphic } from "../lib/aiClient";
import {
  BACKGROUND_CATEGORIES,
  BACKGROUND_LIBRARY,
  type BackgroundCategory,
} from "../lib/backgroundLibrary";
import { EDITABLE_TEMPLATES } from "../lib/editableTemplates";
import type { ComposedLayer } from "../lib/posterComposer";
import {
  type PosterAspect,
  type PosterCopyState,
  type PosterStyleId,
  getPosterDimensions,
  getPosterStyle,
} from "../lib/posterStyles";
import {
  ALL_STICKERS,
  STICKER_CATEGORY_IDS,
  STICKER_LIBRARY,
  type StickerCategoryId,
  type StudioStickerItem,
  VECTOR_SHAPES,
} from "../lib/stickerLibrary";

export interface EditorSeed {
  styleId: PosterStyleId;
  imageSrc?: string;
  headline?: string;
  subline?: string;
  stamp?: string;
  isCutout?: boolean;
  composedLayers?: ComposedLayer[];
  composedBgHex?: string;
  disableOverlayByDefault?: boolean;
}

interface EditorPageProps {
  seed: EditorSeed;
  onBackToGenerate: () => void;
  onSavePoster: (payload: {
    styleId: PosterStyleId;
    headline: string;
    aspect: PosterAspect;
    previewDataUrl: string;
  }) => void;
}

type MenuTab =
  | "templates"
  | "elements"
  | "shapes"
  | "backgrounds"
  | "text"
  | "effects"
  | "ai"
  | "colors";

const GLOW_SWATCHES = [
  "#DDF542",
  "#FF4DA6",
  "#67E8F9",
  "#FF3300",
  "#F4C430",
  "#FDFCFA",
];

const CANVAS_BG_SWATCHES = [
  "#F7F6F2",
  "#121210",
  "#DDF542",
  "#F4C430",
  "#FF3300",
  "#1D4ED8",
  "#FF4DA6",
  "#C7B8FF",
];

const FONT_PRESETS = [
  { label: "Anton Bold", sample: "BIG TITLE", family: "Anton, sans-serif" },
  { label: "Heavy Display", sample: "DROP FRAME", family: "Dela Gothic One, sans-serif" },
  { label: "Pixel 8-Bit", sample: "PIXEL 8-BIT", family: "Silkscreen, monospace" },
  { label: "Bubble Pop", sample: "BUBBLE POP", family: "Rubik Bubbles, sans-serif" },
  { label: "Editorial Serif", sample: "Editorial Serif", family: "Playfair Display, serif" },
  { label: "Tech Mono", sample: "TECH MONO", family: "IBM Plex Mono, monospace" },
];

const MENU_ITEMS: Array<{
  id: MenuTab;
  label: string;
  title: string;
  icon: typeof Shapes;
}> = [
  { id: "templates", label: "Templates", title: "Editable Posters", icon: LayoutTemplate },
  { id: "elements", label: "Elements", title: "168+ Stickers", icon: Shapes },
  { id: "shapes", label: "Shapes", title: "Vector Shapes", icon: Hexagon },
  { id: "backgrounds", label: "Backdrop", title: "160+ Backgrounds", icon: ImageIcon },
  { id: "text", label: "Text", title: "Typography & Fonts", icon: Type },
  { id: "effects", label: "Effects", title: "Outline, Glow & Effects", icon: SlidersHorizontal },
  { id: "ai", label: "AI Add", title: "Add Object with AI", icon: Wand2 },
  { id: "colors", label: "Colors", title: "Ink & Palette", icon: Palette },
];

const ASPECTS: PosterAspect[] = ["4:5", "2:3", "1:1"];

const CHECKER_BG_STYLE = {
  backgroundColor: "#F6F5F0",
  backgroundImage:
    "linear-gradient(45deg, rgba(18,18,16,0.06) 25%, transparent 25%), linear-gradient(-45deg, rgba(18,18,16,0.06) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(18,18,16,0.06) 75%), linear-gradient(-45deg, transparent 75%, rgba(18,18,16,0.06) 75%)",
  backgroundSize: "12px 12px",
  backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
};

export function EditorPage({
  seed,
  onBackToGenerate,
  onSavePoster,
}: EditorPageProps) {
  const [styleId] = useState<PosterStyleId>(seed.styleId);
  const activeStyle = getPosterStyle(styleId);

  const [copy, setCopy] = useState<PosterCopyState>(() => ({
    ...getPosterStyle(seed.styleId).defaultCopy,
    ...(seed.headline ? { headline: seed.headline } : {}),
    ...(seed.subline ? { subline: seed.subline } : {}),
    ...(seed.stamp ? { stamp: seed.stamp } : {}),
  }));
  const [aspect, setAspect] = useState<PosterAspect>("4:5");
  const [accentHex, setAccentHex] = useState<string>(activeStyle.swatches[0]);
  const [canvasBgHex, setCanvasBgHex] = useState<string>(
    seed.composedBgHex ?? activeStyle.paperHex
  );
  const [showTypography, setShowTypography] = useState<boolean>(
    !seed.disableOverlayByDefault
  );
  const [selection, setSelection] = useState<SelectionInfo>({
    hasSelection: false,
    colors: [],
    isText: false,
    hasNoFill: false,
    strokeColor: "#121210",
    strokeWidth: 0,
    opacity: 1,
  });
  const [historyState, setHistoryState] = useState<{
    canUndo: boolean;
    canRedo: boolean;
  }>({ canUndo: false, canRedo: false });

  const [outlineEnabled, setOutlineEnabled] = useState<boolean>(false);
  const [outlineColor, setOutlineColor] = useState<string>("#121210");
  const [outlineWidth, setOutlineWidth] = useState<number>(4);
  const [glowEnabled, setGlowEnabled] = useState<boolean>(false);
  const [glowColor, setGlowColor] = useState<string>("#DDF542");
  const [glowBlur, setGlowBlur] = useState<number>(22);
  const [shadowMode, setShadowMode] = useState<"none" | "hard" | "soft">("none");
  const [opacityPct, setOpacityPct] = useState<number>(100);

  const [activeMenu, setActiveMenu] = useState<MenuTab | null>("elements");
  const [stickerCat, setStickerCat] = useState<StickerCategoryId>("Y2K & Pixel");
  const [stickerQuery, setStickerQuery] = useState<string>("");
  const [bgCat, setBgCat] = useState<BackgroundCategory>("Bubble & Organic");
  const [selectedFont, setSelectedFont] = useState<string>(
    FONT_PRESETS[0]!.family
  );
  const [objectPrompt, setObjectPrompt] = useState<string>("");
  const [isAddingObject, setIsAddingObject] = useState<boolean>(false);
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);
  const [objectStatus, setObjectStatus] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState<boolean>(false);

  const editorRef = useRef<FabricEditorHandle | null>(null);

  useEffect(() => {
    const next = getPosterStyle(seed.styleId);
    setCopy({
      ...next.defaultCopy,
      ...(seed.headline ? { headline: seed.headline } : {}),
      ...(seed.subline ? { subline: seed.subline } : {}),
      ...(seed.stamp ? { stamp: seed.stamp } : {}),
    });
    setAccentHex(next.swatches[0]);
    setCanvasBgHex(seed.composedBgHex ?? next.paperHex);
    setShowTypography(!seed.disableOverlayByDefault);
  }, [seed]);

  const visibleStickers = useMemo(() => {
    const q = stickerQuery.trim().toLowerCase();
    if (!q) return STICKER_LIBRARY[stickerCat];
    return ALL_STICKERS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [stickerCat, stickerQuery]);

  const handleToggleMenu = (tab: MenuTab) => {
    setActiveMenu((current) => (current === tab ? null : tab));
  };

  const handleStickerClick = (item: StudioStickerItem) => {
    if (item.kind === "text-badge" && item.badgeSpec) {
      editorRef.current?.addEditableTextBadge(item.badgeSpec);
      return;
    }
    void editorRef.current?.addSvgSticker(item.svgMarkup);
  };

  const handleRemoveBg = async () => {
    setIsRemovingBg(true);
    setObjectStatus(null);
    await editorRef.current?.removeSelectedBackground();
    setIsRemovingBg(false);
    setObjectStatus("Removed solid backdrop from active image layer.");
  };

  const handleAddAiObject = async () => {
    if (!objectPrompt.trim()) return;
    setIsAddingObject(true);
    setObjectStatus(null);
    const res = await generateObjectGraphic(objectPrompt);
    setIsAddingObject(false);
    if (res.ok) {
      await editorRef.current?.addImageLayer(res.dataUrl);
      setObjectPrompt("");
      setObjectStatus("Added to canvas — drag or resize it anywhere.");
    } else {
      setObjectStatus(res.message);
    }
  };

  const handleDownload = () => {
    const dataUrl = editorRef.current?.exportDataUrl("png");
    if (!dataUrl) return;
    const slug = (copy.headline || styleId)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.download = `dropframe-${slug || "poster"}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleSaveClick = () => {
    const previewDataUrl = editorRef.current?.exportDataUrl("jpeg");
    if (!previewDataUrl) return;
    onSavePoster({
      styleId,
      headline: copy.headline || activeStyle.name,
      aspect,
      previewDataUrl,
    });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const effectiveImageSrc = seed.imageSrc ?? activeStyle.sampleImage;
  const dims = getPosterDimensions(aspect);
  const currentMenuMeta = MENU_ITEMS.find((m) => m.id === activeMenu) ?? null;

  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col bg-paper">
      {/* Slim Top Action Bar */}
      <div className="border-b border-rule bg-paper-2">
        <div className="flex h-auto min-h-14 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToGenerate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule-2 bg-paper px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Generator</span>
            </button>
            <div className="h-5 w-px bg-rule-2" aria-hidden="true" />
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-ink sm:text-base">
                Poster Editor
              </h1>
              <span className="hidden rounded-full border border-rule bg-paper-3 px-2.5 py-0.5 font-mono text-xs text-ink-2 sm:inline-block">
                {dims.width} × {dims.height}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="History controls"
              className="inline-flex items-center gap-0.5 rounded-full border border-rule-2 bg-paper p-0.5"
            >
              <button
                type="button"
                disabled={!historyState.canUndo}
                onClick={() => {
                  void editorRef.current?.undo();
                }}
                title="Undo (Ctrl+Z)"
                aria-label="Undo last action"
                className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!historyState.canRedo}
                onClick={() => {
                  void editorRef.current?.redo();
                }}
                title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
                aria-label="Redo last undone action"
                className="inline-flex cursor-pointer items-center justify-center rounded-full p-1.5 text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              role="group"
              aria-label="Poster aspect ratio"
              className="inline-flex items-center gap-0.5 rounded-full border border-rule-2 bg-paper p-0.5"
            >
              {ASPECTS.map((ratio) => {
                const isActive = aspect === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setAspect(ratio)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-ink text-paper-2"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {ratio}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleSaveClick}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3"
            >
              {savedFlag ? (
                <Check className="h-3.5 w-3.5 text-ok" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" />
              )}
              <span>{savedFlag ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-paper-2 shadow-xs transition-colors hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PNG</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace: 7-Tab Icon Rail + Single Contextual Drawer + Center Stage */}
      <div className="flex flex-1 flex-col lg:h-[calc(100vh-7.5rem)] lg:flex-none lg:flex-row lg:overflow-hidden">
        {/* Left Icon Tool Rail */}
        <nav
          aria-label="Editor tools"
          className="flex shrink-0 flex-row items-center gap-1 overflow-x-auto border-b border-rule bg-paper-2 p-2 lg:h-full lg:w-[80px] lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r"
        >
          {MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeMenu === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggleMenu(item.id)}
                aria-pressed={active}
                className={`flex min-w-[66px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[10px] font-semibold transition-colors lg:w-full ${
                  active
                    ? "bg-ink text-paper-2"
                    : "text-ink-2 hover:bg-paper-3 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Single Contextual Drawer (toggleable) */}
        {activeMenu && currentMenuMeta ? (
          <aside className="w-full shrink-0 overflow-y-auto border-b border-rule bg-paper-2 p-4 lg:h-full lg:w-[320px] lg:border-b-0 lg:border-r">
            <div className="mb-3.5 flex items-center justify-between border-b border-rule pb-3">
              <h2 className="text-sm font-bold text-ink">
                {currentMenuMeta.title}
              </h2>
              <button
                type="button"
                onClick={() => setActiveMenu(null)}
                aria-label="Close tool panel"
                className="cursor-pointer rounded-md p-1 text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 1. TEMPLATES: Viral Drop-Your-Photo Blueprints + Editable Posters */}
            {activeMenu === "templates" ? (
              <div className="space-y-3">
                {/* Quick Drop Your Photo Card */}
                <div className="rounded-xl border border-dashed border-ink/50 bg-paper p-3">
                  <input
                    id="editor-drop-photo-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          void editorRef.current?.addImageLayer(reader.result);
                          setObjectStatus(
                            "Photo added — resize, drag, or tap Cutout BG above."
                          );
                        }
                      };
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                  <label
                    htmlFor="editor-drop-photo-input"
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-bold text-paper-2 transition-colors hover:bg-accent hover:text-[#F7F6F2]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    Upload Your Photo
                  </label>
                  <p className="mt-1.5 text-[10px] leading-snug text-ink-2">
                    Pick a viral blueprint below, then drop your photo and click{" "}
                    <strong>Cutout BG</strong> if needed.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {EDITABLE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setCanvasBgHex(tpl.bgHex);
                        setCopy((c) => ({ ...c, headline: tpl.name }));
                        editorRef.current?.loadComposedLayers(
                          tpl.layers,
                          tpl.bgHex
                        );
                      }}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-rule bg-paper text-left transition-all hover:border-ink hover:shadow-xs"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden bg-paper-3">
                        <img
                          src={tpl.previewSvgUrl}
                          alt={tpl.name}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div className="px-2 py-1.5">
                        <p className="truncate text-[11px] font-bold text-ink">
                          {tpl.name}
                        </p>
                        <p className="font-mono text-[9px] text-ink-3 uppercase">
                          {tpl.category} · {tpl.layers.length} layers
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 2. ELEMENTS: 168+ Stickers with Multi-Color Vector Support + Editable Text Badges */}
            {activeMenu === "elements" ? (
              <div className="space-y-3.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-ink-3" />
                  <input
                    type="text"
                    value={stickerQuery}
                    onChange={(e) => setStickerQuery(e.target.value)}
                    placeholder={`Search ${ALL_STICKERS.length} stickers...`}
                    aria-label="Search stickers"
                    className="w-full rounded-lg border border-rule-2 bg-paper py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
                  />
                </div>

                {!stickerQuery.trim() ? (
                  <div className="flex flex-wrap gap-1">
                    {STICKER_CATEGORY_IDS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setStickerCat(cat)}
                        className={`cursor-pointer rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors ${
                          stickerCat === cat
                            ? "border-ink bg-ink text-paper-2"
                            : "border-rule bg-paper text-ink-2 hover:text-ink"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-[10px] text-ink-3">
                    {visibleStickers.length} matching sticker(s)
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {visibleStickers.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleStickerClick(item)}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border border-rule bg-paper text-center transition-all hover:border-ink hover:shadow-xs"
                    >
                      <div
                        className="relative flex h-[74px] w-full items-center justify-center p-2 transition-transform duration-200 group-hover:scale-105"
                        style={CHECKER_BG_STYLE}
                      >
                        <img
                          src={item.previewUrl}
                          alt={item.label}
                          className="h-14 w-full object-contain"
                        />
                        {item.kind === "text-badge" ? (
                          <span className="absolute right-1 top-1 rounded-sm bg-[#DDF542] px-1 py-0.5 font-mono text-[8px] font-bold text-[#121210] uppercase">
                            Text
                          </span>
                        ) : null}
                      </div>
                      <span className="truncate border-t border-rule bg-paper-2 px-1.5 py-1 font-mono text-[9px] font-bold tracking-wider text-ink uppercase">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 3. SHAPES: 24 Editable Vector Shapes */}
            {activeMenu === "shapes" ? (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-ink-2">
                  Drop editable vector shapes — select any shape to recolor
                  fill and stroke right above the canvas.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {VECTOR_SHAPES.map((shape) => (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() => {
                        void editorRef.current?.addVectorShape(shape.svgMarkup);
                      }}
                      className="group flex cursor-pointer flex-col items-center overflow-hidden rounded-xl border border-rule bg-paper p-2 text-center transition-all hover:border-ink hover:shadow-xs"
                    >
                      <img
                        src={shape.previewUrl}
                        alt={shape.label}
                        className="h-11 w-11 object-contain transition-transform group-hover:scale-110"
                      />
                      <span className="mt-1 w-full truncate font-mono text-[9px] font-semibold text-ink-2">
                        {shape.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 4. BACKGROUNDS: 112 Unique Poster Backdrops */}
            {activeMenu === "backgrounds" ? (
              <div className="space-y-3.5">
                <div className="flex flex-wrap gap-1">
                  {BACKGROUND_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBgCat(cat)}
                      className={`cursor-pointer rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors ${
                        bgCat === cat
                          ? "border-ink bg-ink text-paper-2"
                          : "border-rule bg-paper text-ink-2 hover:text-ink"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {BACKGROUND_LIBRARY[bgCat].map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => {
                        void editorRef.current?.applyBackground(bg);
                        if (bg.solidHex) setCanvasBgHex(bg.solidHex);
                      }}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border border-rule bg-paper text-left transition-all hover:border-ink hover:shadow-xs"
                    >
                      <div
                        className="aspect-[4/5] w-full transition-transform duration-200 group-hover:scale-105"
                        style={{ background: bg.cssPreview }}
                      />
                      <span className="truncate px-1.5 py-1 font-mono text-[9px] font-medium text-ink-2">
                        {bg.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* 5. TEXT */}
            {activeMenu === "text" ? (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() =>
                    editorRef.current?.addText("YOUR TEXT", selectedFont)
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent"
                >
                  <Type className="h-4 w-4" />
                  <span>Add Text Layer</span>
                </button>

                <div>
                  <span className="mb-2 block text-xs font-semibold text-ink">
                    Font Style
                  </span>
                  <div className="space-y-1.5">
                    {FONT_PRESETS.map((f) => (
                      <button
                        key={f.label}
                        type="button"
                        onClick={() => setSelectedFont(f.family)}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          selectedFont === f.family
                            ? "border-ink bg-[#DDF542]/40 text-ink"
                            : "border-rule bg-paper text-ink-2 hover:border-ink hover:text-ink"
                        }`}
                      >
                        <span className="flex flex-col">
                          <span
                            style={{ fontFamily: f.family }}
                            className="text-base leading-tight text-ink"
                          >
                            {f.sample}
                          </span>
                          <span className="mt-0.5 font-mono text-[10px] text-ink-3">
                            {f.label}
                          </span>
                        </span>
                        {selectedFont === f.family ? (
                          <Check className="h-4 w-4 shrink-0 text-ink" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-rule pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Base Poster Copy
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowTypography((v) => !v)}
                      className="cursor-pointer text-xs font-semibold text-accent hover:underline"
                    >
                      {showTypography ? "Hide" : "Show"}
                    </button>
                  </div>
                  <input
                    type="text"
                    aria-label="Headline"
                    value={copy.headline}
                    onChange={(e) =>
                      setCopy((c) => ({ ...c, headline: e.target.value }))
                    }
                    placeholder="Headline"
                    className="w-full rounded-lg border border-rule-2 bg-paper px-3 py-2 text-xs font-semibold text-ink"
                  />
                  <input
                    type="text"
                    aria-label="Subline"
                    value={copy.subline}
                    onChange={(e) =>
                      setCopy((c) => ({ ...c, subline: e.target.value }))
                    }
                    placeholder="Subline"
                    className="w-full rounded-lg border border-rule-2 bg-paper px-3 py-2 text-xs text-ink"
                  />
                </div>
              </div>
            ) : null}

            {/* 5b. EFFECTS: Outline, No Fill (Hollow), Neon Glow, Drop Shadow, Opacity */}
            {activeMenu === "effects" ? (
              <div className="space-y-4">
                {!selection.hasSelection ? (
                  <p className="rounded-xl border border-dashed border-rule-2 bg-paper px-3 py-2.5 text-xs text-ink-2">
                    Select any text, sticker, or shape on the canvas to apply
                    outline, glow, hollow fill, or shadow effects.
                  </p>
                ) : null}

                {/* Fill Mode: Solid vs Outline Only (No Fill) */}
                <div>
                  <span className="mb-2 block text-xs font-semibold text-ink">
                    Fill Mode
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-rule-2 bg-paper p-1">
                    <button
                      type="button"
                      onClick={() =>
                        editorRef.current?.toggleSelectedNoFill(false)
                      }
                      className={`cursor-pointer rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                        !selection.hasNoFill
                          ? "bg-ink text-paper-2"
                          : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      Solid Fill
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOutlineEnabled(true);
                        if (outlineWidth < 3) setOutlineWidth(4);
                        editorRef.current?.toggleSelectedNoFill(true);
                      }}
                      className={`cursor-pointer rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                        selection.hasNoFill
                          ? "bg-ink text-paper-2"
                          : "text-ink-2 hover:text-ink"
                      }`}
                    >
                      Outline Only
                    </button>
                  </div>
                </div>

                {/* Outline Stroke */}
                <div className="space-y-2.5 border-t border-rule pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Outline Stroke
                    </span>
                    <button
                      type="button"
                      aria-pressed={outlineEnabled}
                      onClick={() => {
                        const next = !outlineEnabled;
                        setOutlineEnabled(next);
                        editorRef.current?.setSelectedOutline({
                          enabled: next,
                          color: outlineColor,
                          width: outlineWidth,
                        });
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        outlineEnabled
                          ? "bg-ink text-paper-2"
                          : "border border-rule-2 bg-paper text-ink-2"
                      }`}
                    >
                      {outlineEnabled ? "ON" : "OFF"}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      aria-label="Outline stroke color"
                      value={outlineColor}
                      onChange={(e) => {
                        const next = e.target.value;
                        setOutlineColor(next);
                        setOutlineEnabled(true);
                        editorRef.current?.setSelectedOutline({
                          enabled: true,
                          color: next,
                          width: outlineWidth,
                        });
                      }}
                      className="h-8 w-12 cursor-pointer rounded-md border border-rule-2 bg-paper p-0.5"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between font-mono text-[10px] text-ink-2">
                        <span>Thickness</span>
                        <span>{outlineWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={18}
                        value={outlineWidth}
                        onChange={(e) => {
                          const w = Number(e.target.value);
                          setOutlineWidth(w);
                          const enabled = w > 0;
                          setOutlineEnabled(enabled);
                          editorRef.current?.setSelectedOutline({
                            enabled,
                            color: outlineColor,
                            width: w,
                          });
                        }}
                        className="w-full cursor-pointer accent-ink"
                      />
                    </div>
                  </div>
                </div>

                {/* Neon Glow */}
                <div className="space-y-2.5 border-t border-rule pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Neon Glow
                    </span>
                    <button
                      type="button"
                      aria-pressed={glowEnabled}
                      onClick={() => {
                        const next = !glowEnabled;
                        setGlowEnabled(next);
                        if (next) setShadowMode("none");
                        editorRef.current?.setSelectedGlow({
                          enabled: next,
                          color: glowColor,
                          blur: glowBlur,
                        });
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        glowEnabled
                          ? "bg-ink text-paper-2"
                          : "border border-rule-2 bg-paper text-ink-2"
                      }`}
                    >
                      {glowEnabled ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {GLOW_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={`Set glow color ${hex}`}
                        style={{ backgroundColor: hex }}
                        onClick={() => {
                          setGlowColor(hex);
                          setGlowEnabled(true);
                          setShadowMode("none");
                          editorRef.current?.setSelectedGlow({
                            enabled: true,
                            color: hex,
                            blur: glowBlur,
                          });
                        }}
                        className={`h-7 w-7 cursor-pointer rounded-full border-2 ${
                          glowColor.toUpperCase() === hex
                            ? "border-ink ring-2 ring-[#DDF542]"
                            : "border-ink/20"
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label="Custom glow color"
                      value={glowColor}
                      onChange={(e) => {
                        const next = e.target.value;
                        setGlowColor(next);
                        setGlowEnabled(true);
                        setShadowMode("none");
                        editorRef.current?.setSelectedGlow({
                          enabled: true,
                          color: next,
                          blur: glowBlur,
                        });
                      }}
                      className="h-7 w-9 cursor-pointer rounded-md border border-rule-2 bg-paper p-0.5"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[10px] text-ink-2">
                      <span>Intensity</span>
                      <span>{glowBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={45}
                      value={glowBlur}
                      onChange={(e) => {
                        const b = Number(e.target.value);
                        setGlowBlur(b);
                        const enabled = b > 0;
                        setGlowEnabled(enabled);
                        if (enabled) setShadowMode("none");
                        editorRef.current?.setSelectedGlow({
                          enabled,
                          color: glowColor,
                          blur: b,
                        });
                      }}
                      className="w-full cursor-pointer accent-ink"
                    />
                  </div>
                </div>

                {/* Drop Shadow */}
                <div className="space-y-2 border-t border-rule pt-4">
                  <span className="block text-xs font-semibold text-ink">
                    Drop Shadow
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "none", label: "None" },
                        { id: "hard", label: "Comic Hard" },
                        { id: "soft", label: "Soft Lift" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setShadowMode(m.id);
                          if (m.id !== "none") setGlowEnabled(false);
                          editorRef.current?.setSelectedShadow(m.id);
                        }}
                        className={`cursor-pointer rounded-lg border px-2 py-2 text-[10px] font-semibold transition-colors ${
                          shadowMode === m.id
                            ? "border-ink bg-ink text-paper-2"
                            : "border-rule bg-paper text-ink-2 hover:text-ink"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Opacity */}
                <div className="space-y-2 border-t border-rule pt-4">
                  <div className="flex justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Opacity
                    </span>
                    <span className="font-mono text-xs text-ink-2">
                      {opacityPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={opacityPct}
                    onChange={(e) => {
                      const pct = Number(e.target.value);
                      setOpacityPct(pct);
                      editorRef.current?.setSelectedOpacity(pct / 100);
                    }}
                    className="w-full cursor-pointer accent-ink"
                  />
                </div>
              </div>
            ) : null}

            {/* 6. AI ADD */}
            {activeMenu === "ai" ? (
              <div className="space-y-3">
                <p className="text-xs leading-relaxed text-ink-2">
                  Describe an isolated sticker or object (e.g. &ldquo;retro
                  boombox&rdquo;, &ldquo;chrome butterfly&rdquo;) and drop it
                  straight onto the canvas as a transparent layer.
                </p>
                <textarea
                  rows={3}
                  value={objectPrompt}
                  onChange={(e) => setObjectPrompt(e.target.value)}
                  placeholder="e.g. neon crown, vinyl record, vintage sunglasses..."
                  className="w-full rounded-lg border border-rule-2 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-3"
                />
                <button
                  type="button"
                  disabled={isAddingObject}
                  onClick={() => {
                    void handleAddAiObject();
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {isAddingObject ? "Generating..." : "Generate & Add"}
                  </span>
                </button>
                <div className="border-t border-rule pt-3">
                  <p className="mb-2 text-[11px] leading-relaxed text-ink-2">
                    Got an image with a solid white or flat color backdrop?
                    Strip it instantly into a transparent cutout.
                  </p>
                  <button
                    type="button"
                    disabled={isRemovingBg}
                    onClick={() => {
                      void handleRemoveBg();
                    }}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rule-2 bg-paper px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-[#DDF542] hover:text-[#121210] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    <span>
                      {isRemovingBg
                        ? "Cutting out..."
                        : "Cutout BG (Active Image)"}
                    </span>
                  </button>
                </div>
                {objectStatus ? (
                  <p className="rounded-lg border border-rule bg-paper px-3 py-2 text-xs text-ink-2">
                    {objectStatus}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* 7. COLORS */}
            {activeMenu === "colors" ? (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Style Swatches
                    </span>
                    <span className="font-mono text-xs text-ink-3">
                      {accentHex.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {activeStyle.swatches.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setAccentHex(hex)}
                        aria-label={`Select accent color ${hex}`}
                        style={{ backgroundColor: hex }}
                        className={`h-9 w-9 cursor-pointer rounded-full border-2 transition-transform ${
                          accentHex === hex
                            ? "scale-110 border-ink"
                            : "border-transparent"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="border-t border-rule pt-4">
                  <label
                    htmlFor="editor-custom-ink"
                    className="mb-2 block text-xs font-semibold text-ink"
                  >
                    Custom Accent Ink
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="editor-custom-ink"
                      type="color"
                      value={accentHex}
                      onChange={(e) => setAccentHex(e.target.value)}
                      className="h-9 w-14 cursor-pointer rounded-md border border-rule-2 bg-paper p-0.5"
                    />
                    <span className="font-mono text-xs text-ink-2">
                      {accentHex.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="border-t border-rule pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Canvas Background
                    </span>
                    <span className="font-mono text-xs text-ink-3">
                      {canvasBgHex.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {CANVAS_BG_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setCanvasBgHex(hex)}
                        aria-label={`Set canvas background ${hex}`}
                        style={{ backgroundColor: hex }}
                        className={`h-8 w-8 cursor-pointer rounded-lg border-2 transition-transform ${
                          canvasBgHex.toUpperCase() === hex.toUpperCase()
                            ? "scale-110 border-ink ring-2 ring-[#DDF542]"
                            : "border-ink/20 hover:scale-105"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <input
                      id="editor-canvas-bg"
                      type="color"
                      aria-label="Custom canvas background color"
                      value={canvasBgHex}
                      onChange={(e) => setCanvasBgHex(e.target.value)}
                      className="h-8 w-12 cursor-pointer rounded-md border border-rule-2 bg-paper p-0.5"
                    />
                    <span className="font-mono text-[11px] text-ink-2">
                      Custom backdrop
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </aside>
        ) : null}

        {/* Center Canvas Stage */}
        <section
          aria-label="Interactive poster canvas"
          className="flex flex-1 flex-col items-center justify-start overflow-auto bg-paper-3/60 lg:h-full"
        >
          {/* Sticky Top Selection Toolbar (always visible even at 100% laptop zoom) */}
          <div className="sticky top-0 z-20 flex w-full shrink-0 flex-col items-center gap-1.5 bg-paper-3/90 px-4 py-2 backdrop-blur-xs">
          {selection.hasSelection ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-paper-2 px-3 py-1.5 shadow-sm">
              <button
                type="button"
                onClick={() => editorRef.current?.bringForward()}
                title="Bring forward"
                aria-label="Bring layer forward"
                className="cursor-pointer rounded-full p-1.5 text-ink transition-colors hover:bg-paper-3"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => editorRef.current?.sendBackward()}
                title="Send backward"
                aria-label="Send layer backward"
                className="cursor-pointer rounded-full p-1.5 text-ink transition-colors hover:bg-paper-3"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  void editorRef.current?.copySelected();
                }}
                title="Copy (Ctrl+C)"
                aria-label="Copy selected layer"
                className="cursor-pointer rounded-full p-1.5 text-ink transition-colors hover:bg-paper-3"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  void editorRef.current?.pasteClipboard();
                }}
                title="Paste (Ctrl+V)"
                aria-label="Paste copied layer"
                className="cursor-pointer rounded-full p-1.5 text-ink transition-colors hover:bg-paper-3"
              >
                <ClipboardPaste className="h-3.5 w-3.5" />
              </button>
              <div className="h-4 w-px bg-rule-2" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  const next = !selection.hasNoFill;
                  if (next) {
                    setOutlineEnabled(true);
                    if (outlineWidth < 3) setOutlineWidth(4);
                  }
                  editorRef.current?.toggleSelectedNoFill(next);
                }}
                aria-pressed={selection.hasNoFill}
                title="Toggle hollow outline-only mode (no fill)"
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  selection.hasNoFill
                    ? "bg-ink text-paper-2"
                    : "text-ink hover:bg-[#DDF542] hover:text-[#121210]"
                }`}
              >
                <span>No Fill</span>
              </button>
              <button
                type="button"
                disabled={isRemovingBg}
                onClick={() => {
                  void handleRemoveBg();
                }}
                title="Remove solid background"
                aria-label="Cutout background from selected image"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:bg-[#DDF542] hover:text-[#121210] disabled:opacity-50"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cutout BG</span>
              </button>

              {selection.colors.length > 0 ? (
                <>
                  <div className="h-4 w-px bg-rule-2" aria-hidden="true" />
                  <div
                    className="flex items-center gap-1"
                    title="Recolor any color in the selected sticker or shape"
                  >
                    {selection.colors.map((hex) => (
                      <input
                        key={hex}
                        type="color"
                        value={hex}
                        aria-label={`Change color ${hex}`}
                        onChange={(e) =>
                          editorRef.current?.replaceSelectedColor(
                            hex,
                            e.target.value
                          )
                        }
                        className="h-6 w-6 cursor-pointer rounded-full border border-ink/25 bg-paper p-0.5"
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="h-4 w-px bg-rule-2" aria-hidden="true" />
                  <input
                    type="color"
                    aria-label="Change selected object color"
                    defaultValue={accentHex}
                    onChange={(e) =>
                      editorRef.current?.setSelectedColor(e.target.value)
                    }
                    className="h-6 w-6 cursor-pointer rounded-full border border-rule bg-paper p-0.5"
                  />
                </>
              )}

              <button
                type="button"
                onClick={() => editorRef.current?.deleteSelected()}
                title="Delete selected"
                aria-label="Delete selected layer"
                className="cursor-pointer rounded-full p-1.5 text-accent transition-colors hover:bg-accent hover:text-paper-2"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="text-center text-xs text-ink-2">
              Click any layer to drag, resize, or recolor · Double-click text to
              edit · Ctrl+Z undo · Ctrl+C / Ctrl+V copy &amp; paste
            </p>
          )}

          {selection.isText ? (
            <p className="rounded-full bg-[#DDF542]/60 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#121210]">
              Double-click the text on canvas to edit words
            </p>
          ) : null}
          </div>

          <div className="my-auto w-full max-w-[380px] px-4 pb-5 pt-2 xl:max-w-[420px]">
            <FabricPosterCanvas
              editorRef={editorRef}
              imageSrc={effectiveImageSrc}
              style={activeStyle}
              copy={copy}
              aspect={aspect}
              accentHex={accentHex}
              canvasBgHex={canvasBgHex}
              isCutout={seed.isCutout}
              composedLayers={seed.composedLayers}
              composedBgHex={seed.composedBgHex}
              showTypography={showTypography}
              onSelectionChange={setSelection}
              onHistoryChange={setHistoryState}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
