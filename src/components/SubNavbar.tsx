"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useSlidingIndicator } from "@/hooks/useSlidingIndicator";
import { Link, usePathname } from "@/i18n/navigation";
import { useCategoriesQuery } from "@/lib/queries";

type SubNavKey =
  | "home"
  | "football"
  | "sports"
  | "photoAlbum"
  | "magazine"
  | "videos"
  | "editorial"
  | "aboutUs";

export function SubNavbar() {
  const t = useTranslations("subnav");
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const isRu = locale === "ru";

  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const [openMenu, setOpenMenu] = useState<"football" | "sports" | null>(null);
  const [hoveredKey, setHoveredKey] = useState<SubNavKey | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<SubNavKey, HTMLElement | null>>({
    home: null,
    football: null,
    sports: null,
    photoAlbum: null,
    magazine: null,
    videos: null,
    editorial: null,
    aboutUs: null,
  });
  const closeTimerRef = useRef<number | null>(null);

  const routeActiveKey: SubNavKey | null = (() => {
    if (pathname === "/") return "home";
    if (pathname.startsWith("/photos")) return "photoAlbum";
    if (pathname.startsWith("/articles")) return "magazine";
    if (pathname.startsWith("/videos")) return "videos";
    if (pathname.startsWith("/about")) return "aboutUs";
    return null;
  })();

  const activePillKey: SubNavKey | null =
    openMenu ?? hoveredKey ?? routeActiveKey;

  const pillStyle = useSlidingIndicator(activePillKey, navRef, itemRefs, [
    locale,
    openMenu,
  ]);

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
      setHoveredKey(null);
    }, 120);
  };

  const openOnHover = (menu: "football" | "sports") => {
    cancelClose();
    setHoveredKey(menu);
    setOpenMenu(menu);
  };

  useEffect(() => {
    if (!openMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setHoveredKey(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setHoveredKey(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [openMenu]);

  const linkBase =
    "relative z-10 inline-flex shrink-0 items-center gap-1 rounded px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors duration-300 whitespace-nowrap cursor-pointer";

  const getTextClass = (key: SubNavKey) =>
    activePillKey === key
      ? "font-bold text-white dark:text-[#0D0F12]"
      : "text-foreground/85 hover:text-foreground";

  return (
    <div
      ref={barRef}
      onMouseLeave={scheduleClose}
      className="relative border-t border-b border-border/80 bg-surface/90 dark:border-b-[#C8FF00]/25"
    >
      <div className="mx-auto w-11/12 max-w-[1440px]">
        <nav
          ref={navRef}
          aria-label="Secondary navigation"
          className="relative flex items-center gap-2 overflow-x-auto py-2 sm:gap-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${pillStyle.left}px)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.visible ? 1 : 0,
            }}
            className="pointer-events-none absolute top-2 bottom-2 left-0 z-0 rounded bg-[#6D9400] transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#C8FF00]"
          />

          <Link
            href="/"
            ref={(el) => {
              itemRefs.current.home = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("home");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("home")}`}
          >
            {t("home")}
          </Link>

          <button
            type="button"
            ref={(el) => {
              itemRefs.current.football = el;
            }}
            onMouseEnter={() => openOnHover("football")}
            onClick={() =>
              setOpenMenu((prev) => (prev === "football" ? null : "football"))
            }
            aria-expanded={openMenu === "football"}
            className={`${linkBase} ${getTextClass("football")}`}
          >
            <span>{t("football")}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${
                openMenu === "football" ? "rotate-180" : ""
              }`}
              strokeWidth={1.8}
            />
          </button>

          <button
            type="button"
            ref={(el) => {
              itemRefs.current.sports = el;
            }}
            onMouseEnter={() => openOnHover("sports")}
            onClick={() =>
              setOpenMenu((prev) => (prev === "sports" ? null : "sports"))
            }
            aria-expanded={openMenu === "sports"}
            className={`${linkBase} ${getTextClass("sports")}`}
          >
            <span>{t("sports")}</span>
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-200 ${
                openMenu === "sports" ? "rotate-180" : ""
              }`}
              strokeWidth={1.8}
            />
          </button>

          <Link
            href="/photos"
            ref={(el) => {
              itemRefs.current.photoAlbum = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("photoAlbum");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("photoAlbum")}`}
          >
            {t("photoAlbum")}
          </Link>

          <Link
            href="/articles"
            ref={(el) => {
              itemRefs.current.magazine = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("magazine");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("magazine")}`}
          >
            {t("magazine")}
          </Link>

          <Link
            href="/videos"
            ref={(el) => {
              itemRefs.current.videos = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("videos");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("videos")}`}
          >
            {t("videos")}
          </Link>

          <Link
            href="/articles"
            ref={(el) => {
              itemRefs.current.editorial = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("editorial");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("editorial")}`}
          >
            {t("editorial")}
          </Link>

          <Link
            href="/about"
            ref={(el) => {
              itemRefs.current.aboutUs = el;
            }}
            onMouseEnter={() => {
              cancelClose();
              setOpenMenu(null);
              setHoveredKey("aboutUs");
            }}
            onClick={() => setOpenMenu(null)}
            className={`${linkBase} ${getTextClass("aboutUs")}`}
          >
            {t("aboutUs")}
          </Link>
        </nav>
      </div>

      {/* Football quick dropdown */}
      {openMenu === "football" && (
        <div
          onMouseEnter={cancelClose}
          className="absolute left-0 right-0 top-full z-40 border-b border-border bg-surface/95 py-3 shadow-xl backdrop-blur-md animate-[fadeIn_140ms_ease-out]"
        >
          <div className="mx-auto flex w-11/12 max-w-[1440px] flex-wrap items-center gap-2">
            <Link
              href="/articles?sport=FOOTBALL"
              onClick={() => setOpenMenu(null)}
              className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00]"
            >
              {tNav("articles")}
            </Link>
            <Link
              href="/photos?sport=FOOTBALL"
              onClick={() => setOpenMenu(null)}
              className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00]"
            >
              {tNav("photos")}
            </Link>
            <Link
              href="/videos?sport=FOOTBALL"
              onClick={() => setOpenMenu(null)}
              className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00]"
            >
              {tNav("videos")}
            </Link>
          </div>
        </div>
      )}

      {/* Dynamic Sports categories dropdown */}
      {openMenu === "sports" && (
        <div
          onMouseEnter={cancelClose}
          className="absolute left-0 right-0 top-full z-40 border-b border-border bg-surface/95 py-3 shadow-xl backdrop-blur-md animate-[fadeIn_140ms_ease-out]"
        >
          <div className="mx-auto flex w-11/12 max-w-[1440px] flex-wrap items-center gap-2">
            {sportCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/photos?sport=${encodeURIComponent(cat.slug)}`}
                onClick={() => setOpenMenu(null)}
                className="rounded-lg border border-border bg-background px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00]"
              >
                {isRu ? cat.nameRu || cat.name : cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
