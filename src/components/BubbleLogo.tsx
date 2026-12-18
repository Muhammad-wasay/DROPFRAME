import type { MouseEvent } from "react";

interface BubbleLogoProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  showWordmark?: boolean;
}

export function BubbleLogo({ onClick, showWordmark = false }: BubbleLogoProps) {
  return (
    <a
      href="/"
      onClick={onClick}
      className="df-logo-mark inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none"
      aria-label="DROPFRAME Home"
    >
      <svg
        width="50"
        height="40"
        viewBox="0 0 50 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-auto"
      >
        {/* Solid ink offset block */}
        <rect x="4" y="4" width="44" height="34" rx="6" className="fill-ink" />
        {/* Warm yellow studio plate */}
        <rect
          x="1.5"
          y="1.5"
          width="44"
          height="34"
          rx="6"
          strokeWidth="2.5"
          className="fill-sun stroke-ink"
        />
        {/* Poster framing corner crop ticks */}
        <path
          d="M7 9.5V6.5H10.5M39.5 6.5H41V9.5M7 27.5V30.5H10.5M39.5 30.5H41V27.5"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="stroke-ink"
        />
        {/* Interlocking sculpted DF monogram */}
        <path
          d="M11 10.5H17.5C22 10.5 24.5 13.5 24.5 18.5C24.5 23.5 22 26.5 17.5 26.5H11V10.5ZM15 14.2V22.8H17.2C19.4 22.8 20.5 21.3 20.5 18.5C20.5 15.7 19.4 14.2 17.2 14.2H15Z"
          className="fill-ink"
        />
        <path
          d="M26.5 10.5H37.5V14.2H30.5V16.8H36V20.2H30.5V26.5H26.5V10.5Z"
          className="fill-ink"
        />
        {/* Editorial vermilion ink mark */}
        <circle cx="35.5" cy="24.2" r="2.6" className="fill-accent" />
      </svg>

      {showWordmark ? (
        <span className="bubble-word-small text-lg leading-none">DROPFRAME</span>
      ) : null}
    </a>
  );
}
