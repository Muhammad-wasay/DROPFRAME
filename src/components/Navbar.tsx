import { useState } from "react";
import { Coffee, LogOut, Sparkles, Sun, User } from "lucide-react";
import type { LocalUser } from "../lib/authStore";
import { BubbleLogo } from "./BubbleLogo";

export type AppView =
  | "landing"
  | "community"
  | "library"
  | "generate"
  | "editor"
  | "profile";
export type SiteTheme = "paper" | "coffee";

interface NavbarProps {
  currentView: AppView;
  siteTheme: SiteTheme;
  user: LocalUser | null;
  onChangeTheme: (theme: SiteTheme) => void;
  onNavigateHome: () => void;
  onOpenCommunity: () => void;
  onOpenLibrary: () => void;
  onOpenGenerate: () => void;
  onOpenEditor: () => void;
  onOpenProfile: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
  onLogout: () => void;
}

export function Navbar({
  currentView,
  siteTheme,
  user,
  onChangeTheme,
  onNavigateHome,
  onOpenCommunity,
  onOpenLibrary,
  onOpenGenerate,
  onOpenEditor,
  onOpenProfile,
  onOpenAuth,
  onLogout,
}: NavbarProps) {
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
      active: currentView === "landing",
      onClick: onNavigateHome,
    },
    {
      key: "community",
      label: "Designers",
      active: currentView === "community",
      onClick: onOpenCommunity,
    },
    {
      key: "library",
      label: "Library",
      active: currentView === "library",
      onClick: onOpenLibrary,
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
    setFlipTicks((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    action();
  };

  const toggleTheme = () => {
    onChangeTheme(siteTheme === "paper" ? "coffee" : "paper");
  };

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Clean Brand Mark (no extra STUDIO badge crowding the header) */}
        <div className="shrink-0">
          <BubbleLogo
            showWordmark={true}
            showBadge={false}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("showcase", onNavigateHome);
            }}
          />
        </div>

        {/* Center: Floating Segmented Pill with 4 Spacious Links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-rule bg-paper-2/85 p-1 shadow-2xs md:flex"
          style={{ perspective: "500px" }}
        >
          {navItems.map((item) => {
            const tick = flipTicks[item.key] ?? 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key, item.onClick)}
                className={`relative cursor-pointer rounded-full px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-200 whitespace-nowrap ${
                  item.active
                    ? "bg-ink text-paper-2 shadow-2xs"
                    : "text-ink-2 hover:bg-paper-3/70 hover:text-ink"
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
              </button>
            );
          })}
        </nav>

        {/* Right: Max 3 Breathable Controls */}
        <div className="flex shrink-0 items-center gap-2.5">
          {/* 2-Mode Theme Toggle (Paper <-> Coffee) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              siteTheme === "paper"
                ? "Switch to Coffee dark mode"
                : "Switch to Paper light mode"
            }
            title={siteTheme === "paper" ? "Coffee Dark Mode" : "Paper Light Mode"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper-2 text-ink-2 transition-colors hover:border-ink hover:bg-paper-3 hover:text-ink"
          >
            {siteTheme === "paper" ? (
              <Coffee className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          {/* Account Control */}
          {user ? (
            <>
              <button
                type="button"
                onClick={onOpenProfile}
                title="Open studio profile"
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  currentView === "profile"
                    ? "border-ink bg-ink text-paper-2"
                    : "border-rule-2 bg-paper-2 text-ink hover:border-ink hover:bg-paper-3"
                }`}
              >
                <User
                  className={`h-3.5 w-3.5 ${
                    currentView === "profile" ? "text-sun" : "text-accent"
                  }`}
                />
                <span className="max-w-[100px] truncate">{user.name}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Log out"
                aria-label="Log out"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper-2 text-ink-2 transition-colors hover:border-accent hover:text-accent"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="inline-flex h-9 cursor-pointer items-center rounded-full border border-rule-2 bg-paper-2 px-4 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3 whitespace-nowrap"
            >
              Sign in
            </button>
          )}

          {/* Single Primary CTA (hidden when already on Generate) */}
          {currentView !== "generate" ? (
            <button
              type="button"
              onClick={() => handleNavClick("generate", onOpenGenerate)}
              className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-paper-2 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent sm:inline-flex whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-sun" />
              Create
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
