import { type FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  initialMode: "login" | "signup";
  onClose: () => void;
  onComplete: (name: string, email: string) => void;
}

export function AuthModal({
  isOpen,
  initialMode,
  onClose,
  onComplete,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Use at least 4 characters for your password.");
      return;
    }
    const resolvedName =
      mode === "signup" && name.trim().length > 0
        ? name.trim()
        : trimmedEmail.split("@")[0] || "Creator";
    onComplete(resolvedName, trimmedEmail);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-lg border-2 border-ink bg-paper-2 p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-bold text-ink">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-ink-2">
              Studio is open without signing in. Accounts save posters in this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-sm p-1.5 text-ink-2 transition-colors hover:bg-paper-3 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-md border border-rule bg-paper p-1">
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`cursor-pointer rounded-sm py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === "signup"
                ? "bg-paper-2 text-ink shadow-xs"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            Sign up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`cursor-pointer rounded-sm py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
              mode === "login"
                ? "bg-paper-2 text-ink shadow-xs"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" ? (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium text-ink">
                Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wasay"
                className="mt-1.5 w-full rounded-md border border-rule-2 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium text-ink">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="mt-1.5 w-full rounded-md border border-rule-2 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium text-ink">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 4 characters"
              className="mt-1.5 w-full rounded-md border border-rule-2 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none"
            />
          </div>

          {error ? (
            <p className="text-sm font-medium text-accent" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full cursor-pointer rounded-md bg-ink py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent whitespace-nowrap"
          >
            {mode === "signup" ? "Create account" : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}
