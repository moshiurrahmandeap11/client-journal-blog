"use client";

import { LayoutDashboard, LogOut, Shield, User, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { BrandMark } from "./BrandMark";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

type NavKey = "home" | "articles" | "photos" | "videos";
type AuthKey = "login" | "register";

interface SlidingBarState {
  left: number;
  width: number;
  visible: boolean;
}

function useSlidingBar<K extends string>(
  activeKey: K | null,
  containerRef: React.RefObject<HTMLElement | null>,
  itemRefs: React.RefObject<Record<K, HTMLAnchorElement | null>>,
  deps: unknown[]
) {
  const [barStyle, setBarStyle] = useState<SlidingBarState>({
    left: 0,
    width: 0,
    visible: false,
  });

  const updatePosition = useCallback(() => {
    if (!activeKey) {
      setBarStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const activeEl = itemRefs.current[activeKey];
    if (!activeEl) return;
    setBarStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  }, [activeKey, itemRefs]);

  useEffect(() => {
    const rafId = requestAnimationFrame(updatePosition);
    const container = containerRef.current;
    if (!container) return () => cancelAnimationFrame(rafId);

    const observer = new ResizeObserver(updatePosition);
    observer.observe(container);
    Object.values(itemRefs.current).forEach((el) => {
      if (el instanceof Element) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatePosition, containerRef, itemRefs, ...deps]);

  return barStyle;
}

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
  const navContainerRef = useRef<HTMLElement | null>(null);
  const authContainerRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<NavKey, HTMLAnchorElement | null>>({
    home: null,
    articles: null,
    photos: null,
    videos: null,
  });
  const authItemRefs = useRef<Record<AuthKey, HTMLAnchorElement | null>>({
    login: null,
    register: null,
  });

  const navItems: Array<{ key: NavKey; label: string; href: string }> = [
    { key: "home", label: t("home"), href: "/" },
    { key: "articles", label: t("articles"), href: "/articles" },
    { key: "photos", label: t("photos"), href: "/photos" },
    { key: "videos", label: t("videos"), href: "/videos" },
  ];

  const activeNavKey: NavKey | null = (() => {
    if (pathname.startsWith("/articles")) return "articles";
    if (pathname.startsWith("/photos")) return "photos";
    if (pathname.startsWith("/videos")) return "videos";
    if (pathname === "/") return selectedNav ?? "home";
    return null;
  })();

  const activeAuthKey: AuthKey | null = (() => {
    if (pathname.startsWith("/login")) return "login";
    if (pathname.startsWith("/register")) return "register";
    return null;
  })();

  const barStyle = useSlidingBar(activeNavKey, navContainerRef, itemRefs, [locale]);
  const authBarStyle = useSlidingBar(activeAuthKey, authContainerRef, authItemRefs, [
    locale,
    isLoading,
    Boolean(user),
  ]);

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

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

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
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            onClick={() => setSelectedNav("home")}
            className="flex shrink-0 items-center"
          >
            <BrandMark showTagline />
          </Link>

          <nav
            ref={navContainerRef}
            aria-label="Primary"
            className="relative hidden items-center gap-7 whitespace-nowrap lg:flex"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${barStyle.left}px)`,
                width: `${barStyle.width}px`,
                opacity: barStyle.visible ? 1 : 0,
              }}
              className="pointer-events-none absolute bottom-0 left-0 h-[3px] bg-foreground transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                  onClick={() => {
                    setSelectedNav(item.key);
                    if (item.key !== "home") {
                      window.dispatchEvent(new CustomEvent("journal:filter", { detail: item.key }));
                    }
                  }}
                  className={`py-1.5 text-base text-foreground transition-opacity duration-300 hover:opacity-70 ${
                    isActive ? "opacity-100" : "opacity-80"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <LanguageToggle />
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <ThemeToggle />

            {!isLoading && user ? (
              <div ref={profileMenuRef} className="relative border-l border-border pl-4">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-expanded={profileOpen}
                  aria-label={user.name}
                  className="flex h-8 w-8 items-center justify-center overflow-hidden text-foreground transition-opacity hover:opacity-70 cursor-pointer"
                >
                  {user.avatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-[18px] w-[18px] text-foreground" strokeWidth={1.6} />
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
              <div className="border-l border-border pl-4">
                <div
                  ref={authContainerRef}
                  className="relative flex items-center gap-4 text-sm text-foreground"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      transform: `translateX(${authBarStyle.left}px)`,
                      width: `${authBarStyle.width}px`,
                      opacity: authBarStyle.visible ? 1 : 0,
                    }}
                    className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] bg-foreground transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  <Link
                    ref={(el) => {
                      authItemRefs.current.login = el;
                    }}
                    href="/login"
                    className={`py-1.5 transition-opacity duration-300 hover:opacity-70 ${
                      activeAuthKey === "login" ? "opacity-100" : "opacity-80"
                    }`}
                  >
                    {t("login")}
                  </Link>
                  <Link
                    ref={(el) => {
                      authItemRefs.current.register = el;
                    }}
                    href="/register"
                    className={`py-1.5 transition-opacity duration-300 hover:opacity-70 ${
                      activeAuthKey === "register" ? "opacity-100" : "opacity-80"
                    }`}
                  >
                    {t("register")}
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu"
            aria-expanded={mobileOpen}
            className="relative inline-flex h-9 w-9 items-center justify-center text-foreground transition-transform duration-200 active:scale-95 lg:hidden cursor-pointer"
          >
            <span className="relative flex h-3.5 w-4 flex-col justify-between">
              <span
                className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-current transition-all duration-200 ease-out ${
                  mobileOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                }`}
              />
              <span
                className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>

      </div>
    </header>

      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-foreground/25 backdrop-blur-sm transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`relative flex h-full w-[90%] origin-left flex-col justify-between border-r border-foreground/15 bg-background/92 p-5 backdrop-blur-xl shadow-[8px_0_32px_rgba(17,17,17,0.12)] transition-[transform,border-radius,opacity] ${
            mobileOpen
              ? "translate-x-0 scale-x-100 rounded-r-2xl opacity-100 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "-translate-x-full scale-x-95 rounded-r-[48px] opacity-90 duration-400 ease-[cubic-bezier(0.4,0,0.2,1)]"
          } dark:bg-background/88`}
        >
          <div>
            <div className="flex h-12 items-center justify-between border-b border-border pb-4">
              <Link
                href="/"
                onClick={() => {
                  setSelectedNav("home");
                  setMobileOpen(false);
                }}
              >
                <BrandMark />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center border border-border bg-surface text-foreground transition-transform duration-300 hover:rotate-90 active:scale-90 cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1.5 text-sm">
              {navItems.map((item, idx) => {
                const isActive = activeNavKey === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => {
                      setSelectedNav(item.key);
                      if (item.key !== "home") {
                        window.dispatchEvent(new CustomEvent("journal:filter", { detail: item.key }));
                      }
                      setMobileOpen(false);
                    }}
                    style={{
                      transitionDelay: mobileOpen ? `${70 + idx * 45}ms` : "0ms",
                    }}
                    className={`rounded-full px-4 py-2.5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mobileOpen
                        ? "translate-x-0 opacity-100"
                        : "-translate-x-4 opacity-0"
                    } ${
                      isActive
                        ? "border border-foreground/15 bg-surface/85 backdrop-blur-md text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div
              style={{ transitionDelay: mobileOpen ? "250ms" : "0ms" }}
              className={`mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-5 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                mobileOpen ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
              }`}
            >
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>

          <div
            style={{ transitionDelay: mobileOpen ? "300ms" : "0ms" }}
            className={`border-t border-border pt-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mobileOpen ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0"
            }`}
          >
            {!isLoading && user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 px-1">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface">
                    {user.avatar ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="h-full w-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4 text-foreground" strokeWidth={1.5} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-foreground">{user.name}</p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      @{user.username}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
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
              </div>
            ) : !isLoading ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center rounded-full border border-border bg-surface px-4 font-mono text-xs text-foreground"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 items-center rounded-full bg-accent px-4 font-mono text-xs text-accent-foreground"
                >
                  {t("register")}
                </Link>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </>
  );
}
