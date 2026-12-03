"use client";

import { LayoutDashboard, LogOut, Menu, Shield, User, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

type NavKey = "home" | "articles" | "photos" | "videos";

export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedNav, setSelectedNav] = useState<NavKey | null>(() =>
    pathname === "/" ? "home" : null
  );
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const navContainerRef = useRef<HTMLElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<NavKey, HTMLAnchorElement | null>>({
    home: null,
    articles: null,
    photos: null,
    videos: null,
  });

  const navItems: Array<{ key: NavKey; label: string; href: string }> = [
    { key: "home", label: t("home"), href: "/" },
    { key: "articles", label: t("articles"), href: "/#articles" },
    { key: "photos", label: t("photos"), href: "/#photos" },
    { key: "videos", label: t("videos"), href: "/#videos" },
  ];

  const activeNavKey: NavKey | null = (() => {
    if (pathname.startsWith("/articles")) return "articles";
    if (pathname.startsWith("/photos")) return "photos";
    if (pathname.startsWith("/videos")) return "videos";
    if (pathname === "/") return selectedNav ?? "home";
    return null;
  })();

  const updatePillPosition = useCallback(() => {
    if (!activeNavKey) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const activeEl = itemRefs.current[activeNavKey];
    const containerEl = navContainerRef.current;
    if (!activeEl || !containerEl) return;

    setPillStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  }, [activeNavKey]);

  useEffect(() => {
    const rafId = requestAnimationFrame(updatePillPosition);
    const container = navContainerRef.current;
    if (!container) return () => cancelAnimationFrame(rafId);

    const observer = new ResizeObserver(updatePillPosition);
    observer.observe(container);
    Object.values(itemRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [updatePillPosition, locale]);

  useEffect(() => {
    if (!profileOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="relative z-40 border-b border-border bg-background">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            onClick={() => setSelectedNav("home")}
            className="flex shrink-0 items-center gap-3"
          >
            <span className="whitespace-nowrap font-masthead text-[22px] tracking-[0.1em] uppercase text-foreground">
              {t("brand")}
            </span>
            <span className="hidden whitespace-nowrap border-l border-border pl-3 font-mono text-[10px] tracking-[0.14em] text-muted xl:inline">
              {t("edition")}
            </span>
          </Link>

          <nav
            ref={navContainerRef}
            aria-label="Primary"
            className="relative hidden items-center rounded-full border border-border bg-surface p-1 whitespace-nowrap text-sm lg:flex"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left - 4}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.visible ? 1 : 0,
              }}
              className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full border border-foreground/15 bg-background/75 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_2px_8px_rgba(17,17,17,0.06)] transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-foreground/20 dark:bg-foreground/12 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(0,0,0,0.4)]"
            />
            {navItems.map((item) => {
              const isActive = activeNavKey === item.key;
              return (
                <Link
                  key={item.key}
                  ref={(el) => {
                    itemRefs.current[item.key] = el;
                  }}
                  href={item.href}
                  onClick={() => setSelectedNav(item.key)}
                  className={`relative z-10 rounded-full px-4 py-1.5 text-[13px] transition-colors duration-300 ${
                    isActive
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <LanguageToggle />
            <ThemeToggle />

            {!isLoading && user ? (
              <div ref={profileMenuRef} className="relative border-l border-border pl-2.5">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-expanded={profileOpen}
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

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 border border-border bg-surface p-1.5 shadow-sm">
                    <div className="border-b border-border px-3 py-2">
                      <p className="truncate text-sm text-foreground">{user.name}</p>
                      <p className="truncate font-mono text-[11px] text-muted">
                        @{user.username}
                      </p>
                    </div>

                    <div className="flex flex-col gap-0.5 py-1.5">
                      <Link
                        href="/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs text-foreground transition-colors hover:bg-background"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                        <span>{t("dashboard")}</span>
                      </Link>

                      {user.role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs text-accent transition-colors hover:bg-background"
                        >
                          <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>{t("admin")}</span>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-border pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-press transition-colors hover:bg-background cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>{t("logout")}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : !isLoading ? (
              <div className="flex items-center gap-2 border-l border-border pl-2.5">
                <Link
                  href="/login"
                  className="inline-flex h-8 items-center rounded-full border border-border bg-surface px-3.5 font-mono text-xs text-foreground transition-opacity hover:opacity-80"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-8 items-center rounded-full bg-accent px-3.5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90"
                >
                  {t("register")}
                </Link>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-border py-4 lg:hidden">
            <div className="flex flex-col gap-2 text-sm">
              {navItems.map((item) => {
                const isActive = activeNavKey === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      setSelectedNav(item.key);
                      setMobileOpen(false);
                    }}
                    className={`rounded-full px-3.5 py-2 transition-colors ${
                      isActive
                        ? "border border-foreground/15 bg-surface/80 backdrop-blur-md text-foreground"
                        : "text-muted"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <LanguageToggle />
                <ThemeToggle />
              </div>

              {!isLoading && user ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-8 items-center rounded-full border border-border bg-surface px-3.5 font-mono text-xs text-foreground"
                  >
                    {t("dashboard")}
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex h-8 items-center rounded-full bg-accent px-3.5 font-mono text-xs text-accent-foreground"
                    >
                      {t("admin")}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-8 items-center rounded-full border border-press px-3.5 font-mono text-xs text-press cursor-pointer"
                  >
                    {t("logout")}
                  </button>
                </div>
              ) : !isLoading ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-8 items-center rounded-full border border-border bg-surface px-3.5 font-mono text-xs text-foreground"
                  >
                    {t("login")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-8 items-center rounded-full bg-accent px-3.5 font-mono text-xs text-accent-foreground"
                  >
                    {t("register")}
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
