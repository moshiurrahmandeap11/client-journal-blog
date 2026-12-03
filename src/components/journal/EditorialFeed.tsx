"use client";

import { ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import {
  ArticleItem,
  JournalistBioItem,
  PhotoEssayItem,
  SportType,
  VideoDispatchItem,
} from "@/types/journal";
import {
  PhotoLightboxModal,
  SportFilter,
  SportFilterBar,
  VideoPlayerModal,
} from "./MediaModals";
import { VideoPreviewCard } from "./VideoPreviewCard";

type MediaFilter = "all" | "articles" | "photos" | "videos";

export function EditorialFeed() {
  const locale = useLocale();
  const t = useTranslations("journal");
  const isRu = locale === "ru";

  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [photos, setPhotos] = useState<PhotoEssayItem[]>([]);
  const [videos, setVideos] = useState<VideoDispatchItem[]>([]);
  const [bio, setBio] = useState<JournalistBioItem | null>(null);

  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [sportFilter, setSportFilter] = useState<SportFilter>("ALL");
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEssayItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<{ articles: ArticleItem[] }>("/articles", { method: "GET" }, false),
      apiFetch<{ photos: PhotoEssayItem[] }>("/photos", { method: "GET" }, false),
      apiFetch<{ videos: VideoDispatchItem[] }>("/videos", { method: "GET" }, false),
      apiFetch<{ bio: JournalistBioItem | null }>("/bio", { method: "GET" }, false),
    ])
      .then(([artRes, photoRes, vidRes, bioRes]) => {
        setArticles(artRes.data?.articles ?? []);
        setPhotos(photoRes.data?.photos ?? []);
        setVideos(vidRes.data?.videos ?? []);
        setBio(bioRes.data?.bio ?? null);
      })
      .catch(() => undefined);
  }, []);

  const leadArticle = articles.find((a) => a.featured) ?? articles[0] ?? null;
  const secondaryArticles = articles
    .filter((a) => a.id !== leadArticle?.id)
    .slice(0, 3);

  const filterBySport = <T extends { sport: SportType }>(list: T[]) =>
    sportFilter === "ALL" ? list : list.filter((item) => item.sport === sportFilter);

  const visibleArticles =
    mediaFilter === "all" || mediaFilter === "articles" ? filterBySport(articles) : [];
  const visiblePhotos =
    mediaFilter === "all" || mediaFilter === "photos" ? filterBySport(photos) : [];
  const visibleVideos =
    mediaFilter === "all" || mediaFilter === "videos" ? filterBySport(videos) : [];

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);

  return (
    <>
      <section id="photos" className="border-b border-border bg-surface py-12 sm:py-16">
        <div id="videos" className="mx-auto w-11/12 md:w-9/12">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
            <h2 className="font-serif text-2xl text-foreground sm:text-4xl">
              {t("archiveTitle")}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-border bg-background p-1 font-mono text-xs">
                {(
                  [
                    { key: "all", label: t("filterAll") },
                    { key: "articles", label: t("filterArticles") },
                    { key: "photos", label: t("filterPhotos") },
                    { key: "videos", label: t("filterVideos") },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setMediaFilter(tab.key)}
                    className={`rounded-full px-3.5 py-1 transition-colors cursor-pointer ${
                      mediaFilter === tab.key
                        ? "bg-accent text-accent-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <SportFilterBar value={sportFilter} onChange={setSportFilter} />
            <div className="flex items-center gap-4 font-mono text-xs text-accent">
              <Link href="/articles" className="hover:underline underline-offset-4">
                {t("filterArticles")}
              </Link>
              <Link href="/photos" className="hover:underline underline-offset-4">
                {t("filterPhotos")}
              </Link>
              <Link href="/videos" className="hover:underline underline-offset-4">
                {t("filterVideos")}
              </Link>
            </div>
          </div>

          {visibleArticles.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/articles/${article.slug}`}
                  className="flex flex-col justify-between border border-border bg-background p-4 transition-opacity hover:opacity-85"
                >
                  <div>
                    {article.coverImage && (
                      <div className="mb-3 overflow-hidden border border-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.coverImage}
                          alt={getText(article.title, article.titleRu)}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="font-mono text-[10px] text-accent">
                      {t(`sports.${article.sport}`)} • {t(`categories.${article.category}`)}
                    </p>
                    <h3 className="mt-2 font-serif text-lg leading-snug text-foreground">
                      {getText(article.title, article.titleRu)}
                    </h3>
                  </div>
                  <span className="mt-4 font-mono text-[11px] text-muted">
                    {article.readMinutes} {t("minRead")}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {visiblePhotos.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visiblePhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group flex flex-col border border-border bg-background text-left transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <div className="w-full overflow-hidden border-b border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageUrl}
                      alt={getText(photo.title, photo.titleRu)}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex w-full flex-col p-4">
                    <span className="font-mono text-[10px] text-accent">
                      {t(`sports.${photo.sport}`)} • {photo.venue}
                    </span>
                    <span className="mt-1.5 font-serif text-lg text-foreground">
                      {getText(photo.title, photo.titleRu)}
                    </span>
                    <span className="mt-2 font-mono text-[10px] text-muted">
                      {photo.takenAt} • {photo.credit}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {visibleVideos.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {visibleVideos.map((video) => (
                <VideoPreviewCard
                  key={video.id}
                  video={video}
                  cardBgClass="bg-background"
                  onSelect={setActiveVideo}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {leadArticle && (
        <section id="articles" className="border-b border-border bg-background py-12 sm:py-16">
          <div className="mx-auto w-11/12 md:w-9/12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <article className="lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-[11px] text-accent">
                  <span>
                    {t(`sports.${leadArticle.sport}`)} • {t(`categories.${leadArticle.category}`)}
                  </span>
                  <span className="text-muted">
                    {leadArticle.readMinutes} {t("minRead")}
                  </span>
                </div>

                {leadArticle.coverImage && (
                  <Link
                    href={`/articles/${leadArticle.slug}`}
                    className="mt-5 block overflow-hidden border border-border bg-surface"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={leadArticle.coverImage}
                      alt={getText(leadArticle.title, leadArticle.titleRu)}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                    />
                  </Link>
                )}

                <p className="mt-5 font-mono text-[11px] text-muted">
                  {leadArticle.dateline}
                </p>

                <h2 className="mt-2 font-serif text-2xl leading-[1.15] tracking-tight text-foreground sm:text-4xl">
                  <Link
                    href={`/articles/${leadArticle.slug}`}
                    className="transition-colors hover:text-accent"
                  >
                    {getText(leadArticle.title, leadArticle.titleRu)}
                  </Link>
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                  {getText(leadArticle.summary, leadArticle.summaryRu)}
                </p>

                <Link
                  href={`/articles/${leadArticle.slug}`}
                  className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <span>{t("readStory")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </article>

              <div className="flex flex-col border-t border-border pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                <div className="flex items-center justify-between border-b border-border pb-3 font-mono text-[11px]">
                  <span className="text-muted">{t("latestHeadlines")}</span>
                  <Link href="/articles" className="text-accent hover:underline underline-offset-4">
                    {t("viewAll")}
                  </Link>
                </div>

                <div className="flex flex-1 flex-col divide-y divide-border">
                  {secondaryArticles.map((item) => (
                    <article key={item.id} className="py-5 first:pt-4">
                      <div className="flex items-center justify-between font-mono text-[10px] text-accent">
                        <span>
                          {t(`sports.${item.sport}`)} • {t(`categories.${item.category}`)}
                        </span>
                        <span className="text-muted">
                          {item.readMinutes} {t("minRead")}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-xl leading-snug text-foreground">
                        <Link
                          href={`/articles/${item.slug}`}
                          className="transition-colors hover:text-accent"
                        >
                          {getText(item.title, item.titleRu)}
                        </Link>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {getText(item.summary, item.summaryRu)}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {bio && (
        <section className="bg-background py-12 sm:py-16">
          <div className="mx-auto w-11/12 md:w-9/12">
            <div className="grid grid-cols-1 gap-8 border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="font-serif text-2xl text-foreground sm:text-3xl">
                  {getText(bio.name, bio.nameRu)}
                </h2>
                <p className="mt-1 font-mono text-xs text-muted">
                  {getText(bio.roleTitle, bio.roleTitleRu)}
                </p>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground">
                  {getText(bio.bio, bio.bioRu)}
                </p>
              </div>

              <div className="flex flex-col justify-between gap-5 border-t border-border pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                <div>
                  <p className="font-mono text-[10px] text-muted">{t("beatsLabel")}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {bio.beats.map((beat) => (
                      <span
                        key={beat}
                        className="rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-foreground"
                      >
                        {beat}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] text-muted">{t("credentialsLabel")}</p>
                  <ul className="mt-2 flex flex-col gap-1 font-mono text-xs text-foreground">
                    {bio.credentials.map((cred) => (
                      <li key={cred}>{cred}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-mono text-[10px] text-muted">{t("contactLabel")}</p>
                  <a
                    href={`mailto:${bio.email}`}
                    className="mt-1 inline-block font-mono text-xs text-accent underline underline-offset-4"
                  >
                    {bio.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <PhotoLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
