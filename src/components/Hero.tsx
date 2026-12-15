"use client";

import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  getCategoryLabel,
  HeroSlotMediaItem,
  useArticlesQuery,
  useCategoriesQuery,
  useHeroQuery,
  usePhotosQuery,
} from "@/lib/queries";

interface HeroStorySlide {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  mediaUrl: string;
  alt: string;
  badge: string;
  title: string;
  summary: string;
  href: string;
}

function HeroSlideVideo({
  src,
  isActive,
}: {
  src: string;
  isActive: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isActive) {
      void el.play().catch(() => undefined);
    } else {
      el.pause();
    }
  }, [isActive]);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay={isActive}
      muted
      loop
      playsInline
      preload={isActive ? "metadata" : "none"}
      className="pointer-events-none block h-full w-full object-cover"
    />
  );
}

function formatDateLabel(dateStr: string, locale: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function Hero() {
  const locale = useLocale();
  const tHero = useTranslations("heroSection");
  const isRu = locale === "ru";

  const { data: heroSlots } = useHeroQuery();
  const { data: articles = [] } = useArticlesQuery();
  const { data: photos = [] } = usePhotosQuery();
  const { data: categories = [] } = useCategoriesQuery();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const pointerStartX = useRef<number | null>(null);

  const heroPool = useMemo<HeroSlotMediaItem[]>(() => {
    if (!heroSlots) return [];
    const ordered: HeroSlotMediaItem[] = [
      ...(heroSlots.topRight ?? []),
      ...(heroSlots.bottomLeft ?? []),
      ...(heroSlots.left ?? []),
      ...(heroSlots.bottomRight ?? []),
    ];
    return ordered;
  }, [heroSlots]);

  const slides = useMemo<HeroStorySlide[]>(() => {
    const targetCount = Math.max(
      1,
      Math.min(4, Math.max(heroPool.length > 0 ? 4 : 0, articles.length))
    );
    const result: HeroStorySlide[] = [];

    for (let i = 0; i < targetCount; i++) {
      const heroItem = heroPool[i];
      const article = articles.length > 0 ? articles[i % articles.length] : null;
      const fallbackPhoto = photos.length > 0 ? photos[i % photos.length] : null;

      const mediaUrl =
        heroItem?.imageUrl ||
        article?.coverImage ||
        fallbackPhoto?.imageUrl ||
        "";
      const mediaType: "IMAGE" | "VIDEO" = heroItem?.mediaType ?? "IMAGE";

      if (!mediaUrl && !article) continue;

      const sportSlug = article?.sport || fallbackPhoto?.sport || "FOOTBALL";
      const badge = getCategoryLabel(categories, sportSlug, locale);
      const title = article
        ? isRu && article.titleRu
          ? article.titleRu
          : article.title
        : fallbackPhoto
          ? isRu && fallbackPhoto.titleRu
            ? fallbackPhoto.titleRu
            : fallbackPhoto.title
          : "STNN SPORTS";
      const summary = article
        ? isRu && article.summaryRu
          ? article.summaryRu
          : article.summary
        : fallbackPhoto
          ? isRu && fallbackPhoto.captionRu
            ? fallbackPhoto.captionRu
            : fallbackPhoto.caption
          : "";
      const href = article ? `/articles/${article.slug}` : "/photos";

      result.push({
        id: heroItem?.id ? `hero-${heroItem.id}-${i}` : `slide-${i}`,
        mediaType,
        mediaUrl,
        alt: heroItem?.alt || title,
        badge,
        title,
        summary,
        href,
      });
    }

    return result;
  }, [heroPool, articles, photos, categories, isRu, locale]);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1 || isHovered) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length, isHovered]);

  const sideStories = useMemo(() => {
    if (articles.length === 0) return [];
    const pool = articles.length > 3 ? articles.slice(1, 4) : articles.slice(0, 3);
    return pool.map((article, idx) => {
      const thumb =
        article.coverImage ||
        heroPool[idx + 1]?.imageUrl ||
        photos[idx]?.imageUrl ||
        null;
      return {
        id: article.id,
        slug: article.slug,
        title: isRu && article.titleRu ? article.titleRu : article.title,
        date: formatDateLabel(article.publishedAt, locale),
        thumb,
      };
    });
  }, [articles, heroPool, photos, isRu, locale]);

  const currentSlide = slides[safeIndex];

  return (
    <section
      aria-label="Featured stories"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto w-11/12 max-w-[1440px] py-4 sm:py-6">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-surface lg:grid-cols-12">
          {/* Left (~68%): Featured Slider */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onPointerDown={(e) => {
              pointerStartX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (pointerStartX.current === null || slides.length <= 1) return;
              const delta = e.clientX - pointerStartX.current;
              pointerStartX.current = null;
              if (Math.abs(delta) < 35) return;
              if (delta < 0) {
                setActiveIndex((prev) => (prev + 1) % slides.length);
              } else {
                setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
              }
            }}
            className="relative min-h-[360px] overflow-hidden bg-[#0D0F12] sm:min-h-[440px] lg:col-span-8 lg:min-h-[500px]"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isActive
                      ? "pointer-events-auto opacity-100"
                      : "pointer-events-none opacity-0"
                  }`}
                >
                  {slide.mediaUrl ? (
                    slide.mediaType === "VIDEO" ? (
                      <HeroSlideVideo src={slide.mediaUrl} isActive={isActive} />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={slide.mediaUrl}
                        alt={slide.alt}
                        className="h-full w-full object-cover object-[50%_20%]"
                      />
                    )
                  ) : null}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-r from-[#090B0E]/92 via-[#090B0E]/60 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/85 via-transparent to-transparent"
                  />
                </div>
              );
            })}

            {currentSlide ? (
              <div className="relative z-10 flex h-full flex-col justify-end p-5 sm:p-8 lg:p-10">
                <div className="max-w-xl">
                  <span className="inline-block -skew-x-12 bg-[#C8FF00] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0D0F12] sm:text-[11px]">
                    <span className="inline-block skew-x-12">
                      {currentSlide.badge}
                    </span>
                  </span>

                  <h1 className="mt-3.5 font-sans text-2xl font-black uppercase italic leading-[0.98] tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {currentSlide.title}
                  </h1>

                  {currentSlide.summary && (
                    <p className="mt-3 line-clamp-2 max-w-lg text-sm leading-relaxed text-zinc-200 sm:text-base">
                      {currentSlide.summary}
                    </p>
                  )}

                  <div className="mt-5">
                    <Link
                      href={currentSlide.href}
                      className="inline-flex items-center gap-2 rounded border border-[#C8FF00] bg-[#090B0E]/50 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#C8FF00] transition-colors hover:bg-[#C8FF00] hover:text-[#0D0F12]"
                    >
                      <span>{tHero("readMore")}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>

                {/* Bottom progress indicator: 01 / 04 + clickable segments */}
                {slides.length > 0 && (
                  <div className="mt-7 flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold tracking-wider text-zinc-200">
                      {String(safeIndex + 1).padStart(2, "0")}
                      <span className="text-zinc-400">
                        {" / "}
                        {String(slides.length).padStart(2, "0")}
                      </span>
                    </span>

                    <div className="flex flex-1 max-w-xs items-center gap-2">
                      {slides.map((slide, idx) => {
                        const isActive = idx === safeIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Slide ${idx + 1}`}
                            className={`h-[3px] flex-1 rounded-full transition-colors duration-300 cursor-pointer ${
                              isActive
                                ? "bg-[#C8FF00]"
                                : "bg-white/30 hover:bg-white/55"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative z-10 flex h-full items-center justify-center p-8 font-mono text-xs text-zinc-400">
                STNN SPORTS
              </div>
            )}
          </div>

          {/* Right (~32%): 3 Stacked Side Stories */}
          <div className="flex flex-col divide-y divide-border border-t border-border bg-surface lg:col-span-4 lg:border-t-0 lg:border-l">
            {sideStories.length > 0 ? (
              sideStories.map((story) => (
                <Link
                  key={story.id}
                  href={`/articles/${story.slug}`}
                  className="group flex flex-1 items-center gap-4 p-4 transition-colors hover:bg-background/60 sm:p-5"
                >
                  {story.thumb ? (
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-border bg-background sm:h-24 sm:w-28">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.thumb}
                        alt={story.title}
                        className="h-full w-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg border border-border bg-background font-mono text-[10px] text-muted sm:h-24 sm:w-28">
                      STNN
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h2 className="line-clamp-3 font-sans text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-[#6D9400] dark:group-hover:text-[#C8FF00] sm:text-base">
                      {story.title}
                    </h2>
                    <p className="mt-1.5 font-mono text-[11px] text-muted">
                      {story.date}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 font-mono text-xs text-muted">
                {tHero("noStories")}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
