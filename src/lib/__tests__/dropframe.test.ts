import { describe, expect, it } from "vitest";
import { buildStylePrompt, generatePosterArtwork } from "../aiClient";
import {
  POSTER_STYLES,
  getPosterDimensions,
  getPosterStyle,
} from "../posterStyles";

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
