import { useEffect, useRef, useState } from "react";

interface LoadingScreenProps {
  /** Five poster images that "print" in while the site loads. */
  posterSources: string[];
  /** Everything worth waiting for; progress follows how many have loaded. */
  preloadSources: string[];
  onDone: () => void;
}

const COLS = 5;
const ROWS = 7;
const MIN_DURATION_MS = 2600;
const REDUCED_DURATION_MS = 700;
const LEAVE_MS = 800;

const SLOT_LAYOUT: Array<{ rot: string; dy: string }> = [
  { rot: "-9deg", dy: "18px" },
  { rot: "-4.5deg", dy: "6px" },
  { rot: "0deg", dy: "0px" },
  { rot: "4.5deg", dy: "6px" },
  { rot: "9deg", dy: "18px" },
];

const STATUS_LINES: Array<{ from: number; text: string }> = [
  { from: 0, text: "Warming up the press" },
  { from: 22, text: "Mixing the inks" },
  { from: 48, text: "Cutting the stickers" },
  { from: 74, text: "Pinning posters to the wall" },
  { from: 96, text: "Ready" },
];

/** Small deterministic scramble so every block dissolves at its own moment. */
function blockHash(poster: number, col: number, row: number): number {
  let h = poster * 73856093 + col * 19349663 + row * 83492791;
  h = (h ^ (h >>> 13)) * 1274126177;
  return Math.abs(h ^ (h >>> 16));
}

function readsReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function LoadingScreen({
  posterSources,
  preloadSources,
  onDone,
}: LoadingScreenProps) {
  const [progress, setProgress] = useState<number>(0);
  const [leaving, setLeaving] = useState<boolean>(false);
  const loadedRef = useRef<number>(0);
  const doneRef = useRef<boolean>(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const total = Math.max(1, preloadSources.length);
    const minDuration = readsReducedMotion()
      ? REDUCED_DURATION_MS
      : MIN_DURATION_MS;
    const startedAt = performance.now();
    let frame = 0;
    let lastShown = -1;
    let leaveTimer = 0;

    const markLoaded = () => {
      loadedRef.current += 1;
    };
    for (const src of preloadSources) {
      const img = new Image();
      img.onload = markLoaded;
      img.onerror = markLoaded;
      img.src = src;
    }

    const tick = (now: number) => {
      const timeShare = Math.min(1, (now - startedAt) / minDuration);
      const loadShare = Math.min(1, loadedRef.current / total);
      const shown = Math.round(Math.min(timeShare, loadShare) * 100);
      if (shown !== lastShown) {
        lastShown = shown;
        setProgress(shown);
      }
      if (shown >= 100 && !doneRef.current) {
        doneRef.current = true;
        setLeaving(true);
        leaveTimer = window.setTimeout(onDone, LEAVE_MS);
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(leaveTimer);
    };
  }, [preloadSources, onDone]);

  const status =
    [...STATUS_LINES].reverse().find((line) => progress >= line.from)?.text ??
    STATUS_LINES[0]!.text;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading DROPFRAME, ${progress} percent`}
      className={`loader-curtain graph-paper-bg fixed inset-0 z-[100] flex flex-col items-center justify-center gap-10 px-4 ${
        leaving ? "loader-curtain-leave" : ""
      }`}
    >
      {/* Five posters printing in a fan */}
      <div className="flex items-end justify-center" aria-hidden="true">
        {posterSources.slice(0, 5).map((src, i) => {
          const layout = SLOT_LAYOUT[i] ?? SLOT_LAYOUT[2]!;
          const revealAt = (i + 1) * 18;
          const revealed = progress >= revealAt;
          return (
            <div
              key={src}
              className="loader-slot relative -mx-1.5 w-[clamp(68px,15vw,150px)] sm:-mx-2"
              style={
                {
                  "--rot": layout.rot,
                  "--dy": layout.dy,
                  "--i": i,
                } as React.CSSProperties
              }
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border-2 border-ink bg-paper-2 shadow-md">
                <img
                  src={src}
                  alt=""
                  className="h-full w-full object-cover"
                  decoding="async"
                />

                {/* Pixel dissolve cover: only opacity changes */}
                <div
                  className="absolute inset-0 grid"
                  style={{
                    gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: COLS * ROWS }, (_, k) => {
                    const col = k % COLS;
                    const row = Math.floor(k / COLS);
                    const h = blockHash(i + 1, col, row);
                    const tone =
                      h % 11 === 0
                        ? "bg-accent"
                        : h % 7 === 0
                          ? "bg-sun"
                          : h % 5 === 0
                            ? "bg-paper-3"
                            : "bg-paper-2";
                    return (
                      <span
                        key={k}
                        className={`loader-block ${tone}`}
                        style={
                          {
                            opacity: revealed ? 0 : 1,
                            "--d": `${h % 360}ms`,
                          } as React.CSSProperties
                        }
                      />
                    );
                  })}
                </div>

                {/* Printer scan line */}
                {!revealed ? (
                  <div
                    className="loader-scan pointer-events-none absolute inset-0"
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <span className="absolute inset-x-0 bottom-0 h-[3px] bg-accent shadow-[0_0_0_1px_var(--color-ink)]" />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Counter, pixel meter, status */}
      <div className="flex flex-col items-center gap-4 text-center">
        <p
          className="bubble-word-small text-5xl leading-none sm:text-6xl"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {String(progress).padStart(3, "0")}
          <span className="text-accent">%</span>
        </p>

        <div className="flex items-center gap-1" aria-hidden="true">
          {Array.from({ length: 10 }, (_, k) => (
            <span
              key={k}
              className={`h-3 w-5 border border-ink sm:w-6 ${
                progress >= (k + 1) * 10 ? "bg-ink" : "bg-paper-2"
              }`}
            />
          ))}
        </div>

        <p className="font-mono text-sm text-ink-2">
          {status}
          <span className="loader-cursor ml-0.5 inline-block text-accent">
            _
          </span>
        </p>
      </div>
    </div>
  );
}
