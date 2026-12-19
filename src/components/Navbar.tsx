import { useState } from "react";
import { LogOut, Sparkles, User } from "lucide-react";
import type { LocalUser } from "../lib/authStore";
import { BubbleLogo } from "./BubbleLogo";

export type AppView = "landing" | "generate" | "editor";

interface NavbarProps {
  currentView: AppView;
  user: LocalUser | null;
  onNavigateHome: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenGenerate: () => void;
  onOpenEditor: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
  onLogout: () => void;
}

export function Navbar({
  currentView,
  user,
  onNavigateHome,
  onNavigateSection,
  onOpenGenerate,
  onOpenEditor,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
  const [activeKey, setActiveKey] = useState<string>("showcase");
  const [flipTicks, setFlipTicks] = useState<Record<string, number>>({});

  const navItems: Array<{
    key: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: "showcase",
      label: "Showcase",
      active: currentView === "landing" && activeKey === "showcase",
      onClick: () => onNavigateSection("showcase"),
    },
    {
      key: "archive",
      label: "Archive",
      active: currentView === "landing" && activeKey === "archive",
      onClick: () => onNavigateSection("explore"),
    },
    {
      key: "generate",
      label: "Generate",
      active: currentView === "generate",
      onClick: onOpenGenerate,
    },
    {
      key: "editor",
      label: "Editor",
      active: currentView === "editor",
      onClick: onOpenEditor,
    },
  ];

  const handleNavClick = (key: string, action: () => void) => {
    setActiveKey(key);
    setFlipTicks((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    action();
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-rule bg-paper/95 backdrop-blur-xs">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        <BubbleLogo
          showWordmark={true}
          onClick={(e) => {
            e.preventDefault();
            setActiveKey("showcase");
            onNavigateHome();
          }}
        />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex"
          style={{ perspective: "500px" }}
        >
          {navItems.map((item) => {
            const tick = flipTicks[item.key] ?? 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key, item.onClick)}
                className={`nav-link-btn group relative cursor-pointer py-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  item.active ? "text-ink" : "text-ink-2 hover:text-ink"
                }`}
              >
                <span
                  key={`${item.key}-${tick}`}
                  className={`inline-block ${
                    tick > 0 ? "nav-flip-text" : "nav-flip-hover"
                  }`}
                >
                  {item.label}
                </span>
                {item.active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 flex items-center justify-center gap-1"
                  >
                    <span className="h-0.5 w-full rounded-full bg-accent" />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full bg-ink/40 transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {user ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink sm:text-sm">
                <User className="h-3.5 w-3.5 text-accent" />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                title="Log out"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:border-ink hover:bg-paper-3 hover:text-ink sm:text-sm whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="cursor-pointer rounded-full border border-ink/25 bg-paper-2 px-3 py-1.5 text-xs font-semibold text-ink transition-all duration-200 hover:border-ink hover:bg-paper-3 sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("signup")}
                className="cursor-pointer rounded-full border border-ink bg-sun px-3 py-1.5 text-xs font-semibold text-ink transition-all duration-200 hover:bg-ink hover:text-sun sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap"
              >
                Sign up
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => handleNavClick("generate", onOpenGenerate)}
            className="hidden cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-paper-2 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-paper-2 sm:inline-flex sm:px-5 sm:py-2 sm:text-sm whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5 text-sun" />
            Create Poster
          </button>
        </div>
      </div>
    </header>
  );
}
