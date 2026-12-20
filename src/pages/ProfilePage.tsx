import { type ChangeEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  Check,
  Cloud,
  Download,
  Edit3,
  HardDrive,
  ImagePlus,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import {
  type LocalUser,
  type PosterStarMap,
  type SavedPosterEntry,
  type UserProfileMeta,
  getProfileMeta,
  isSafeImageDataUrl,
  saveProfileMeta,
} from "../lib/authStore";
import {
  type CommunityCreator,
  type CommunityPoster,
  getPosterEffectiveStars,
  toPosterCatalogItem,
} from "../lib/communityData";
import type { PosterCatalogItem } from "../lib/posterCatalog";
import { getPosterStyle } from "../lib/posterStyles";
import { supabase } from "../lib/supabase";

type ProfileTab = "posters" | "saved";

interface ProfilePageProps {
  user: LocalUser | null;
  savedPosters: SavedPosterEntry[];
  customDesigns: PosterCatalogItem[];
  starMap: PosterStarMap;
  viewedCreator?: CommunityCreator | null;
  viewedCreatorPosters?: CommunityPoster[];
  onBackToCommunity?: () => void;
  onToggleStar: (id: string) => void;
  onUpdateUserName: (nextName: string) => void;
  onEditSavedPoster: (entry: SavedPosterEntry) => void;
  onDeleteSavedPoster: (id: string) => void;
  onDeleteCustomDesign?: (id: string) => void;
  onSelectCustomDesign: (item: PosterCatalogItem) => void;
  onEditCustomDesign: (item: PosterCatalogItem) => void;
  onOpenAddDesign: () => void;
  onOpenGenerate: () => void;
  onOpenAuth: (mode: "login" | "signup") => void;
  onLogout: () => void;
}

function downloadDataUrl(url: string, headline: string) {
  const safe =
    headline
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "dropframe-poster";
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safe}.png`;
  link.click();
}

function resizeImageFile(
  file: File,
  maxWidth: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Invalid image"));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / Math.max(1, img.width));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function ProfilePage({
  user,
  savedPosters,
  customDesigns,
  starMap,
  viewedCreator = null,
  viewedCreatorPosters = [],
  onBackToCommunity,
  onToggleStar,
  onUpdateUserName,
  onEditSavedPoster,
  onDeleteSavedPoster,
  onDeleteCustomDesign,
  onSelectCustomDesign,
  onEditCustomDesign,
  onOpenAddDesign,
  onOpenGenerate,
  onOpenAuth,
  onLogout,
}: ProfilePageProps) {
  const isPublicView = Boolean(viewedCreator);
  const profileUserId = user?.id ?? "guest";
  const [activeTab, setActiveTab] = useState<ProfileTab>("posters");
  const [meta, setMeta] = useState<UserProfileMeta>(() =>
    getProfileMeta(profileUserId)
  );
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [draftName, setDraftName] = useState<string>(user?.name ?? "");
  const [draftRole, setDraftRole] = useState<string>(meta.role);
  const [draftBio, setDraftBio] = useState<string>(meta.bio);
  const [draftWebsite, setDraftWebsite] = useState<string>(meta.website);
  const [saveNotice, setSaveNotice] = useState<string>("");

  useEffect(() => {
    if (isPublicView) return;
    const local = getProfileMeta(profileUserId);
    setMeta(local);
    setDraftName(user?.name ?? "");
    setDraftRole(local.role);
    setDraftBio(local.bio);
    setDraftWebsite(local.website);

    if (!user) return;
    let active = true;

    const loadRemoteProfile = async () => {
      if (supabase) {
        try {
          const { data } = await supabase
            .from("profiles")
            .select("full_name, role, bio, website, avatar_url, banner_url")
            .eq("id", user.id)
            .single();
          if (active && data) {
            const row = data as {
              full_name?: string | null;
              role?: string | null;
              bio?: string | null;
              website?: string | null;
              avatar_url?: string | null;
              banner_url?: string | null;
            };
            const nextMeta: UserProfileMeta = {
              role: row.role || local.role,
              bio: row.bio || local.bio,
              website: row.website || local.website,
              avatarUrl:
                row.avatar_url && isSafeImageDataUrl(row.avatar_url)
                  ? row.avatar_url
                  : local.avatarUrl,
              bannerUrl:
                row.banner_url && isSafeImageDataUrl(row.banner_url)
                  ? row.banner_url
                  : local.bannerUrl,
            };
            setMeta(nextMeta);
            setDraftRole(nextMeta.role);
            setDraftBio(nextMeta.bio);
            setDraftWebsite(nextMeta.website);
            saveProfileMeta(profileUserId, nextMeta);
            if (
              row.full_name &&
              row.full_name.trim() &&
              row.full_name.trim() !== user.name
            ) {
              onUpdateUserName(row.full_name.trim());
              setDraftName(row.full_name.trim());
            }
            return;
          }
        } catch {
          // Fall through to local API
        }
      }

      try {
        const headers: Record<string, string> = {};
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          if (token) headers.Authorization = `Bearer ${token}`;
        }
        const res = await fetch(
          `/api/profile?userId=${encodeURIComponent(profileUserId)}`,
          { headers }
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok?: boolean;
          profile?: Partial<UserProfileMeta & { name: string }> | null;
        };
        if (!active || !json.ok || !json.profile) return;
        const p = json.profile;
        const nextMeta: UserProfileMeta = {
          role: p.role || local.role,
          bio: p.bio || local.bio,
          website: p.website || local.website,
          avatarUrl:
            p.avatarUrl && isSafeImageDataUrl(p.avatarUrl)
              ? p.avatarUrl
              : local.avatarUrl,
          bannerUrl:
            p.bannerUrl && isSafeImageDataUrl(p.bannerUrl)
              ? p.bannerUrl
              : local.bannerUrl,
        };
        setMeta(nextMeta);
        setDraftRole(nextMeta.role);
        setDraftBio(nextMeta.bio);
        setDraftWebsite(nextMeta.website);
        saveProfileMeta(profileUserId, nextMeta);
        if (p.name && p.name.trim() && p.name.trim() !== user.name) {
          onUpdateUserName(p.name.trim());
          setDraftName(p.name.trim());
        }
      } catch {
        // Local fallback already loaded
      }
    };

    void loadRemoteProfile();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileUserId, isPublicView]);

  const ownTotalPosters = customDesigns.length + savedPosters.length;
  const totalStarsEarned = useMemo(() => {
    if (viewedCreator) {
      return viewedCreatorPosters.reduce(
        (sum, p) =>
          sum + getPosterEffectiveStars(p.id, p.baseStars, starMap).count,
        0
      );
    }
    const ids = [
      ...customDesigns.map((d) => d.id),
      ...savedPosters.map((p) => p.id),
    ];
    return ids.reduce((sum, id) => sum + (starMap[id]?.count ?? 0), 0);
  }, [viewedCreator, viewedCreatorPosters, customDesigns, savedPosters, starMap]);

  const displayPosterCount = viewedCreator
    ? viewedCreatorPosters.length
    : ownTotalPosters;

  const persistProfileMeta = async (
    nextMeta: UserProfileMeta,
    nextName?: string
  ) => {
    if (!user) return;
    setMeta(nextMeta);
    saveProfileMeta(profileUserId, nextMeta);
    const cleanName = nextName?.trim() || user.name || "Creator";
    if (nextName) {
      onUpdateUserName(cleanName);
    }

    if (supabase) {
      try {
        await supabase.from("profiles").upsert({
          id: user.id,
          full_name: cleanName,
          role: nextMeta.role,
          bio: nextMeta.bio,
          website: nextMeta.website,
          avatar_url: nextMeta.avatarUrl ?? null,
          banner_url: nextMeta.bannerUrl ?? null,
        });
      } catch {
        // Local fallback already saved
      }
    }

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        if (token) headers.Authorization = `Bearer ${token}`;
      }
      await fetch("/api/profile", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          userId: profileUserId,
          name: cleanName,
          role: nextMeta.role,
          bio: nextMeta.bio,
          website: nextMeta.website,
          avatarUrl: nextMeta.avatarUrl,
          bannerUrl: nextMeta.bannerUrl,
        }),
      });
    } catch {
      // Saved locally already
    }
  };

  const handleSaveProfile = async () => {
    const cleanName = draftName.trim() || user?.name || "Creator";
    const nextMeta: UserProfileMeta = {
      ...meta,
      role: draftRole.trim() || "Poster Art Director",
      bio: draftBio.trim(),
      website: draftWebsite.trim(),
    };
    await persistProfileMeta(nextMeta, cleanName);

    setIsEditing(false);
    setSaveNotice("Profile updated");
    window.setTimeout(() => setSaveNotice(""), 2400);
  };

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 320, 0.84);
      await persistProfileMeta({ ...meta, avatarUrl: dataUrl });
      setSaveNotice("Avatar updated");
      window.setTimeout(() => setSaveNotice(""), 2200);
    } catch {
      // Ignore unreadable image
    }
  };

  const handleBannerChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file, 1280, 0.82);
      await persistProfileMeta({ ...meta, bannerUrl: dataUrl });
      setSaveNotice("Cover updated");
      window.setTimeout(() => setSaveNotice(""), 2200);
    } catch {
      // Ignore unreadable image
    }
  };

  const initials = viewedCreator
    ? viewedCreator.avatarInitials
    : (user?.name ?? "DF")
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("") || "DF";

  const renderCardStarPill = (
    id: string,
    title: string,
    baseStars = 0
  ) => {
    const info = getPosterEffectiveStars(id, baseStars, starMap);
    return (
      <button
        type="button"
        onClick={() => onToggleStar(id)}
        aria-pressed={info.starred}
        aria-label={`${info.starred ? "Remove star from" : "Star"} ${title}`}
        className={`absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-bold backdrop-blur-xs transition-colors ${
          info.starred
            ? "border-sun bg-sun text-[#121210]"
            : "border-white/25 bg-[#121210]/75 text-white hover:bg-[#121210]"
        }`}
      >
        <Star
          className={`h-3 w-3 ${
            info.starred ? "fill-[#121210]" : "fill-sun text-sun"
          }`}
        />
        <span>{info.count}</span>
      </button>
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      {/* Back button when viewing another designer's public profile */}
      {isPublicView && onBackToCommunity ? (
        <button
          type="button"
          onClick={onBackToCommunity}
          className="mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rule-2 bg-paper-2 px-4 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Designers
        </button>
      ) : null}

      {/* Sleek Slate-Teal Editorial Hero Banner with Custom Cover + Top-Right Stars */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-[#1B2628] text-[#F5F7F7] shadow-sm">
        {/* Custom Banner Image (own profile only) or Atmospheric Gradient */}
        {!isPublicView && meta.bannerUrl ? (
          <>
            <img
              src={meta.bannerUrl}
              alt="Profile cover"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1314]/90 via-[#12191B]/55 to-[#12191B]/45"
            />
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(102, 138, 140, 0.32), transparent 52%), radial-gradient(circle at 82% 72%, rgba(45, 70, 74, 0.55), transparent 58%), linear-gradient(155deg, #27383B 0%, #161E20 62%, #111516 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.85) 0.7px, transparent 0.7px)",
                backgroundSize: "7px 7px",
              }}
            />
          </>
        )}

        {/* Delicate Fine-Line White Illustrations */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1120 320"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full text-white/65"
        >
          <g
            transform="translate(730 176) rotate(-14)"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 0 C -12 -14, -28 -8, -22 6 C -16 16, -4 10, 0 4 Z" />
            <path d="M0 0 C 12 -14, 28 -8, 22 6 C 16 16, 4 10, 0 4 Z" />
            <path d="M0 4 C -10 10, -16 20, -6 22 C 0 23, 0 14, 0 4 Z" />
            <path d="M0 4 C 10 10, 16 20, 6 22 C 0 23, 0 14, 0 4 Z" />
            <path d="M-2 -2 L -6 -10 M2 -2 L 6 -10" />
          </g>
          <g
            transform="translate(960 98) rotate(12)"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 0 C -11 -12, -25 -7, -19 5 C -14 14, -3 9, 0 3 Z" />
            <path d="M0 0 C 11 -12, 25 -7, 19 5 C 14 14, 3 9, 0 3 Z" />
            <path d="M0 3 C -8 9, -13 18, -5 19 C 0 20, 0 12, 0 3 Z" />
            <path d="M0 3 C 8 9, 13 18, 5 19 C 0 20, 0 12, 0 3 Z" />
            <path d="M-1 -2 L -5 -8 M1 -2 L 5 -8" />
          </g>
          <g
            transform="translate(780 112) rotate(-8)"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          >
            <path
              d="M0 42 C 12 18, 42 2, 74 0 C 56 12, 48 22, 66 20 C 46 28, 38 36, 54 34 C 34 42, 22 48, 0 42 Z"
              opacity="0.6"
            />
          </g>
          <path
            d="M295 86 L298 96 L308 99 L298 102 L295 112 L292 102 L282 99 L292 96 Z"
            fill="currentColor"
            opacity="0.8"
          />
          <path
            d="M620 68 L622 75 L629 77 L622 79 L620 86 L618 79 L611 77 L618 75 Z"
            fill="currentColor"
            opacity="0.65"
          />
          <path
            d="M895 196 L898 205 L907 208 L898 211 L895 220 L892 211 L883 208 L892 205 Z"
            fill="currentColor"
            opacity="0.75"
          />
        </svg>

        {/* Diagonal white editorial strip crossing lower edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 bottom-10 flex -rotate-2 items-center justify-center gap-8 overflow-hidden bg-white/95 py-1.5 text-[#141819] shadow-xs"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <span
              key={idx}
              className="inline-flex shrink-0 items-center gap-4 font-mono text-[10px] font-bold tracking-[0.22em] uppercase"
            >
              <span>✦</span>
              <span>DROPFRAME</span>
              <span>✦</span>
              <span>CREATOR ARCHIVE</span>
            </span>
          ))}
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 px-6 pb-20 pt-6 sm:px-10 sm:pb-24 sm:pt-7">
          {/* Top Bar: Brand Seal Left, Series Label Center, STARS + POSTERS Top-Right */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/40 font-mono text-[10px] font-bold tracking-wider">
                DF
              </span>
              <span className="hidden font-mono text-[10px] tracking-[0.18em] text-white/75 uppercase sm:inline">
                {viewedCreator ? `@${viewedCreator.handle}` : "Creative Series"}
              </span>
            </div>

            <span className="hidden font-mono text-[10px] tracking-[0.2em] text-white/75 uppercase md:inline">
              An Original Series // 2026
            </span>

            {/* Top-Right Stars & Posters Pill inside Hero Card */}
            <div className="flex items-center gap-2">
              {!isPublicView ? (
                <>
                  <input
                    id="profile-cover-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleBannerChange(e);
                    }}
                  />
                  <label
                    htmlFor="profile-cover-input"
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-black/30 px-3 py-1 font-mono text-[10px] font-semibold text-white/90 backdrop-blur-xs transition-colors hover:bg-white/20"
                  >
                    <ImagePlus className="h-3 w-3" />
                    Cover
                  </label>
                </>
              ) : null}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-sun/55 bg-black/40 px-3 py-1 font-mono text-[11px] font-bold text-sun backdrop-blur-xs">
                <Star className="h-3.5 w-3.5 fill-sun text-sun" />
                {totalStarsEarned} Stars
              </span>

              <span className="hidden rounded-full border border-white/25 bg-black/30 px-2.5 py-1 font-mono text-[10px] font-semibold text-white/85 backdrop-blur-xs sm:inline-flex">
                {displayPosterCount} Posters
              </span>
            </div>
          </div>

          {/* Identity Row */}
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {/* Avatar (custom uploadable on own profile, colored initials on public) */}
              {viewedCreator ? (
                <div
                  style={{ backgroundColor: viewedCreator.avatarBg }}
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-white/35 font-display text-2xl font-bold text-white shadow-sm"
                >
                  {viewedCreator.avatarInitials}
                </div>
              ) : (
                <div className="relative h-20 w-20 shrink-0">
                  <input
                    id="profile-avatar-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      void handleAvatarChange(e);
                    }}
                  />
                  <label
                    htmlFor="profile-avatar-input"
                    title="Upload custom profile picture"
                    className="group relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-white/35 bg-white/12 font-display text-2xl font-bold text-white backdrop-blur-xs"
                  >
                    {meta.avatarUrl ? (
                      <img
                        src={meta.avatarUrl}
                        alt="Profile avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{initials}</span>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                      <Camera className="h-5 w-5 text-white" />
                    </span>
                  </label>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="doodle-bubble-title break-words text-3xl sm:text-5xl lg:text-[66px]">
                    {viewedCreator
                      ? viewedCreator.name
                      : user
                        ? user.name
                        : "Creator"}
                  </h1>
                  {viewedCreator?.verified ? (
                    <BadgeCheck className="h-6 w-6 text-[#DDF542]" />
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                  {viewedCreator ? (
                    <>
                      <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                        {viewedCreator.role}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-white/75">
                        <MapPin className="h-3 w-3" />
                        {viewedCreator.city}
                      </span>
                    </>
                  ) : user ? (
                    <>
                      <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white">
                        {meta.role}
                      </span>
                      <span className="font-mono text-[11px] text-white/70">
                        {user.email}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/25 px-2.5 py-0.5 font-mono text-[10px] text-white/80">
                        {supabase ? (
                          <>
                            <Cloud className="h-3 w-3 text-[#DDF542]" />
                            Synced
                          </>
                        ) : (
                          <>
                            <HardDrive className="h-3 w-3 text-[#DDF542]" />
                            Local
                          </>
                        )}
                      </span>
                    </>
                  ) : (
                    <p className="max-w-lg text-sm leading-relaxed text-white/80">
                      Sign in to customize your avatar and cover, upload posters,
                      and collect stars across the creator community.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons (Hidden on public creator view) */}
            {!isPublicView ? (
              <div className="flex flex-wrap items-center gap-2.5">
                {saveNotice ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF542] px-3 py-1.5 font-mono text-[11px] font-bold text-[#121210]">
                    <Check className="h-3.5 w-3.5" />
                    {saveNotice}
                  </span>
                ) : null}

                {!user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAuth("login")}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                      <LogIn className="h-3.5 w-3.5" />
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth("signup")}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#141819] transition-colors hover:bg-[#DDF542]"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Create Account
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={onOpenAddDesign}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#141819] transition-colors hover:bg-[#DDF542]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      Upload Poster
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                    >
                      {isEditing ? (
                        <>
                          <X className="h-3.5 w-3.5" />
                          Close
                        </>
                      ) : (
                        <>
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit Bio
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onLogout}
                      aria-label="Log out"
                      title="Log out"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/10 text-white/85 backdrop-blur-xs transition-colors hover:border-red-400 hover:text-red-300"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            ) : null}
          </div>

          {/* Bio Line */}
          {(viewedCreator || (user && !isEditing)) ? (
            <div className="mt-5 max-w-2xl space-y-1 text-xs">
              <p className="leading-relaxed text-[#E7ECEC]">
                {viewedCreator
                  ? viewedCreator.bio
                  : meta.bio ||
                    "Add a short creator bio to personalize your poster archive."}
              </p>
              {!viewedCreator && meta.website ? (
                <p className="font-mono text-[11px] text-[#DDF542]">
                  {meta.website}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* Inline Bio Editor Panel (own profile only) */}
      {!isPublicView && user && isEditing ? (
        <section className="mb-8 rounded-2xl border border-rule-2 bg-paper-2 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-ink">
              Edit Creator Details
            </h2>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="cursor-pointer rounded-full p-1 text-ink-2 hover:bg-paper-3 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-ink">
              <span>Display Name</span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border border-rule-2 bg-paper px-3 py-2 text-sm font-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-ink">
              <span>Creative Role</span>
              <input
                type="text"
                value={draftRole}
                onChange={(e) => setDraftRole(e.target.value)}
                placeholder="Poster Art Director"
                className="w-full rounded-xl border border-rule-2 bg-paper px-3 py-2 text-sm font-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-ink sm:col-span-2">
              <span>Bio</span>
              <textarea
                rows={2}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full resize-none rounded-xl border border-rule-2 bg-paper px-3 py-2 text-sm font-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-ink sm:col-span-2">
              <span>Portfolio / Social Handle</span>
              <input
                type="text"
                value={draftWebsite}
                onChange={(e) => setDraftWebsite(e.target.value)}
                placeholder="@yourhandle or https://..."
                className="w-full rounded-xl border border-rule-2 bg-paper px-3 py-2 text-sm font-normal text-ink focus:border-ink focus:outline-none"
              />
            </label>
            <div className="flex justify-end sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  void handleSaveProfile();
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
              >
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* PUBLIC VIEW: Published Posters by Selected Designer */}
      {viewedCreator ? (
        <section>
          <div className="mb-5 flex items-center justify-between border-b border-rule pb-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Published Posters ({viewedCreatorPosters.length})
            </h2>
          </div>

          {viewedCreatorPosters.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-rule-2 bg-paper-2 px-6 py-16 text-center">
              <p className="font-display text-lg font-bold text-ink">
                No posters uploaded yet
              </p>
              <p className="mt-1 text-sm text-ink-2">
                {viewedCreator.name} hasn&apos;t published a public poster drop
                yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {viewedCreatorPosters.map((poster) => {
                const catalogItem = toPosterCatalogItem(poster);
                return (
                  <article
                    key={poster.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                      <button
                        type="button"
                        onClick={() => onSelectCustomDesign(catalogItem)}
                        className="h-full w-full cursor-pointer text-left"
                      >
                        <img
                          src={poster.image}
                          alt={poster.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                      {renderCardStarPill(
                        poster.id,
                        poster.title,
                        poster.baseStars
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                          {poster.category}
                        </p>
                        <h3 className="mt-0.5 truncate text-sm font-bold text-ink">
                          {poster.title}
                        </h3>
                      </div>
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onEditCustomDesign(catalogItem)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Remix in Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectCustomDesign(catalogItem)}
                          className="inline-flex cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* OWN PROFILE: Only 2 Clean Tabs (No Settings, No Stats Row) */}
          <div
            role="tablist"
            aria-label="Profile sections"
            className="mb-6 flex flex-wrap items-center gap-2 border-b border-rule pb-4"
          >
            {(
              [
                { id: "posters", label: "My Posters", count: ownTotalPosters },
                {
                  id: "saved",
                  label: "Saved Studio",
                  count: savedPosters.length,
                },
              ] as Array<{ id: ProfileTab; label: string; count: number }>
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.06em] transition-colors ${
                    active
                      ? "border-ink bg-ink text-paper-2"
                      : "border-rule-2 bg-paper-2 text-ink-2 hover:border-ink hover:text-ink"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-paper-2/20 text-paper-2"
                        : "bg-paper-3 text-ink-2"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: My Posters */}
          {activeTab === "posters" ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={onOpenAddDesign}
                className="group flex min-h-[290px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-rule-2 bg-paper-2 p-6 text-center transition-colors hover:border-ink hover:bg-paper-3/60"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-rule-2 bg-paper text-ink transition-transform duration-200 group-hover:scale-105">
                  <Plus className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Upload a Poster
                  </h2>
                  <p className="mt-1 max-w-[210px] text-xs leading-relaxed text-ink-2">
                    Share your own design or remix onto your profile and collect
                    stars.
                  </p>
                </div>
              </button>

              {customDesigns.map((item) => (
                <article
                  key={item.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                    <button
                      type="button"
                      onClick={() => onSelectCustomDesign(item)}
                      className="h-full w-full cursor-pointer text-left"
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                    {renderCardStarPill(item.id, item.title, 0)}
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                        Upload · {item.category}
                      </p>
                      <h3 className="mt-0.5 truncate text-sm font-bold text-ink">
                        {item.title}
                      </h3>
                    </div>
                    <div className="mt-auto flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onEditCustomDesign(item)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCustomDesign(item)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                      >
                        Inspect
                      </button>
                      {onDeleteCustomDesign ? (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomDesign(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper text-ink-2 hover:border-red-500 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}

              {savedPosters.map((entry) => {
                const style = getPosterStyle(entry.styleId);
                return (
                  <article
                    key={entry.id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                      <img
                        src={entry.previewDataUrl}
                        alt={entry.headline}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full border border-ink/15 bg-paper-2/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink backdrop-blur-xs">
                        {entry.aspect}
                      </span>
                      {renderCardStarPill(entry.id, entry.headline, 0)}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                          Studio · {style.name}
                        </p>
                        <h3 className="mt-0.5 truncate text-sm font-bold text-ink">
                          {entry.headline}
                        </h3>
                      </div>
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onEditSavedPoster(entry)}
                          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadDataUrl(
                              entry.previewDataUrl,
                              entry.headline
                            )
                          }
                          aria-label={`Download ${entry.headline}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper text-ink hover:border-ink"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSavedPoster(entry.id)}
                          aria-label={`Delete ${entry.headline}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper text-ink-2 hover:border-red-500 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}

          {/* Tab 2: Saved Studio Drafts */}
          {activeTab === "saved" ? (
            savedPosters.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rule-2 bg-paper-2 px-6 py-20 text-center">
                <Sparkles className="h-7 w-7 text-accent" />
                <h2 className="mt-4 font-display text-xl font-bold text-ink">
                  No saved studio drafts yet
                </h2>
                <p className="mt-2 max-w-md text-sm text-ink-2">
                  Open a viral blueprint in the Editor, drop your photo, and
                  click Save to pin it here.
                </p>
                <button
                  type="button"
                  onClick={onOpenGenerate}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper-2 transition-colors hover:bg-accent"
                >
                  <Sparkles className="h-4 w-4 text-sun" />
                  Open Generator
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedPosters.map((entry) => {
                  const style = getPosterStyle(entry.styleId);
                  return (
                    <article
                      key={entry.id}
                      className="relative flex flex-col overflow-hidden rounded-2xl border border-rule-2 bg-paper-2"
                    >
                      <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-3">
                        <img
                          src={entry.previewDataUrl}
                          alt={entry.headline}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-3 top-3 rounded-full border border-ink/15 bg-paper-2/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                          {entry.aspect}
                        </span>
                        {renderCardStarPill(entry.id, entry.headline, 0)}
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-4">
                        <div>
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                            {style.name}
                          </p>
                          <h3 className="mt-0.5 truncate text-sm font-bold text-ink">
                            {entry.headline}
                          </h3>
                        </div>
                        <div className="mt-auto flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onEditSavedPoster(entry)}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper-2 transition-colors hover:bg-accent"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit in Studio
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadDataUrl(
                                entry.previewDataUrl,
                                entry.headline
                              )
                            }
                            aria-label={`Download ${entry.headline}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper text-ink hover:border-ink"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSavedPoster(entry.id)}
                            aria-label={`Delete ${entry.headline}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rule-2 bg-paper text-ink-2 hover:border-red-500 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : null}
        </>
      )}
    </main>
  );
}
