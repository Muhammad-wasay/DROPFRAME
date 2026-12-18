import { type RefObject, useEffect, useState } from "react";
import { loadImageElement } from "../lib/aiClient";
import { renderPoster } from "../lib/posterRenderer";
import type {
  PosterAspect,
  PosterCopyState,
  PosterStyleConfig,
} from "../lib/posterStyles";

interface PosterCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  imageSrc: string;
  style: PosterStyleConfig;
  copy: PosterCopyState;
  aspect: PosterAspect;
  accentHex: string;
  grainAmount: number;
  showTypography: boolean;
}

export function PosterCanvas({
  canvasRef,
  imageSrc,
  style,
  copy,
  aspect,
  accentHex,
  grainAmount,
  showTypography,
}: PosterCanvasProps) {
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [fontsVersion, setFontsVersion] = useState(0);

  useEffect(() => {
    let active = true;
    loadImageElement(imageSrc)
      .then((img) => {
        if (active) setLoadedImage(img);
      })
      .catch(() => {
        if (active) setLoadedImage(null);
      });
    return () => {
      active = false;
    };
  }, [imageSrc]);

  useEffect(() => {
    let active = true;
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsVersion((v) => v + 1);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderPoster({
      canvas,
      image: loadedImage,
      style,
      copy,
      aspect,
      accentHex,
      grainAmount,
      showTypography,
    });
  }, [
    canvasRef,
    loadedImage,
    style,
    copy,
    aspect,
    accentHex,
    grainAmount,
    showTypography,
    fontsVersion,
  ]);

  const aspectClass =
    aspect === "2:3"
      ? "aspect-[2/3] max-w-[400px]"
      : aspect === "1:1"
      ? "aspect-square max-w-[460px]"
      : "aspect-[4/5] max-w-[430px]";

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Live poster preview for ${style.name}`}
      className={`block w-full ${aspectClass} rounded-sm border border-rule-2 bg-paper-2 shadow-lg`}
    />
  );
}
