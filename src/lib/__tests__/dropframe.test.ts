import { describe, expect, it } from "vitest";
import { buildStylePrompt, generatePosterArtwork } from "../aiClient";
import { CATALOG_CATEGORIES, POSTER_CATALOG } from "../posterCatalog";
import { getPosterDetail } from "../posterDetails";
import {
  POSTER_STYLES,
  getPosterDimensions,
  getPosterStyle,
} from "../posterStyles";

const PUBLIC_POSTER_FILES = new Set([
  ...Object.keys(import.meta.glob("/public/posters/*")),
]);

describe("DROPFRAME core configuration", () => {
  it("defines 8 curated poster styles with valid assets and swatches", () => {
    expect(POSTER_STYLES).toHaveLength(8);
    for (const style of POSTER_STYLES) {
      expect(style.sampleImage).toBe(`/posters/${style.id}.jpg`);
      expect(style.aiPromptTemplate.length).toBeGreaterThan(25);
      expect(style.swatches).toHaveLength(3);
      expect(style.defaultCopy.headline.length).toBeGreaterThan(0);
    }
  });

  it("defines 30 unique catalog posters using only original /posters assets", () => {
    expect(POSTER_CATALOG).toHaveLength(30);
    const ids = new Set<string>();
    const validCategories = new Set(CATALOG_CATEGORIES.filter((c) => c !== "All"));
    const styleIds = new Set(POSTER_STYLES.map((s) => s.id));

    for (const poster of POSTER_CATALOG) {
      expect(ids.has(poster.id)).toBe(false);
      ids.add(poster.id);
      expect(validCategories.has(poster.category)).toBe(true);
      expect(styleIds.has(poster.styleId)).toBe(true);
      expect(poster.concept.length).toBeGreaterThan(15);
      expect(poster.promptRecipe.length).toBeGreaterThan(15);
      expect(
        poster.image.startsWith("/posters/") &&
          /\.(jpg|svg)$/.test(poster.image)
      ).toBe(true);
      expect(PUBLIC_POSTER_FILES.has(`/public${poster.image}`)).toBe(true);
    }
  });

  it("resolves callout details with anchors inside the poster for every item", () => {
    for (const poster of POSTER_CATALOG) {
      const detail = getPosterDetail(poster);
      expect(detail.font.length).toBeGreaterThan(3);
      expect(detail.design.length).toBeGreaterThan(3);
      expect(detail.unique.length).toBeGreaterThan(3);
      for (const point of Object.values(detail.anchors)) {
        expect(point.x).toBeGreaterThanOrEqual(0);
        expect(point.x).toBeLessThanOrEqual(1);
        expect(point.y).toBeGreaterThanOrEqual(0);
        expect(point.y).toBeLessThanOrEqual(1);
      }
    }
  });

  it("falls back safely when looking up unknown style id", () => {
    expect(getPosterStyle("non-existent").id).toBe(POSTER_STYLES[0]!.id);
    expect(getPosterStyle("y2k-pixel-pop").name).toBe("Y2K Pixel Pop");
  });

  it("returns print-resolution dimensions for each aspect ratio", () => {
    expect(getPosterDimensions("4:5")).toEqual({ width: 1200, height: 1500 });
    expect(getPosterDimensions("2:3")).toEqual({ width: 1200, height: 1800 });
    expect(getPosterDimensions("1:1")).toEqual({ width: 1200, height: 1200 });
  });

  it("builds a style-locked zero-text prompt cleanly", () => {
    const style = getPosterStyle("film-grain-action");
    const prompt = buildStylePrompt(style, "skateboarder over concrete stairs");
    expect(prompt).toContain("skateboarder over concrete stairs");
    expect(prompt).toContain(style.aiPromptTemplate);
    expect(prompt.toLowerCase()).toContain("no text");
  });

  it("returns NOT_CONFIGURED when Cloudflare Worker URL is empty", async () => {
    const style = getPosterStyle("brutalist-glitch");
    const result = await generatePosterArtwork(style, "marble bust", "");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("NOT_CONFIGURED");
    }
  });
});
