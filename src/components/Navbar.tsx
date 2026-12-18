import { Plus } from "lucide-react";
import { BubbleLogo } from "./BubbleLogo";

interface NavbarProps {
  currentView: "landing" | "studio";
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenStudio: () => void;
  onOpenAddDesign: () => void;
}

export function Navbar({
  currentView,
  onNavigateHome,
  onNavigateSection,
  onOpenStudio,
  onOpenAddDesign,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-rule bg-paper">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BubbleLogo
          showWordmark={false}
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
        />

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <button
            type="button"
            onClick={() => onNavigateSection("showcase")}
            className="cursor-pointer text-sm font-medium text-ink-2 transition-colors hover:text-ink whitespace-nowrap"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection("explore")}
            className="cursor-pointer text-sm font-medium text-ink-2 transition-colors hover:text-ink whitespace-nowrap"
          >
            Archive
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

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenAddDesign}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-paper-3 sm:px-3.5 sm:py-2 sm:text-sm whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            Add Design
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="cursor-pointer rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap"
          >
            Open Studio
          </button>
        </div>
      </div>
    </header>
  );
}
