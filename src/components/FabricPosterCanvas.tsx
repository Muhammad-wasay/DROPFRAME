import {
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  Canvas,
  Circle,
  FabricImage,
  type FabricObject,
  Gradient,
  Group,
  IText,
  Line,
  Polygon,
  Rect,
  Shadow,
  loadSVGFromString,
  util,
} from "fabric";
import type { PosterBackgroundItem } from "../lib/backgroundLibrary";
import type { ComposedLayer } from "../lib/posterComposer";
import {
  type PosterAspect,
  type PosterCopyState,
  type PosterStyleConfig,
} from "../lib/posterStyles";
import type { BadgeShape } from "../lib/stickerLibrary";

export interface SelectionInfo {
  hasSelection: boolean;
  colors: string[];
  isText: boolean;
  hasNoFill: boolean;
  strokeColor: string;
  strokeWidth: number;
  opacity: number;
}

export interface EditableBadgeSpec {
  text: string;
  bgHex: string;
  textHex: string;
  borderHex: string;
  shape: BadgeShape;
  fontFamily: string;
}

export interface FabricEditorHandle {
  addText: (label?: string, fontFamily?: string) => void;
  addBadge: (kind: "starburst" | "pill" | "circle") => void;
  addImageLayer: (url: string) => Promise<void>;
  addSvgSticker: (svgMarkup: string) => Promise<void>;
  addVectorShape: (svgMarkup: string) => Promise<void>;
  addEditableTextBadge: (spec: EditableBadgeSpec) => void;
  applyBackground: (bg: PosterBackgroundItem) => Promise<void>;
  loadComposedLayers: (layers: ComposedLayer[], bgHex: string) => void;
  replaceSelectedColor: (oldHex: string, newHex: string) => void;
  removeSelectedBackground: () => Promise<void>;
  toggleSelectedNoFill: (noFill: boolean) => void;
  setSelectedOutline: (opts: {
    enabled: boolean;
    color: string;
    width: number;
  }) => void;
  setSelectedGlow: (opts: {
    enabled: boolean;
    color: string;
    blur: number;
  }) => void;
  setSelectedShadow: (mode: "none" | "hard" | "soft", color?: string) => void;
  setSelectedOpacity: (opacity: number) => void;
  deleteSelected: () => void;
  bringForward: () => void;
  sendBackward: () => void;
  setSelectedColor: (hex: string) => void;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  copySelected: () => Promise<void>;
  pasteClipboard: () => Promise<void>;
  exportDataUrl: (format?: "png" | "jpeg") => string | null;
}

interface FabricPosterCanvasProps {
  editorRef: RefObject<FabricEditorHandle | null>;
  imageSrc: string;
  style: PosterStyleConfig;
  copy: PosterCopyState;
  aspect: PosterAspect;
  accentHex: string;
  canvasBgHex?: string;
  isCutout?: boolean;
  composedLayers?: ComposedLayer[];
  composedBgHex?: string;
  showTypography: boolean;
  onSelectionChange?: (info: SelectionInfo) => void;
  onHistoryChange?: (state: { canUndo: boolean; canRedo: boolean }) => void;
}

function getLogicalSize(aspect: PosterAspect): { width: number; height: number } {
  if (aspect === "2:3") return { width: 600, height: 900 };
  if (aspect === "1:1") return { width: 600, height: 600 };
  return { width: 600, height: 750 };
}

function createStarburstPoints(
  outerR: number,
  innerR: number,
  points: number
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
  }
  return pts;
}

function normalizeHex(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const val = raw.trim();
  if (!val || val === "none" || val === "transparent") return null;
  if (/^#[0-9a-f]{6}$/i.test(val)) return val.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(val)) {
    const r = val[1] ?? "0";
    const g = val[2] ?? "0";
    const b = val[3] ?? "0";
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  const rgbMatch = val.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    const toH = (s: string | undefined) =>
      Math.max(0, Math.min(255, Number(s ?? 0)))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `#${toH(rgbMatch[1])}${toH(rgbMatch[2])}${toH(rgbMatch[3])}`;
  }
  return null;
}

function collectObjectColors(obj: FabricObject | undefined, found: Set<string>): void {
  if (!obj) return;
  if (obj instanceof Group) {
    for (const child of obj.getObjects()) {
      collectObjectColors(child, found);
    }
    return;
  }
  const fillHex = normalizeHex(obj.fill);
  if (fillHex) found.add(fillHex);
  const strokeHex = normalizeHex(obj.stroke);
  if (strokeHex) found.add(strokeHex);
}

function inspectFirstStroke(obj: FabricObject | undefined): {
  strokeColor: string;
  strokeWidth: number;
  hasNoFill: boolean;
} {
  if (!obj) {
    return { strokeColor: "#121210", strokeWidth: 0, hasNoFill: false };
  }
  const target = obj instanceof Group ? obj.getObjects()[0] : obj;
  if (!target) {
    return { strokeColor: "#121210", strokeWidth: 0, hasNoFill: false };
  }
  const fillRaw = typeof target.fill === "string" ? target.fill.trim().toLowerCase() : "";
  const hasNoFill = fillRaw === "" || fillRaw === "transparent" || fillRaw === "none";
  const strokeColor = normalizeHex(target.stroke) ?? "#121210";
  const strokeWidth = typeof target.strokeWidth === "number" ? target.strokeWidth : 0;
  return { strokeColor, strokeWidth, hasNoFill };
}

function walkVectorObjects(
  obj: FabricObject,
  fn: (leaf: FabricObject) => void
): void {
  if (obj instanceof Group) {
    for (const child of obj.getObjects()) {
      walkVectorObjects(child, fn);
    }
    obj.dirty = true;
    return;
  }
  fn(obj);
  obj.dirty = true;
}

function extractSelectionInfo(canvas: Canvas): SelectionInfo {
  const active = canvas.getActiveObject();
  if (!active) {
    return {
      hasSelection: false,
      colors: [],
      isText: false,
      hasNoFill: false,
      strokeColor: "#121210",
      strokeWidth: 0,
      opacity: 1,
    };
  }
  const found = new Set<string>();
  collectObjectColors(active, found);
  const isText =
    active.type === "i-text" || active.type === "text" || active.type === "textbox";
  const { strokeColor, strokeWidth, hasNoFill } = inspectFirstStroke(active);
  return {
    hasSelection: true,
    colors: Array.from(found).slice(0, 6),
    isText,
    hasNoFill,
    strokeColor,
    strokeWidth,
    opacity: typeof active.opacity === "number" ? active.opacity : 1,
  };
}

function replaceColorOnObject(
  obj: FabricObject,
  oldUpper: string,
  newHex: string
): void {
  if (obj instanceof Group) {
    for (const child of obj.getObjects()) {
      replaceColorOnObject(child, oldUpper, newHex);
    }
    obj.dirty = true;
    return;
  }
  const fillHex = normalizeHex(obj.fill);
  if (fillHex && fillHex === oldUpper) {
    obj.set("fill", newHex);
  }
  const strokeHex = normalizeHex(obj.stroke);
  if (strokeHex && strokeHex === oldUpper) {
    obj.set("stroke", newHex);
  }
  obj.dirty = true;
}

function addComposedLayersToCanvas(
  canvas: Canvas,
  layers: ComposedLayer[],
  bgHex: string
): void {
  canvas.clear();
  canvas.backgroundImage = undefined;
  canvas.backgroundColor = bgHex;

  for (const layer of layers) {
    if (layer.kind === "rect") {
      const rect = new Rect({
        left: layer.x,
        top: layer.y,
        width: layer.width,
        height: layer.height,
        fill: layer.fill,
        stroke: layer.stroke,
        strokeWidth: layer.strokeWidth ?? 0,
        rx: layer.rx ?? 0,
        ry: layer.rx ?? 0,
        angle: layer.angle ?? 0,
        originX: layer.originX ?? "left",
        originY: layer.originY ?? "top",
      });
      canvas.add(rect);
    } else if (layer.kind === "circle") {
      const circle = new Circle({
        left: layer.x,
        top: layer.y,
        radius: layer.radius,
        fill: layer.fill,
        stroke: layer.stroke,
        strokeWidth: layer.strokeWidth ?? 0,
        originX: "center",
        originY: "center",
      });
      canvas.add(circle);
    } else if (layer.kind === "line") {
      const line = new Line([layer.x1, layer.y1, layer.x2, layer.y2], {
        stroke: layer.stroke,
        strokeWidth: layer.strokeWidth,
      });
      canvas.add(line);
    } else {
      const text = new IText(layer.text, {
        left: layer.x,
        top: layer.y,
        fontSize: layer.fontSize,
        fontFamily: layer.fontFamily,
        fontWeight: layer.fontWeight ?? "bold",
        fill: layer.fill,
        originX: layer.originX ?? "left",
        originY: layer.originY ?? "center",
        charSpacing: layer.charSpacing ?? 0,
        lineHeight: layer.lineHeight ?? 1.05,
        angle: layer.angle ?? 0,
        textAlign: layer.textAlign ?? "left",
        backgroundColor: layer.backgroundColor,
      });
      canvas.add(text);
    }
  }
  canvas.requestRenderAll();
}

export function FabricPosterCanvas({
  editorRef,
  imageSrc,
  style,
  copy,
  aspect,
  accentHex,
  canvasBgHex,
  isCutout = false,
  composedLayers,
  composedBgHex,
  showTypography,
  onSelectionChange,
  onHistoryChange,
}: FabricPosterCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const bgImageRef = useRef<FabricImage | null>(null);
  const selectionCbRef = useRef(onSelectionChange);
  selectionCbRef.current = onSelectionChange;
  const historyCbRef = useRef(onHistoryChange);
  historyCbRef.current = onHistoryChange;

  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isRestoringRef = useRef<boolean>(false);
  const isInitializingRef = useRef<boolean>(false);
  const clipboardRef = useRef<FabricObject | null>(null);
  const pasteOffsetRef = useRef<number>(20);

  const dims = getLogicalSize(aspect);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;
  const prevDimsRef = useRef(dims);
  const copyRef = useRef(copy);
  copyRef.current = copy;
  const accentRef = useRef(accentHex);
  accentRef.current = accentHex;
  const styleRef = useRef(style);
  styleRef.current = style;
  const bgHexRef = useRef(composedBgHex ?? canvasBgHex ?? style.paperHex);
  bgHexRef.current = composedBgHex ?? canvasBgHex ?? style.paperHex;

  const notifyHistory = () => {
    historyCbRef.current?.({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current < historyRef.current.length - 1,
    });
  };

  const pushSnapshot = (reset = false) => {
    const canvas = fabricRef.current;
    if (!canvas || isRestoringRef.current) return;
    const serialized = JSON.stringify(canvas.toJSON());
    if (reset) {
      historyRef.current = [serialized];
      historyIndexRef.current = 0;
      notifyHistory();
      return;
    }
    if (historyRef.current[historyIndexRef.current] === serialized) return;
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    next.push(serialized);
    if (next.length > 40) {
      next.shift();
    }
    historyRef.current = next;
    historyIndexRef.current = next.length - 1;
    notifyHistory();
  };

  const restoreHistoryAt = async (index: number) => {
    const canvas = fabricRef.current;
    const raw = historyRef.current[index];
    if (!canvas || !raw) return;
    isRestoringRef.current = true;
    try {
      await canvas.loadFromJSON(JSON.parse(raw));
      canvas.requestRenderAll();
      historyIndexRef.current = index;
      const objs = canvas.getObjects();
      bgImageRef.current =
        (objs.find((o) => o.type === "image") as FabricImage | undefined) ??
        null;
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      notifyHistory();
    } catch {
      // Ignore corrupt snapshot safely
    } finally {
      isRestoringRef.current = false;
    }
  };

  const performCopy = async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    try {
      clipboardRef.current = await active.clone();
      pasteOffsetRef.current = 20;
    } catch {
      // Ignore uncloneable object
    }
  };

  const performPaste = async () => {
    const canvas = fabricRef.current;
    const clip = clipboardRef.current;
    if (!canvas || !clip) return;
    try {
      const cloned = await clip.clone();
      const offset = pasteOffsetRef.current;
      pasteOffsetRef.current = (offset % 100) + 20;
      canvas.discardActiveObject();
      cloned.set({
        left: (cloned.left ?? dimsRef.current.width / 2) + offset,
        top: (cloned.top ?? dimsRef.current.height / 2) + offset,
        evented: true,
      });
      if (cloned.type === "activeselection") {
        const group = cloned as Group;
        group.canvas = canvas;
        for (const child of group.getObjects()) {
          canvas.add(child);
        }
        group.setCoords();
      } else {
        canvas.add(cloned);
      }
      canvas.setActiveObject(cloned);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    } catch {
      // Ignore paste error
    }
  };

  // Initialize Fabric canvas ONCE on mount (never wipe on aspect change!)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    host.innerHTML = "";
    const canvasEl = document.createElement("canvas");
    host.appendChild(canvasEl);

    const startDims = dimsRef.current;
    prevDimsRef.current = startDims;

    const canvas = new Canvas(canvasEl, {
      width: startDims.width,
      height: startDims.height,
      backgroundColor: bgHexRef.current,
      preserveObjectStacking: true,
    });

    const wrapper = canvas.wrapperEl;
    if (wrapper) {
      wrapper.style.width = "100%";
      wrapper.style.height = "auto";
      wrapper.style.aspectRatio = `${startDims.width} / ${startDims.height}`;
    }
    canvas.lowerCanvasEl.style.width = "100%";
    canvas.lowerCanvasEl.style.height = "100%";
    canvas.upperCanvasEl.style.width = "100%";
    canvas.upperCanvasEl.style.height = "100%";

    const syncSelection = () => {
      selectionCbRef.current?.(extractSelectionInfo(canvas));
    };
    const handleMutation = () => {
      if (isInitializingRef.current || isRestoringRef.current) return;
      pushSnapshot();
    };

    canvas.on("selection:created", syncSelection);
    canvas.on("selection:updated", syncSelection);
    canvas.on("selection:cleared", syncSelection);
    canvas.on("object:added", handleMutation);
    canvas.on("object:modified", handleMutation);
    canvas.on("object:removed", handleMutation);
    canvas.on("text:changed", handleMutation);

    fabricRef.current = canvas;

    return () => {
      canvas.dispose();
      fabricRef.current = null;
      bgImageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rescale & reposition ALL existing layers cleanly when aspect ratio changes
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const prev = prevDimsRef.current;
    if (prev.width === dims.width && prev.height === dims.height) return;

    const scaleX = dims.width / prev.width;
    const scaleY = dims.height / prev.height;
    const uniformScale = Math.min(scaleX, scaleY);

    canvas.setDimensions({ width: dims.width, height: dims.height });
    if (canvas.wrapperEl) {
      canvas.wrapperEl.style.aspectRatio = `${dims.width} / ${dims.height}`;
    }

    if (canvas.backgroundImage instanceof FabricImage) {
      const bgImg = canvas.backgroundImage;
      const bw = bgImg.width || 1;
      const bh = bgImg.height || 1;
      const coverScale = Math.max(dims.width / bw, dims.height / bh);
      bgImg.set({
        left: dims.width / 2,
        top: dims.height / 2,
        originX: "center",
        originY: "center",
        scaleX: coverScale,
        scaleY: coverScale,
      });
      bgImg.setCoords();
    }

    for (const obj of canvas.getObjects()) {
      const isFullBg =
        obj === bgImageRef.current &&
        obj instanceof FabricImage &&
        !isCutout &&
        (obj.width || 0) * (obj.scaleX || 1) >= prev.width * 0.92 &&
        (obj.height || 0) * (obj.scaleY || 1) >= prev.height * 0.92;

      if (isFullBg && obj instanceof FabricImage) {
        const iw = obj.width || 1;
        const ih = obj.height || 1;
        const cover = Math.max(dims.width / iw, dims.height / ih);
        obj.set({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          scaleX: cover,
          scaleY: cover,
        });
      } else {
        obj.set({
          left: (obj.left ?? 0) * scaleX,
          top: (obj.top ?? 0) * scaleY,
          scaleX: (obj.scaleX ?? 1) * uniformScale,
          scaleY: (obj.scaleY ?? 1) * uniformScale,
        });
      }
      obj.setCoords();
    }

    prevDimsRef.current = dims;
    canvas.requestRenderAll();
    pushSnapshot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims.width, dims.height, isCutout]);

  // Keyboard shortcuts: Ctrl/Cmd+Z (Undo), Ctrl/Cmd+Shift+Z or Y (Redo), C (Copy), V (Paste), Del
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active && "isEditing" in active && active.isEditing) {
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === "z" && !e.shiftKey) {
        e.preventDefault();
        if (historyIndexRef.current > 0) {
          void restoreHistoryAt(historyIndexRef.current - 1);
        }
        return;
      }

      if ((mod && key === "z" && e.shiftKey) || (mod && key === "y")) {
        e.preventDefault();
        if (historyIndexRef.current < historyRef.current.length - 1) {
          void restoreHistoryAt(historyIndexRef.current + 1);
        }
        return;
      }

      if (mod && key === "c") {
        if (active) {
          e.preventDefault();
          void performCopy();
        }
        return;
      }

      if (mod && key === "v") {
        if (clipboardRef.current) {
          e.preventDefault();
          void performPaste();
        }
        return;
      }

      if ((e.key === "Delete" || e.key === "Backspace") && active) {
        e.preventDefault();
        canvas.remove(active);
        canvas.discardActiveObject();
        canvas.requestRenderAll();
        selectionCbRef.current?.(extractSelectionInfo(canvas));
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dynamically update canvas backdrop color without wiping added layers
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    if (!canvas.backgroundImage) {
      canvas.backgroundColor = canvasBgHex ?? composedBgHex ?? style.paperHex;
      canvas.requestRenderAll();
    }
  }, [canvasBgHex, composedBgHex, style.paperHex]);

  // Populate initial layers ONLY when seed content changes (NOT on aspect change!)
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    let cancelled = false;
    isInitializingRef.current = true;

    const currentDims = dimsRef.current;
    const currentStyle = styleRef.current;
    const currentCopy = copyRef.current;
    const currentAccent = accentRef.current;

    if (composedLayers && composedLayers.length > 0) {
      addComposedLayersToCanvas(
        canvas,
        composedLayers,
        composedBgHex ?? bgHexRef.current
      );
      isInitializingRef.current = false;
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot(true);
      return;
    }

    const buildLayers = async () => {
      canvas.clear();
      canvas.backgroundImage = undefined;
      canvas.backgroundColor = bgHexRef.current;

      try {
        const img = await FabricImage.fromURL(imageSrc, {
          crossOrigin: "anonymous",
        });
        if (cancelled) return;
        const iw = img.width || 1;
        const ih = img.height || 1;

        if (isCutout) {
          const scale = Math.min(
            (currentDims.width * 0.82) / iw,
            (currentDims.height * 0.78) / ih
          );
          img.set({
            left: currentDims.width / 2,
            top: Math.round(currentDims.height * 0.56),
            originX: "center",
            originY: "center",
            scaleX: scale,
            scaleY: scale,
            selectable: true,
          });
        } else {
          const pad =
            currentStyle.id === "film-grain-action" ||
            currentStyle.id === "die-cut-sticker"
              ? 36
              : 0;
          const targetW = currentDims.width - pad * 2;
          const targetH =
            currentStyle.id === "film-grain-action"
              ? Math.round(currentDims.height * 0.68)
              : currentDims.height - pad * 2;
          const scale = Math.max(targetW / iw, targetH / ih);

          img.set({
            left: currentDims.width / 2,
            top:
              currentStyle.id === "film-grain-action"
                ? Math.round(currentDims.height * 0.54)
                : currentDims.height / 2,
            originX: "center",
            originY: "center",
            scaleX: scale,
            scaleY: scale,
            selectable: true,
          });
        }
        bgImageRef.current = img;
        canvas.add(img);
      } catch {
        // Ignore image load failure and keep paper background
      }

      if (cancelled) return;

      if (showTypography) {
        if (currentStyle.id === "film-grain-action") {
          const starburst = new Polygon(createStarburstPoints(44, 12, 12), {
            left: currentDims.width - 78,
            top: 86,
            originX: "center",
            originY: "center",
            fill: "#151513",
          });
          canvas.add(starburst);
        }

        if (currentStyle.id === "swiss-manifesto") {
          const bar = new Rect({
            left: 44,
            top: Math.round(currentDims.height * 0.44),
            width: Math.round(currentDims.width * 0.52),
            height: 46,
            fill: currentAccent,
            rx: 4,
            ry: 4,
          });
          canvas.add(bar);
        }

        const headlineText = new IText(
          currentCopy.headline.toUpperCase() || "DROPFRAME",
          {
            left: currentDims.width / 2,
            top:
              currentStyle.id === "die-cut-sticker"
                ? Math.round(currentDims.height * 0.72)
                : 84,
            originX: "center",
            originY: "center",
            fontFamily:
              currentStyle.id === "y2k-pixel-pop"
                ? "Silkscreen, monospace"
                : "Anton, Space Grotesk, sans-serif",
            fontSize: currentStyle.id === "y2k-pixel-pop" ? 44 : 64,
            fontWeight: "bold",
            fill:
              currentStyle.id === "brutalist-glitch" ||
              currentStyle.id === "streetwear-anime"
                ? "#FFFFFF"
                : currentAccent,
            stroke:
              currentStyle.id === "streetwear-anime" ? "#121210" : undefined,
            strokeWidth: currentStyle.id === "streetwear-anime" ? 4 : 0,
            textAlign: "center",
          }
        );

        const sublineText = new IText(
          currentCopy.subline.toUpperCase() || "EDITION",
          {
            left: currentDims.width / 2,
            top:
              currentStyle.id === "die-cut-sticker"
                ? Math.round(currentDims.height * 0.82)
                : 146,
            originX: "center",
            originY: "center",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 18,
            fontWeight: "bold",
            fill:
              currentStyle.id === "brutalist-glitch"
                ? "#F5F3EE"
                : currentStyle.inkHex,
            backgroundColor:
              currentStyle.id === "die-cut-sticker" ? currentAccent : undefined,
            padding: 6,
          }
        );

        const stampText = new IText(currentCopy.stamp.toUpperCase() || "'26", {
          left: currentDims.width - 56,
          top: currentDims.height - 46,
          originX: "right",
          originY: "center",
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 20,
          fontWeight: "bold",
          fill:
            currentStyle.id === "brutalist-glitch"
              ? "#F5F3EE"
              : currentStyle.inkHex,
        });

        canvas.add(headlineText, sublineText, stampText);
      }

      isInitializingRef.current = false;
      canvas.requestRenderAll();
      pushSnapshot(true);
    };

    void buildLayers();

    return () => {
      cancelled = true;
      isInitializingRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageSrc, style.id, isCutout, composedLayers, composedBgHex, showTypography]);

  useImperativeHandle(editorRef, () => ({
    addText: (label = "NEW TEXT", fontFamily = "Space Grotesk, sans-serif") => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const item = new IText(label, {
        left: dims.width / 2,
        top: dims.height / 2,
        originX: "center",
        originY: "center",
        fontFamily,
        fontSize: 44,
        fontWeight: "bold",
        fill: accentHex,
      });
      canvas.add(item);
      canvas.setActiveObject(item);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
    },

    addImageLayer: async (url: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      try {
        const img = await FabricImage.fromURL(url, {
          crossOrigin: "anonymous",
        });
        const maxSide = 220;
        const scale = Math.min(maxSide / (img.width || 1), maxSide / (img.height || 1));
        img.set({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
        });
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.requestRenderAll();
        selectionCbRef.current?.(extractSelectionInfo(canvas));
      } catch {
        // Ignore load failure
      }
    },

    addSvgSticker: async (svgMarkup: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      try {
        const parsed = await loadSVGFromString(svgMarkup);
        const validObjects = parsed.objects.filter(
          (item): item is FabricObject => item !== null
        );
        if (validObjects.length === 0) return;
        const grouped = util.groupSVGElements(validObjects, parsed.options);
        const bw = grouped.width || 120;
        const bh = grouped.height || 120;
        const target = 160;
        const scale = Math.min(target / bw, target / bh);
        grouped.set({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
        });
        canvas.add(grouped);
        canvas.setActiveObject(grouped);
        canvas.requestRenderAll();
        selectionCbRef.current?.(extractSelectionInfo(canvas));
      } catch {
        // Ignore malformed SVG
      }
    },

    addVectorShape: async (svgMarkup: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      try {
        const parsed = await loadSVGFromString(svgMarkup);
        const validObjects = parsed.objects.filter(
          (item): item is FabricObject => item !== null
        );
        if (validObjects.length === 0) return;
        const grouped = util.groupSVGElements(validObjects, parsed.options);
        const bw = grouped.width || 120;
        const bh = grouped.height || 120;
        const scale = Math.min(180 / bw, 180 / bh);
        grouped.set({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
        });
        canvas.add(grouped);
        canvas.setActiveObject(grouped);
        canvas.requestRenderAll();
        selectionCbRef.current?.(extractSelectionInfo(canvas));
      } catch {
        // Ignore malformed SVG
      }
    },

    addEditableTextBadge: (spec) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const cx = dims.width / 2;
      const cy = dims.height / 2;

      let shape: FabricObject;
      if (spec.shape === "pill") {
        shape = new Rect({
          left: cx,
          top: cy,
          width: 240,
          height: 82,
          rx: 41,
          ry: 41,
          fill: spec.bgHex,
          stroke: spec.borderHex,
          strokeWidth: 6,
          originX: "center",
          originY: "center",
        });
      } else if (spec.shape === "rect") {
        shape = new Rect({
          left: cx,
          top: cy,
          width: 240,
          height: 82,
          rx: 10,
          ry: 10,
          fill: spec.bgHex,
          stroke: spec.borderHex,
          strokeWidth: 6,
          originX: "center",
          originY: "center",
        });
      } else if (spec.shape === "circle") {
        shape = new Circle({
          left: cx,
          top: cy,
          radius: 72,
          fill: spec.bgHex,
          stroke: spec.borderHex,
          strokeWidth: 6,
          originX: "center",
          originY: "center",
        });
      } else if (spec.shape === "starburst") {
        shape = new Polygon(createStarburstPoints(86, 54, 10), {
          left: cx,
          top: cy,
          fill: spec.bgHex,
          stroke: spec.borderHex,
          strokeWidth: 6,
          originX: "center",
          originY: "center",
        });
      } else if (spec.shape === "ribbon") {
        shape = new Polygon(
          [
            { x: -120, y: -38 },
            { x: 120, y: -38 },
            { x: 102, y: 0 },
            { x: 120, y: 38 },
            { x: -120, y: 38 },
            { x: -102, y: 0 },
          ],
          {
            left: cx,
            top: cy,
            fill: spec.bgHex,
            stroke: spec.borderHex,
            strokeWidth: 6,
            originX: "center",
            originY: "center",
          }
        );
      } else {
        shape = new Rect({
          left: cx,
          top: cy,
          width: 230,
          height: 92,
          rx: 46,
          ry: 46,
          fill: spec.bgHex,
          stroke: spec.borderHex,
          strokeWidth: 6,
          originX: "center",
          originY: "center",
        });
      }

      const fontSize = spec.text.length > 9 ? 28 : spec.text.length > 6 ? 34 : 42;
      const text = new IText(spec.text, {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
        fontFamily: spec.fontFamily,
        fontSize,
        fontWeight: "bold",
        fill: spec.textHex,
        textAlign: "center",
      });

      // Add shape + live double-click-editable text separately so users can edit text directly!
      canvas.add(shape, text);
      canvas.setActiveObject(text);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
    },

    applyBackground: async (bg) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      if (bg.kind === "solid") {
        canvas.backgroundImage = undefined;
        canvas.backgroundColor = bg.solidHex ?? "#F7F6F2";
        canvas.requestRenderAll();
        pushSnapshot();
        return;
      }

      if (bg.kind === "gradient" && bg.gradientStops) {
        const rad = ((bg.gradientAngle ?? 135) * Math.PI) / 180;
        const dx = Math.cos(rad) * (dims.width / 2);
        const dy = Math.sin(rad) * (dims.height / 2);
        canvas.backgroundImage = undefined;
        canvas.backgroundColor = new Gradient({
          type: "linear",
          coords: {
            x1: dims.width / 2 - dx,
            y1: dims.height / 2 - dy,
            x2: dims.width / 2 + dx,
            y2: dims.height / 2 + dy,
          },
          colorStops: bg.gradientStops,
        });
        canvas.requestRenderAll();
        pushSnapshot();
        return;
      }

      if (bg.kind === "svg-pattern" && bg.svgDataUrl) {
        try {
          const img = await FabricImage.fromURL(bg.svgDataUrl, {
            crossOrigin: "anonymous",
          });
          const scale = Math.max(
            dims.width / (img.width || 1),
            dims.height / (img.height || 1)
          );
          img.set({
            left: dims.width / 2,
            top: dims.height / 2,
            originX: "center",
            originY: "center",
            scaleX: scale,
            scaleY: scale,
            selectable: false,
            evented: false,
          });
          canvas.backgroundImage = img;
          canvas.requestRenderAll();
          pushSnapshot();
        } catch {
          canvas.backgroundImage = undefined;
          canvas.backgroundColor = bg.solidHex ?? "#F7F6F2";
          canvas.requestRenderAll();
          pushSnapshot();
        }
      }
    },

    loadComposedLayers: (layers, bgHex) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      isInitializingRef.current = true;
      addComposedLayersToCanvas(canvas, layers, bgHex);
      isInitializingRef.current = false;
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    replaceSelectedColor: (oldHex: string, newHex: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      replaceColorOnObject(active, oldHex.toUpperCase(), newHex);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    addBadge: (kind) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      let shape: FabricObject;
      if (kind === "starburst") {
        shape = new Polygon(createStarburstPoints(46, 14, 12), {
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          fill: accentHex,
        });
      } else if (kind === "pill") {
        shape = new Rect({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          width: 180,
          height: 52,
          rx: 26,
          ry: 26,
          fill: accentHex,
        });
      } else {
        shape = new Circle({
          left: dims.width / 2,
          top: dims.height / 2,
          originX: "center",
          originY: "center",
          radius: 44,
          fill: "transparent",
          stroke: accentHex,
          strokeWidth: 4,
        });
      }
      canvas.add(shape);
      canvas.setActiveObject(shape);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
    },

    removeSelectedBackground: async () => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      const target =
        active && active.type === "image"
          ? (active as FabricImage)
          : bgImageRef.current;
      if (!target) return;
      const rawSrc = target.getSrc();
      if (!rawSrc) return;
      try {
        const { removeSolidBackground } = await import("../lib/bgRemove");
        const cutoutUrl = await removeSolidBackground(rawSrc, 52);
        await target.setSrc(cutoutUrl, { crossOrigin: "anonymous" });
        target.setCoords();
        canvas.requestRenderAll();
        pushSnapshot();
      } catch {
        // Gracefully ignore CORS/taint errors
      }
    },

    toggleSelectedNoFill: (noFill: boolean) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      walkVectorObjects(active, (leaf) => {
        if (noFill) {
          leaf.set("fill", "transparent");
          const existingStroke = normalizeHex(leaf.stroke);
          if (!existingStroke) leaf.set("stroke", "#121210");
          const sw = typeof leaf.strokeWidth === "number" ? leaf.strokeWidth : 0;
          if (sw < 3) leaf.set("strokeWidth", 4);
        } else {
          leaf.set("fill", accentHex);
        }
      });
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    setSelectedOutline: ({ enabled, color, width }) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      walkVectorObjects(active, (leaf) => {
        if (enabled && width > 0) {
          leaf.set("stroke", color);
          leaf.set("strokeWidth", width);
          leaf.set("strokeUniform", true);
        } else {
          leaf.set("strokeWidth", 0);
        }
      });
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    setSelectedGlow: ({ enabled, color, blur }) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      if (enabled && blur > 0) {
        active.set(
          "shadow",
          new Shadow({
            color,
            blur,
            offsetX: 0,
            offsetY: 0,
          })
        );
      } else {
        active.set("shadow", null);
      }
      canvas.requestRenderAll();
      pushSnapshot();
    },

    setSelectedShadow: (mode, color) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      if (mode === "hard") {
        active.set(
          "shadow",
          new Shadow({
            color: color ?? "#121210",
            blur: 0,
            offsetX: 7,
            offsetY: 7,
          })
        );
      } else if (mode === "soft") {
        active.set(
          "shadow",
          new Shadow({
            color: color ?? "rgba(18,18,16,0.38)",
            blur: 18,
            offsetX: 0,
            offsetY: 8,
          })
        );
      } else {
        active.set("shadow", null);
      }
      canvas.requestRenderAll();
      pushSnapshot();
    },

    setSelectedOpacity: (opacity: number) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      active.set("opacity", Math.max(0.1, Math.min(1, opacity)));
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    deleteSelected: () => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active) {
        canvas.remove(active);
        canvas.discardActiveObject();
        canvas.requestRenderAll();
        selectionCbRef.current?.(extractSelectionInfo(canvas));
      }
    },

    bringForward: () => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active) {
        canvas.bringObjectForward(active);
        canvas.requestRenderAll();
        pushSnapshot();
      }
    },

    sendBackward: () => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active) {
        canvas.sendObjectBackwards(active);
        canvas.requestRenderAll();
        pushSnapshot();
      }
    },

    setSelectedColor: (hex: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (!active) return;
      active.set("fill", hex);
      canvas.requestRenderAll();
      selectionCbRef.current?.(extractSelectionInfo(canvas));
      pushSnapshot();
    },

    undo: async () => {
      if (historyIndexRef.current > 0) {
        await restoreHistoryAt(historyIndexRef.current - 1);
      }
    },

    redo: async () => {
      if (historyIndexRef.current < historyRef.current.length - 1) {
        await restoreHistoryAt(historyIndexRef.current + 1);
      }
    },

    copySelected: async () => {
      await performCopy();
    },

    pasteClipboard: async () => {
      await performPaste();
    },

    exportDataUrl: (format = "png") => {
      const canvas = fabricRef.current;
      if (!canvas) return null;
      canvas.discardActiveObject();
      canvas.requestRenderAll();
      return canvas.toDataURL({
        format,
        quality: 0.95,
        multiplier: 2,
      });
    },
  }));

  return (
    <div
      ref={hostRef}
      className="w-full overflow-hidden rounded-lg border border-rule shadow-md"
    />
  );
}
