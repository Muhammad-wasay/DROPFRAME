import type { LocalUser } from "../lib/authStore";
import { BubbleLogo } from "./BubbleLogo";

interface NavbarProps {
  currentView: "landing" | "studio";
  user: LocalUser | null;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenStudio: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
  onSignOut: () => void;
}

export function Navbar({
  currentView,
  user,
  onNavigateHome,
  onNavigateSection,
  onOpenStudio,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-rule bg-paper">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BubbleLogo
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
        />

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <button
            type="button"
            onClick={() => onNavigateSection("explore")}
            className="cursor-pointer text-sm font-medium text-ink-2 transition-colors hover:text-ink whitespace-nowrap"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection("how-it-works")}
            className="cursor-pointer text-sm font-medium text-ink-2 transition-colors hover:text-ink whitespace-nowrap"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className={`cursor-pointer text-sm font-semibold transition-colors whitespace-nowrap ${
              currentView === "studio"
                ? "text-accent"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            Studio
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {user ? (
            <>
              <span className="hidden rounded-full border border-rule bg-paper-2 px-3 py-1 text-xs font-medium text-ink sm:inline-flex">
                {user.name}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="cursor-pointer rounded-md border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-paper-3 sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:text-ink sm:px-3 sm:py-2 sm:text-sm whitespace-nowrap"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="cursor-pointer rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap"
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
