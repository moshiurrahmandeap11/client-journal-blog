"use client";

import { ArrowUpRight, Camera, FileText, Film, Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import {
  getCategoryLabel,
  useArticlesQuery,
  useCategoriesQuery,
  usePhotosQuery,
  useVideosQuery,
} from "@/lib/queries";

interface SearchResultItem {
  id: string;
  kind: "article" | "photo" | "video";
  title: string;
  subtitle: string;
  href: string;
  thumb?: string | null;
}

export function SearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const locale = useLocale();
  const tSearch = useTranslations("search");
  const tNav = useTranslations("nav");
  const router = useRouter();
  const isRu = locale === "ru";

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { data: articles = [] } = useArticlesQuery(open);
  const { data: photos = [] } = usePhotosQuery(open);
  const { data: videos = [] } = useVideosQuery(open);
  const { data: categories = [] } = useCategoriesQuery(undefined, open);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const rafId = requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const matchedArticles: SearchResultItem[] = articles
      .filter((a) => {
        const title = (isRu && a.titleRu ? a.titleRu : a.title).toLowerCase();
        const summary = (isRu && a.summaryRu ? a.summaryRu : a.summary).toLowerCase();
        const sport = getCategoryLabel(categories, a.sport, locale).toLowerCase();
        return title.includes(q) || summary.includes(q) || sport.includes(q) || a.sport.toLowerCase().includes(q);
      })
      .slice(0, 5)
      .map((a) => ({
        id: `a-${a.id}`,
        kind: "article",
        title: isRu && a.titleRu ? a.titleRu : a.title,
        subtitle: `${tSearch("articlesGroup")} • ${getCategoryLabel(categories, a.sport, locale)}`,
        href: `/articles/${a.slug}`,
        thumb: a.coverImage,
      }));

    const matchedPhotos: SearchResultItem[] = photos
      .filter((p) => {
        const title = (isRu && p.titleRu ? p.titleRu : p.title).toLowerCase();
        const caption = (isRu && p.captionRu ? p.captionRu : p.caption).toLowerCase();
        const sport = getCategoryLabel(categories, p.sport, locale).toLowerCase();
        return title.includes(q) || caption.includes(q) || sport.includes(q) || p.sport.toLowerCase().includes(q);
      })
      .slice(0, 5)
      .map((p) => ({
        id: `p-${p.id}`,
        kind: "photo",
        title: isRu && p.titleRu ? p.titleRu : p.title,
        subtitle: `${tSearch("photosGroup")} • ${getCategoryLabel(categories, p.sport, locale)}`,
        href: "/photos",
        thumb: p.imageUrl,
      }));

    const matchedVideos: SearchResultItem[] = videos
      .filter((v) => {
        const title = (isRu && v.titleRu ? v.titleRu : v.title).toLowerCase();
        const summary = (isRu && v.summaryRu ? v.summaryRu : v.summary).toLowerCase();
        const sport = getCategoryLabel(categories, v.sport, locale).toLowerCase();
        return title.includes(q) || summary.includes(q) || sport.includes(q) || v.sport.toLowerCase().includes(q);
      })
      .slice(0, 4)
      .map((v) => ({
        id: `v-${v.id}`,
        kind: "video",
        title: isRu && v.titleRu ? v.titleRu : v.title,
        subtitle: `${tSearch("videosGroup")} • ${getCategoryLabel(categories, v.sport, locale)}`,
        href: "/videos",
        thumb: v.thumbnailUrl,
      }));

    return [...matchedArticles, ...matchedPhotos, ...matchedVideos];
  }, [query, articles, photos, videos, categories, isRu, locale, tSearch]);

  const quickLinks = useMemo(
    () => [
      { label: tNav("home"), href: "/" },
      { label: tNav("articles"), href: "/articles" },
      { label: tNav("photos"), href: "/photos" },
      { label: tNav("videos"), href: "/videos" },
      { label: tNav("about"), href: "/about" },
    ],
    [tNav]
  );

  if (!open) return null;

  const navigateTo = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) navigateTo(target.href);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tSearch("openSearch")}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-md animate-[fadeIn_160ms_ease-out]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl animate-[scaleIn_180ms_cubic-bezier(0.16,1,0.3,1)]"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.8} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={tSearch("placeholder")}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none sm:text-base"
          />
          <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline-block">
            ESC
          </kbd>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4">
          {!query.trim() ? (
            <div>
              <p className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {tSearch("quickLinks")}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {quickLinks.map((item) => (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigateTo(item.href)}
                    className="flex items-center justify-between rounded-xl border border-border bg-background px-3 py-2.5 text-left text-xs text-foreground transition-colors hover:border-foreground cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-muted">
              {tSearch("noResults")}
            </p>
          ) : (
            <div className="flex flex-col gap-1">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                const Icon =
                  item.kind === "article"
                    ? FileText
                    : item.kind === "photo"
                      ? Camera
                      : Film;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => navigateTo(item.href)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected ? "bg-background" : "hover:bg-background/60"
                    }`}
                  >
                    {item.thumb ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.thumb}
                        alt=""
                        className="h-10 w-12 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted">
                        <Icon className="h-4 w-4" strokeWidth={1.5} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-muted">
                        {item.subtitle}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.5} />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
