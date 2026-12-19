import { useEffect } from "react";
import { Bookmark, Download, LogOut, Sparkles, X } from "lucide-react";
import type { LocalUser, SavedPosterEntry } from "../lib/authStore";

interface ProfileModalProps {
  isOpen: boolean;
  user: LocalUser | null;
  savedPosters: SavedPosterEntry[];
  onClose: () => void;
  onEditPoster: (entry: SavedPosterEntry) => void;
  onLogout: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DF";
  if (parts.length === 1) return (parts[0] ?? "DF").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? "D"}${parts[1]?.[0] ?? "F"}`.toUpperCase();
}

export function ProfileModal({
  isOpen,
  user,
  savedPosters,
  onClose,
  onEditPoster,
  onLogout,
  onOpenAuth,
}: ProfileModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDownload = (entry: SavedPosterEntry) => {
    const slug = entry.headline
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.href = entry.previewDataUrl;
    link.download = `dropframe-${slug || "saved-poster"}.jpg`;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-reveal flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-ink bg-paper-2 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-rule bg-paper px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-[#DDF542] font-heavy text-base text-ink">
              {user ? getInitials(user.name) : "DF"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="profile-modal-title"
                  className="text-lg font-bold text-ink"
                >
                  {user ? user.name : "Guest Workspace"}
                </h2>
                <span className="rounded-full border border-rule-2 bg-paper-2 px-2 py-0.5 font-mono text-[10px] font-bold text-ink-2 uppercase">
                  {user ? "Synced" : "Local"}
                </span>
              </div>
              <p className="text-xs text-ink-2">
                {user
                  ? user.email
                  : "Sign in to sync your saved posters across devices."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="cursor-pointer rounded-lg p-1.5 text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Saved Posters Grid */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-accent" />
              <h3 className="text-sm font-bold text-ink">My Saved Posters</h3>
            </div>
            <span className="rounded-full bg-paper-3 px-2.5 py-0.5 font-mono text-xs font-semibold text-ink-2">
              {savedPosters.length} saved
            </span>
          </div>

          {savedPosters.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {savedPosters.map((entry) => (
                <div
                  key={entry.id}
                  className="overflow-hidden rounded-xl border border-rule-2 bg-paper p-2.5 transition-colors hover:border-ink"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-paper-3">
                    <img
                      src={entry.previewDataUrl}
                      alt={entry.headline}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DDF542]">
                      {entry.aspect}
                    </span>
                  </div>
                  <div className="mt-2.5 px-0.5">
                    <p className="truncate text-sm font-bold text-ink">
                      {entry.headline}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditPoster(entry)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#DDF542]" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(entry)}
                        aria-label={`Download ${entry.headline}`}
                        className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-rule-2 bg-paper-2 p-1.5 text-ink transition-colors hover:border-ink hover:bg-paper-3"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-rule-2 bg-paper px-6 py-12 text-center">
              <Bookmark className="h-8 w-8 text-ink-3" />
              <p className="mt-3 text-sm font-bold text-ink">
                No saved posters yet
              </p>
              <p className="mt-1 max-w-xs text-xs text-ink-2">
                Click <strong className="text-ink">Save</strong> in the Poster
                Editor and your posters will appear right here inside your
                profile.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper px-5 py-3.5 sm:px-6">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-4 py-1.5 text-xs font-semibold text-ink-2 transition-colors hover:border-accent hover:text-accent"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth("signup");
                }}
                className="cursor-pointer rounded-full border border-ink bg-sun px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-sun"
              >
                Sign up free
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth("login");
                }}
                className="cursor-pointer rounded-full border border-rule-2 bg-paper-2 px-4 py-1.5 text-xs font-semibold text-ink hover:border-ink"
              >
                Log in
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
