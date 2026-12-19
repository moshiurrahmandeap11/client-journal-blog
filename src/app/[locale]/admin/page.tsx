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
  ShieldCheck,
  Tags,
  User,
  Users,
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
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { HeroGridManager } from "@/components/admin/HeroGridManager";
import { PhotosManager } from "@/components/admin/PhotosManager";
import { RbacManager } from "@/components/admin/RbacManager";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { TeamManager } from "@/components/admin/TeamManager";
import { VideosManager } from "@/components/admin/VideosManager";
import {
  canAccessAdminPanel,
  hasPermission,
  useAuth,
} from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";

type AdminTab =
  | "hero"
  | "articles"
  | "photos"
  | "videos"
  | "categories"
  | "team"
  | "bio"
  | "settings"
  | "rbac"
  | "profile";

const VALID_ADMIN_TABS: AdminTab[] = [
  "hero",
  "articles",
  "photos",
  "videos",
  "categories",
  "team",
  "bio",
  "settings",
  "rbac",
  "profile",
];

const ADMIN_TAB_STORAGE_KEY = "touchline_admin_active_tab";

function getInitialAdminTab(): AdminTab {
  if (typeof window === "undefined") return "hero";
  const urlTab = new URLSearchParams(window.location.search).get("tab") as AdminTab | null;
  if (urlTab && VALID_ADMIN_TABS.includes(urlTab)) return urlTab;
  try {
    const saved = window.sessionStorage.getItem(ADMIN_TAB_STORAGE_KEY) as AdminTab | null;
    if (saved && VALID_ADMIN_TABS.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return "hero";
}

export default function AdminDashboardPage() {
  const tNav = useTranslations("nav");
  const tDash = useTranslations("dashboard");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTab>(getInitialAdminTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    try {
      window.sessionStorage.setItem(ADMIN_TAB_STORAGE_KEY, tab);
    } catch {
      // Ignore storage access errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  };

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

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

  if (!canAccessAdminPanel(user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="border border-press bg-surface p-6 font-mono text-xs text-press">
          {tDash("accessDenied")}
        </div>
      </div>
    );
  }

  const allNavItems: Array<{
    key: AdminTab;
    label: string;
    icon: typeof Images;
    allowed: boolean;
  }> = [
    {
      key: "hero",
      label: tAdmin("navHeroGrid"),
      icon: Images,
      allowed: hasPermission(user, "hero.manage"),
    },
    {
      key: "articles",
      label: tAdmin("navArticles"),
      icon: FileText,
      allowed: hasPermission(user, "articles.manage"),
    },
    {
      key: "photos",
      label: tAdmin("navPhotos"),
      icon: Camera,
      allowed: hasPermission(user, "photos.manage"),
    },
    {
      key: "videos",
      label: tAdmin("navVideos"),
      icon: Film,
      allowed: hasPermission(user, "videos.manage"),
    },
    {
      key: "categories",
      label: tAdmin("navCategories"),
      icon: Tags,
      allowed: hasPermission(user, "categories.manage"),
    },
    {
      key: "team",
      label: tAdmin("navTeam"),
      icon: Users,
      allowed:
        hasPermission(user, "team.manage") ||
        hasPermission(user, "applications.manage"),
    },
    {
      key: "bio",
      label: tAdmin("navBio"),
      icon: BadgeInfo,
      allowed: hasPermission(user, "bio.manage"),
    },
    {
      key: "settings",
      label: tAdmin("navSettings"),
      icon: Settings,
      allowed:
        hasPermission(user, "settings.manage") ||
        hasPermission(user, "newsletter.manage"),
    },
    {
      key: "rbac",
      label: tAdmin("navRbac"),
      icon: ShieldCheck,
      allowed: hasPermission(user, "rbac.manage"),
    },
    {
      key: "profile",
      label: tAdmin("navProfile"),
      icon: User,
      allowed: true,
    },
  ];

  const navItems = allNavItems.filter((item) => item.allowed);
  const effectiveTab: AdminTab = navItems.some((item) => item.key === activeTab)
    ? activeTab
    : (navItems[0]?.key ?? "profile");

  const activeTitle =
    navItems.find((item) => item.key === effectiveTab)?.label ??
    navItems[0]?.label ??
    tAdmin("navProfile");

  const sidebarNav = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex h-10 items-center justify-between border-b border-border pb-3">
          <Link href="/">
            <BrandMark />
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
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = effectiveTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  selectTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex items-center gap-2.5 rounded-full px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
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
    <div className="flex min-h-screen bg-background text-foreground lg:h-screen lg:overflow-hidden">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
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

      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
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
            <h1 className="font-serif text-xl text-foreground">{activeTitle}</h1>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => selectTab("profile")}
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

        <main className="flex-1 p-4 sm:p-6 lg:overflow-y-auto">
          {effectiveTab === "hero" && <HeroGridManager />}
          {effectiveTab === "articles" && <ArticlesManager />}
          {effectiveTab === "photos" && <PhotosManager />}
          {effectiveTab === "videos" && <VideosManager />}
          {effectiveTab === "categories" && <CategoriesManager />}
          {effectiveTab === "team" && <TeamManager />}
          {effectiveTab === "bio" && <BioManager />}
          {effectiveTab === "settings" && <SettingsManager />}
          {effectiveTab === "rbac" && <RbacManager />}
          {effectiveTab === "profile" && (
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
                  <dd className="font-mono text-xs text-press">
                    {user.customRole ? `${user.role} · ${user.customRole.name}` : user.role}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
