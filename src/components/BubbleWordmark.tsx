import { useState } from "react";

const WORD_CHARS = ["D", "R", "O", "P", "F", "R", "A", "M", "E"] as const;

export function BubbleWordmark() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const triggerJiggle = (index: number) => {
    setActiveIndex(index);
    window.setTimeout(() => {
      setActiveIndex((current) => (current === index ? null : current));
    }, 540);
  };

  return (
    <h1
      aria-label="DROPFRAME"
      className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-[2.65rem] sm:text-[4.5rem] md:text-[5.5rem] lg:text-[6.75rem] leading-none tracking-normal"
    >
      {WORD_CHARS.map((char, idx) => {
        const isAccent = idx === 0 || idx === 4;
        const isJiggling = activeIndex === idx;
        return (
          <span
            key={`${char}-${idx}`}
            tabIndex={0}
            aria-hidden="true"
            onMouseEnter={() => triggerJiggle(idx)}
            onFocus={() => triggerJiggle(idx)}
            onClick={() => triggerJiggle(idx)}
            className={`bubble-hero-char ${
              isAccent ? "bubble-hero-char-accent" : ""
            } ${isJiggling ? "is-jiggling" : ""}`}
          >
            {char}
          </span>
        );
      })}
    </h1>
  );
}
