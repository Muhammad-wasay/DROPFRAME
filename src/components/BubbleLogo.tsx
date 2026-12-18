import type { MouseEvent } from "react";

interface BubbleLogoProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function BubbleLogo({ onClick }: BubbleLogoProps) {
  return (
    <a
      href="/"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-none sm:gap-2.5"
      aria-label="DROPFRAME Home"
    >
      <span className="bubble-mark-badge inline-flex h-8 w-10 items-center justify-center rounded-md text-base leading-none sm:h-9 sm:w-11 sm:text-lg">
        DF
      </span>
      <span className="bubble-word-small text-base leading-none sm:text-xl">
        DROPFRAME
      </span>
    </a>
  );
}
