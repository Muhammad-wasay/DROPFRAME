import { useEffect, useState } from "react";
import { Coffee, LogOut, Menu, Sparkles, Sun, User, X } from "lucide-react";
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
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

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
    setMobileOpen(false);
    action();
  };

  const toggleTheme = () => {
    onChangeTheme(siteTheme === "paper" ? "coffee" : "paper");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* Left: Clean Brand Mark */}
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

        {/* Center: Floating Segmented Pill (Desktop) */}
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

        {/* Right: Clean Controls + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              siteTheme === "paper"
                ? "Switch to Coffee dark mode"
                : "Switch to Paper light mode"
            }
            title={
              siteTheme === "paper" ? "Coffee Dark Mode" : "Paper Light Mode"
            }
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper-2 text-ink-2 transition-colors hover:border-ink hover:bg-paper-3 hover:text-ink"
          >
            {siteTheme === "paper" ? (
              <Coffee className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenProfile();
                }}
                title="Open studio profile"
                className={`hidden h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors sm:inline-flex ${
                  currentView === "profile"
                    ? "border-ink bg-ink text-paper-2"
                    : "border-rule-2 bg-paper-2 text-ink hover:border-ink hover:bg-paper-3"
                }`}
              >
                <User
                  className={`h-3.5 w-3.5 ${
                    currentView === "profile" ? "text-paper-2" : "text-accent"
                  }`}
                />
                <span className="max-w-[100px] truncate">{user.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onLogout();
                }}
                title="Log out"
                aria-label="Log out"
                className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper-2 text-ink-2 transition-colors hover:border-accent hover:text-accent sm:inline-flex"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="inline-flex h-9 cursor-pointer items-center rounded-full border border-rule-2 bg-paper-2 px-3.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3 whitespace-nowrap sm:px-4"
            >
              Sign in
            </button>
          )}

          {currentView !== "generate" ? (
            <button
              type="button"
              onClick={() => handleNavClick("generate", onOpenGenerate)}
              className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-semibold text-paper-2 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-[#F7F6F2] sm:inline-flex whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-paper-2" />
              Create
            </button>
          ) : null}

          {/* Mobile Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper-2 text-ink transition-colors hover:border-ink hover:bg-paper-3 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation Drawer */}
      {mobileOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-rule bg-paper-2 px-4 pb-4 pt-3 shadow-md md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={`mob-${item.key}`}
                type="button"
                onClick={() => handleNavClick(item.key, item.onClick)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left font-mono text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  item.active
                    ? "bg-ink text-paper-2"
                    : "text-ink-2 hover:bg-paper-3 hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}

            <div className="mt-2 flex flex-col gap-2 border-t border-rule pt-3">
              {user ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenProfile();
                    }}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rule-2 bg-paper px-3 py-2 text-xs font-semibold text-ink hover:border-ink"
                  >
                    <User className="h-3.5 w-3.5 text-accent" />
                    <span className="truncate">{user.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onLogout();
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rule-2 bg-paper px-3 py-2 text-xs font-semibold text-ink-2 hover:border-accent hover:text-accent"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Log out
                  </button>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => handleNavClick("generate", onOpenGenerate)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-paper-2 hover:bg-accent hover:text-[#F7F6F2]"
              >
                <Sparkles className="h-3.5 w-3.5 text-paper-2" />
                Create Poster
              </button>
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
