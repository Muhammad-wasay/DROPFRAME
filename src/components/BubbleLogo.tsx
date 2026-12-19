import type { MouseEvent } from "react";

interface BubbleLogoProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  showWordmark?: boolean;
  showBadge?: boolean;
}

export function BubbleLogo({
  onClick,
  showWordmark = false,
  showBadge = true,
}: BubbleLogoProps) {
  return (
    <a
      href="/"
      onClick={onClick}
      className="df-logo-mark group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none"
      aria-label="DROPFRAME Home"
    >
      {/* Transparent-background isometric 3D cube DF monogram */}
      <svg
        width="40"
        height="40"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        {/* Top isometric face: 3 bold parallel diagonal bars */}
        <path
          d="M24 5L11.5 12.2L15.4 14.5L27.9 7.3L24 5Z"
          className="fill-ink"
        />
        <path
          d="M30.4 8.7L17.9 15.9L21.8 18.2L34.3 11L30.4 8.7Z"
          className="fill-ink"
        />
        <path
          d="M36.8 12.4L24.3 19.6L28.2 21.9L40.7 14.7L36.8 12.4Z"
          className="fill-ink"
        />

        {/* Left isometric face: sculpted D (hollow cutout, fully transparent bg) */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7 15L22.2 23.8V42.8L7 34V15ZM11.2 21.7V31.4L18 35.3V25.6L11.2 21.7Z"
          className="fill-ink"
        />

        {/* Right isometric face: sculpted F */}
        <path
          d="M25.8 23.8L41 15V19.6L30 26V30.1L39.2 24.8V29.3L30 34.6V40.4L25.8 42.8V23.8Z"
          className="fill-ink"
        />
      </svg>

      {showWordmark ? (
        <span className="inline-flex items-start gap-1.5">
          <span className="flex flex-col font-heavy text-[13px] leading-[0.94] tracking-tight text-ink">
            <span>DROP</span>
            <span>FRAME</span>
          </span>
          {showBadge ? (
            <span className="mt-0.5 rounded-full bg-[#DDF542] px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#121210] uppercase">
              STUDIO
            </span>
          ) : null}
        </span>
      ) : null}
    </a>
  );
}
