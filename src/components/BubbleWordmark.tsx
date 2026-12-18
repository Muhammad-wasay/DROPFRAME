const WORD_CHARS = ["D", "R", "O", "P", "F", "R", "A", "M", "E"] as const;

export function BubbleWordmark() {
  return (
    <h1
      aria-label="DROPFRAME"
      className="flex flex-wrap items-center justify-center gap-1 sm:gap-2 text-[2.65rem] sm:text-[4.5rem] md:text-[5.5rem] lg:text-[6.75rem] leading-none"
    >
      {WORD_CHARS.map((char, idx) => {
        const isAccent = idx === 0 || idx === 4;
        return (
          <span
            key={`${char}-${idx}`}
            tabIndex={0}
            aria-hidden="true"
            className={`bubble-hero-char ${
              isAccent ? "bubble-hero-char-accent" : ""
            }`}
          >
            {char}
          </span>
        );
      })}
    </h1>
  );
}
