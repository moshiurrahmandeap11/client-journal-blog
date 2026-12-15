"use client";

import { ArrowRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  useArticlesQuery,
  useCategoriesQuery,
  useHeroQuery,
  usePhotosQuery,
} from "@/lib/queries";
import { PhotoEssayItem } from "@/types/journal";

const PhotoLightboxModal = dynamic(
  () => import("./MediaModals").then((m) => m.PhotoLightboxModal),
  { ssr: false }
);

export function PhotoAlbumMagazineSection() {
  const locale = useLocale();
  const t = useTranslations("showcase");
  const isRu = locale === "ru";

  const { data: photos = [] } = usePhotosQuery();
  const { data: articles = [] } = useArticlesQuery();
  const { data: heroSlots } = useHeroQuery();
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");

  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEssayItem | null>(null);

  const albumPhotos = useMemo(() => photos.slice(0, 5), [photos]);

  const magazineCoverUrl = useMemo(() => {
    const portraitHero = heroSlots?.left?.[0]?.imageUrl;
    const featuredArticleCover = articles.find((a) => a.featured && a.coverImage)?.coverImage;
    const fallbackPhoto = photos[5]?.imageUrl || photos[0]?.imageUrl;
    return portraitHero || featuredArticleCover || fallbackPhoto || "";
  }, [heroSlots, articles, photos]);

  const coverSports = useMemo(() => {
    if (sportCategories.length > 0) {
      return sportCategories
        .slice(0, 3)
        .map((c) => (isRu ? c.nameRu || c.name : c.name).toUpperCase());
    }
    return ["FOOTBALL", "BASKETBALL", "MOTORSPORTS"];
  }, [sportCategories, isRu]);

  const getPhotoTitle = (p: PhotoEssayItem) => (isRu && p.titleRu ? p.titleRu : p.title);

  return (
    <>
      <section className="border-b border-border bg-background py-8 sm:py-10">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start lg:gap-7">
            {/* Left (~58%): PHOTO ALBUM / */}
            <div className="lg:col-span-7">
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <h2 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground sm:text-2xl">
                  {t("photoAlbumTitle")}{" "}
                  <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
                </h2>
                <Link
                  href="/photos"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-[#6D9400] dark:hover:text-[#C8FF00]"
                >
                  <span>{t("viewAll")}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Link>
              </div>

              {albumPhotos.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 sm:h-[290px] sm:grid-cols-12 sm:grid-rows-2 sm:gap-2.5 lg:h-[310px] xl:h-[340px]">
                  {/* 1 Rectangular Featured Photo */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setLightboxPhoto(albumPhotos[0])}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setLightboxPhoto(albumPhotos[0]);
                      }
                    }}
                    className="group relative col-span-2 aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface sm:col-span-6 sm:row-span-2 sm:aspect-auto sm:h-full cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={albumPhotos[0].imageUrl}
                      alt={getPhotoTitle(albumPhotos[0])}
                      className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* 4 Tight Square/Grid Photos */}
                  {albumPhotos.slice(1, 5).map((photo) => (
                    <div
                      key={photo.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setLightboxPhoto(photo)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setLightboxPhoto(photo);
                        }
                      }}
                      className="group relative col-span-1 aspect-square overflow-hidden rounded-lg border border-border bg-surface sm:col-span-3 sm:aspect-auto sm:h-full cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.imageUrl}
                        alt={getPhotoTitle(photo)}
                        className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-[290px] items-center justify-center rounded-lg border border-border bg-surface font-mono text-xs text-muted">
                  STNN SPORTS
                </div>
              )}
            </div>

            {/* Right (~42%): MAGAZINE / */}
            <div className="lg:col-span-5">
              <div className="mb-3.5 flex items-center justify-between gap-3">
                <h2 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground sm:text-2xl">
                  {t("magazineTitle")}{" "}
                  <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
                </h2>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#8E1B5E]/30 bg-gradient-to-br from-[#F7ECF2] via-[#EED6E4] to-[#E1B7CF] p-3.5 shadow-lg sm:h-[290px] sm:p-4 lg:h-[310px] xl:h-[340px] dark:border-[#9E1F63]/40 dark:bg-none dark:bg-[#0C090E]">
                {/* Atmospheric reddish-magenta textured backdrop (dark mode) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 hidden dark:block"
                  style={{
                    backgroundImage:
                      "radial-gradient(ellipse 85% 95% at 88% 35%, rgba(168, 28, 102, 0.52), transparent 68%), radial-gradient(circle at 22% 78%, rgba(120, 16, 68, 0.42), transparent 60%), repeating-linear-gradient(125deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 7px)",
                  }}
                />

                <div className="relative z-10 flex h-full flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:gap-5">
                  {/* Magazine cover mockup — fills container height cleanly */}
                  <Link
                    href="/articles"
                    className="group relative block aspect-[3/4] w-[195px] shrink-0 overflow-hidden border border-black/25 bg-[#090B0E] shadow-[0_14px_34px_rgba(0,0,0,0.55)] sm:h-full sm:w-auto dark:border-white/75"
                  >
                    {magazineCoverUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={magazineCoverUrl}
                        alt={t("magazineBrand")}
                        className="h-full w-full object-cover object-[50%_20%] opacity-90 transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/85"
                    />

                    {/* Top cover masthead */}
                    <div className="absolute inset-x-3 top-2.5">
                      <p className="font-sans text-xl font-black uppercase italic leading-none tracking-tight text-white sm:text-2xl">
                        STNN
                      </p>
                      <p className="mt-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-zinc-200 sm:text-[9px]">
                        {t("sportsAndCulture")}
                      </p>
                    </div>

                    {/* Bottom cover issue + sports list */}
                    <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                      <div className="font-mono text-[8px] uppercase leading-tight text-zinc-200 sm:text-[9px]">
                        <p className="font-semibold text-white">{t("issueLabel")}</p>
                        <p className="text-zinc-300">{t("issueDate")}</p>
                      </div>
                      <div className="text-right font-mono text-[7px] font-semibold uppercase leading-tight tracking-wider text-zinc-100 sm:text-[8px]">
                        {coverSports.map((sport) => (
                          <p key={sport}>{sport}</p>
                        ))}
                        <p className="text-[#C8FF00]">&amp; {t("moreLabel")}</p>
                      </div>
                    </div>
                  </Link>

                  {/* Magazine details + CTA */}
                  <div className="flex min-w-0 flex-1 flex-col items-center justify-center text-center sm:items-start sm:text-left">
                    <h3 className="font-sans text-xl font-black uppercase italic leading-[0.94] tracking-tight text-foreground sm:text-2xl xl:text-[28px] dark:text-white">
                      {t("magazineHeading")}
                    </h3>

                    <span
                      aria-hidden="true"
                      className="my-2.5 h-[1.5px] w-14 bg-[#6D9400] dark:bg-[#C8FF00]/70"
                    />

                    <div className="font-mono text-[11px] uppercase leading-[1.5] tracking-[0.14em] text-foreground/75 sm:text-xs dark:text-zinc-300">
                      <p>{t("line1")}</p>
                      <p>{t("line2")}</p>
                      <p>{t("line3")}</p>
                      <p>{t("line4")}</p>
                    </div>

                    <Link
                      href="/articles"
                      className="mt-4 inline-flex items-center gap-2 rounded bg-[#6D9400] px-3.5 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90 sm:text-[11px] dark:bg-[#C8FF00] dark:text-[#0D0F12]"
                    >
                      <span>{t("readMagazine")}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {lightboxPhoto && (
        <PhotoLightboxModal
          photo={lightboxPhoto}
          onClose={() => setLightboxPhoto(null)}
        />
      )}
    </>
  );
}
