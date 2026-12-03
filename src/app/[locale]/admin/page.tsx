"use client";

import {
  ArrowUpRight,
  BadgeInfo,
  Camera,
  FileText,
  Film,
  Images,
  LogOut,
  Settings,
  User,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { AvatarUploadCard } from "@/components/AvatarUploadCard";
import { BrandMark } from "@/components/BrandMark";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArticlesManager } from "@/components/admin/ArticlesManager";
import { BioManager } from "@/components/admin/BioManager";
import { HeroGridManager } from "@/components/admin/HeroGridManager";
import { PhotosManager } from "@/components/admin/PhotosManager";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { VideosManager } from "@/components/admin/VideosManager";
import { useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch, apiUpload } from "@/lib/api";

type AdminTab = "hero" | "profile";
type HeroSlotKey = "left" | "topRight" | "bottomLeft" | "bottomRight";

interface HeroImageItem {
  id: string;
  slot: HeroSlotKey;
  imageUrl: string;
  alt: string;
  order: number;
}

type HeroSlotsState = Record<HeroSlotKey, HeroImageItem[]>;

const EMPTY_SLOTS: HeroSlotsState = {
  left: [],
  topRight: [],
  bottomLeft: [],
  bottomRight: [],
};

interface SlotDropCardProps {
  slotKey: HeroSlotKey;
  title: string;
  items: HeroImageItem[];
  onUploaded: (slot: HeroSlotKey, added: HeroImageItem[]) => void;
  onDeleted: (slot: HeroSlotKey, id: string) => void;
}

function SlotDropCard({
  slotKey,
  title,
  items,
  onUploaded,
  onDeleted,
}: SlotDropCardProps) {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (files.length === 0) return;

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const res = await apiUpload<{ images: HeroImageItem[] }>(
        `/hero/${slotKey}`,
        formData,
        "POST"
      );

      if (res.data?.images) {
        onUploaded(slotKey, res.data.images);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files?.length) {
      void uploadFiles(e.dataTransfer.files);
    }
  };

  const handleDelete = async (id: string) => {
    setError("");
    setDeletingId(id);
    try {
      await apiFetch(`/hero/${id}`, { method: "DELETE" });
      onDeleted(slotKey, id);
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col border border-border bg-surface p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-serif text-lg text-foreground">{title}</h2>
        <span className="font-mono text-xs text-muted">
          {items.length}
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={(e) => {
          if (e.target.files?.length) {
            void uploadFiles(e.target.files);
          }
        }}
        className="hidden"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={handleDrop}
        className={`mt-4 flex min-h-24 flex-col items-center justify-center gap-2 border border-dashed p-4 text-center transition-colors cursor-pointer ${
          isDragActive
            ? "border-accent bg-background"
            : "border-border bg-background/60 hover:border-foreground"
        }`}
      >
        <Upload className="h-4 w-4 text-muted" strokeWidth={1.5} />
        <span className="font-mono text-xs text-muted">
          {uploading ? tAdmin("uploading") : tAdmin("dropZone")}
        </span>
      </div>

      {error && (
        <p className="mt-3 border border-press bg-background px-3 py-1.5 font-mono text-xs text-press">
          {error}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="group relative aspect-video overflow-hidden border border-border bg-background"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.imageUrl}
                alt={item.alt || title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                disabled={deletingId === item.id}
                aria-label={tAdmin("deleteImage")}
                onClick={() => handleDelete(item.id)}
                className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press transition-opacity hover:opacity-100 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const tNav = useTranslations("nav");
  const tDash = useTranslations("dashboard");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>("hero");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [slots, setSlots] = useState<HeroSlotsState>(EMPTY_SLOTS);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== "admin") return;

    apiFetch<{ slots: HeroSlotsState }>("/hero", { method: "GET" })
      .then((res) => {
        if (res.data?.slots) {
          setSlots(res.data.slots);
        }
      })
      .catch(() => undefined);
  }, [user]);

  const handleUploaded = useCallback((slot: HeroSlotKey, added: HeroImageItem[]) => {
    setSlots((prev) => ({
      ...prev,
      [slot]: [...prev[slot], ...added],
    }));
  }, []);

  const handleDeleted = useCallback((slot: HeroSlotKey, id: string) => {
    setSlots((prev) => ({
      ...prev,
      [slot]: prev[slot].filter((item) => item.id !== id),
    }));
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-muted">
        {tCommon("loading")}
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="border border-press bg-surface p-6 font-mono text-xs text-press">
          {tDash("accessDenied")}
        </div>
      </div>
    );
  }

  const slotConfigs: Array<{ key: HeroSlotKey; title: string }> = [
    { key: "left", title: tAdmin("slotLeft") },
    { key: "topRight", title: tAdmin("slotTopRight") },
    { key: "bottomLeft", title: tAdmin("slotBottomLeft") },
    { key: "bottomRight", title: tAdmin("slotBottomRight") },
  ];

  const sidebarNav = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex h-10 items-center justify-between border-b border-border pb-3">
          <Link
            href="/"
            className="font-masthead text-xl tracking-[0.1em] uppercase text-foreground"
          >
            {tNav("brand")}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border lg:hidden cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="mt-5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("hero");
              setSidebarOpen(false);
            }}
            className={`flex items-center gap-2.5 rounded-full px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
              activeTab === "hero"
                ? "bg-accent text-accent-foreground"
                : "text-foreground hover:bg-background"
            }`}
          >
            <Images className="h-4 w-4" strokeWidth={1.5} />
            <span>{tAdmin("navHeroGrid")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("profile");
              setSidebarOpen(false);
            }}
            className={`flex items-center gap-2.5 rounded-full px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
              activeTab === "profile"
                ? "bg-accent text-accent-foreground"
                : "text-foreground hover:bg-background"
            }`}
          >
            <User className="h-4 w-4" strokeWidth={1.5} />
            <span>{tAdmin("navProfile")}</span>
          </button>
        </nav>
      </div>

      <div className="flex flex-col gap-1.5 border-t border-border pt-4">
        <Link
          href="/"
          className="flex items-center justify-between rounded-full border border-border bg-background px-4 py-2 font-mono text-xs text-foreground transition-opacity hover:opacity-80"
        >
          <span>{tAdmin("viewSite")}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-full px-4 py-2 text-left font-mono text-xs text-press transition-colors hover:bg-background cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{tNav("logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:block">
        {sidebarNav}
      </aside>

      <div
        aria-hidden={!sidebarOpen}
        className={`fixed inset-0 z-50 flex lg:hidden ${
          sidebarOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setSidebarOpen(false)}
          className={`absolute inset-0 bg-foreground/25 backdrop-blur-sm transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`relative h-full w-[90%] origin-left border-r border-foreground/15 bg-surface/92 backdrop-blur-xl transition-[transform,border-radius,opacity] ${
            sidebarOpen
              ? "translate-x-0 scale-x-100 rounded-r-2xl opacity-100 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "-translate-x-full scale-x-95 rounded-r-[48px] opacity-90 duration-400 ease-[cubic-bezier(0.4,0,0.2,1)]"
          }`}
        >
          {sidebarNav}
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Menu"
              aria-expanded={sidebarOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-transform duration-200 active:scale-95 lg:hidden cursor-pointer"
            >
              <span className="relative flex h-3.5 w-4 flex-col justify-between">
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sidebarOpen ? "translate-y-[6px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-200 ease-out ${
                    sidebarOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sidebarOpen ? "-translate-y-[6px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
            <h1 className="font-serif text-xl text-foreground">
              {activeTab === "hero" ? tAdmin("navHeroGrid") : tAdmin("navProfile")}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              aria-label={user.name}
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full transition-opacity hover:opacity-80 cursor-pointer"
            >
              {user.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-foreground" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6">
          {activeTab === "hero" ? (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              {slotConfigs.map((slot) => (
                <SlotDropCard
                  key={slot.key}
                  slotKey={slot.key}
                  title={slot.title}
                  items={slots[slot.key]}
                  onUploaded={handleUploaded}
                  onDeleted={handleDeleted}
                />
              ))}
            </div>
          ) : (
            <div className="max-w-lg border border-border bg-surface p-6">
              <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
                {tDash("profileHeading")}
              </h2>
              <AvatarUploadCard />
              <dl className="mt-4 flex flex-col gap-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-border pb-2">
                  <dt className="font-mono text-xs text-muted">{tDash("usernameLabel")}</dt>
                  <dd className="font-mono text-xs text-foreground">@{user.username}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border pb-2">
                  <dt className="font-mono text-xs text-muted">{tDash("emailLabel")}</dt>
                  <dd className="text-foreground">{user.email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-mono text-xs text-muted">{tDash("roleLabel")}</dt>
                  <dd className="font-mono text-xs uppercase text-press">{user.role}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
