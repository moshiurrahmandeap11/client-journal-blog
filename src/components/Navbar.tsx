"use client";

import {
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Shield,
  User,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { canAccessAdminPanel, useAuth } from "@/context/AuthContext";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { BrandMark } from "./BrandMark";
import { LanguageToggle } from "./LanguageToggle";
import { SearchModal } from "./SearchModal";
import { SubNavbar } from "./SubNavbar";
import { ThemeToggle } from "./ThemeToggle";

type NavKey = "home" | "articles" | "photos" | "videos" | "about";

export function Navbar() {
  const t = useTranslations("nav");
  const tSearch = useTranslations("search");
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navItems: Array<{ key: NavKey; label: string; href: string }> = [
    { key: "home", label: t("home"), href: "/" },
    { key: "articles", label: t("articles"), href: "/articles" },
    { key: "photos", label: t("photos"), href: "/photos" },
    { key: "videos", label: t("videos"), href: "/videos" },
    { key: "about", label: t("about"), href: "/about" },
  ];

  const activeNavKey: NavKey | null = (() => {
    if (pathname.startsWith("/articles")) return "articles";
    if (pathname.startsWith("/photos")) return "photos";
    if (pathname.startsWith("/videos")) return "videos";
    if (pathname.startsWith("/about")) return "about";
    if (pathname === "/") return "home";
    return null;
  })();

  useEffect(() => {
    const handleGlobalShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setMenuOpen(false);
        setSearchOpen((prev) => !prev);
      }
    };

    document.addEventListener("keydown", handleGlobalShortcut);
    return () => document.removeEventListener("keydown", handleGlobalShortcut);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    router.push("/");
  };

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="flex h-16 items-center justify-between gap-3 sm:gap-4">
            {/* Left: Logo + Divider + Tagline */}
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-5">
              <Link href="/" className="flex shrink-0 items-center">
                <BrandMark />
              </Link>

              <span
                aria-hidden="true"
                className="hidden h-7 w-px shrink-0 bg-border md:inline-block"
              />

              <p className="hidden truncate font-mono text-[11px] uppercase tracking-[0.16em] text-muted md:block lg:text-xs">
                {t("tagline")}
              </p>
            </div>

            {/* Right: Languages | Search | Hamburger */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <LanguageToggle />

              <span
                aria-hidden="true"
                className="h-5 w-px shrink-0 bg-border"
              />

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(true);
                }}
                aria-label={`${tSearch("openSearch")} (Ctrl+K)`}
                title={`${tSearch("openSearch")} (Ctrl+K)`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-opacity hover:opacity-75 cursor-pointer"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Menu"
                aria-expanded={menuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-opacity hover:opacity-75 cursor-pointer"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.7} />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={1.7} />
                )}
              </button>
            </div>
          </div>
        </div>
        <SubNavbar />
      </header>

      {/* Left-to-right animated drawer */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 transition-opacity duration-300 ease-out ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <aside
          aria-label="Navigation drawer"
          className={`relative flex h-full w-[min(86vw,340px)] flex-col justify-between border-r border-border bg-surface p-5 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <Link href="/" onClick={() => setMenuOpen(false)}>
                <BrandMark />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <p className="mt-3 border-b border-border pb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t("tagline")}
            </p>

            <nav aria-label="Drawer navigation" className="mt-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = activeNavKey === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                      isActive
                        ? "bg-background font-semibold text-foreground"
                        : "text-muted hover:bg-background/60 hover:text-foreground"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#6D9400] dark:bg-[#C8FF00]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 px-1">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Theme
              </span>
              <ThemeToggle />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            {!isLoading && user ? (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2.5 px-2 py-1">
                  {user.avatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-muted" strokeWidth={1.6} />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate font-mono text-[10px] text-muted">
                      @{user.username}
                    </p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-background"
                >
                  <LayoutDashboard className="h-4 w-4 text-muted" strokeWidth={1.6} />
                  <span>{t("dashboard")}</span>
                </Link>

                {canAccessAdminPanel(user) && (
                  <Link
                    href="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-background"
                  >
                    <Shield className="h-4 w-4 text-muted" strokeWidth={1.6} />
                    <span>{t("admin")}</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-press transition-colors hover:bg-background cursor-pointer"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.6} />
                  <span>{t("logout")}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background text-xs font-medium text-foreground transition-colors hover:border-foreground"
                >
                  {t("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
                >
                  {t("register")}
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      {searchOpen && (
        <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </>
  );
}
