"use client";

import { ArrowUpRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { useNearViewport } from "@/hooks/useNearViewport";
import { useSlidingIndicator } from "@/hooks/useSlidingIndicator";
import { Link } from "@/i18n/navigation";
import {
  getCategoryLabel,
  useArticlesQuery,
  useBioQuery,
  useCategoriesQuery,
  usePhotosQuery,
  useVideosQuery,
} from "@/lib/queries";
import {
  ArticleItem,
  PhotoEssayItem,
  VideoDispatchItem,
} from "@/types/journal";
import { JournalistIntroBanner } from "./JournalistIntroBanner";
import { VideoPreviewCard } from "./VideoPreviewCard";

const PhotoLightboxModal = dynamic(
  () => import("./MediaModals").then((m) => m.PhotoLightboxModal),
  { ssr: false }
);

const VideoPlayerModal = dynamic(
  () => import("./MediaModals").then((m) => m.VideoPlayerModal),
  { ssr: false }
);

type MediaFilter = "all" | "articles" | "photos" | "videos";

const DEFAULT_INTRO_VIDEO_URL = "https://assets.mixkit.co/videos/43499/43499-720.mp4";
const MAX_FEED_ITEMS = 6;

export function EditorialFeed() {
  const locale = useLocale();
  const t = useTranslations("journal");
  const isRu = locale === "ru";

  const { ref: feedRef, isNear: feedNear } = useNearViewport<HTMLDivElement>({
    rootMargin: "60px 0px",
    once: true,
  });
  const { data: categories = [] } = useCategoriesQuery();
  const { ref: bioRef, isNear: bioNear } = useNearViewport<HTMLDivElement>({
    rootMargin: "320px 0px",
    once: true,
  });

  const articlesQuery = useArticlesQuery(feedNear);
  const photosQuery = usePhotosQuery(feedNear);
  const videosQuery = useVideosQuery(feedNear);
  const bioQuery = useBioQuery(bioNear);

  const articles = useMemo(() => articlesQuery.data ?? [], [articlesQuery.data]);
  const photos = useMemo(() => photosQuery.data ?? [], [photosQuery.data]);
  const videos = useMemo(() => videosQuery.data ?? [], [videosQuery.data]);
  const bio = bioQuery.data ?? null;

  const isFeedLoading =
    !feedNear ||
    articlesQuery.isLoading ||
    photosQuery.isLoading ||
    videosQuery.isLoading;

  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const filterContainerRef = useRef<HTMLDivElement | null>(null);
  const filterItemRefs = useRef<Record<MediaFilter, HTMLButtonElement | null>>({
    all: null,
    articles: null,
    photos: null,
    videos: null,
  });
  const filterPillStyle = useSlidingIndicator(
    mediaFilter,
    filterContainerRef,
    filterItemRefs,
    [locale]
  );

  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEssayItem | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

  const leadArticle = articles.find((a) => a.featured) ?? articles[0] ?? null;
  const secondaryArticles = articles
    .filter((a) => a.id !== leadArticle?.id)
    .slice(0, 3);

  type FeedCardItem =
    | { kind: "article"; item: ArticleItem }
    | { kind: "photo"; item: PhotoEssayItem }
    | { kind: "video"; item: VideoDispatchItem };

  const feedItems: FeedCardItem[] = useMemo(() => {
    if (mediaFilter === "articles") {
      return articles
        .slice(0, MAX_FEED_ITEMS)
        .map((item) => ({ kind: "article" as const, item }));
    }
    if (mediaFilter === "photos") {
      return photos
        .slice(0, MAX_FEED_ITEMS)
        .map((item) => ({ kind: "photo" as const, item }));
    }
    if (mediaFilter === "videos") {
      return videos
        .slice(0, MAX_FEED_ITEMS)
        .map((item) => ({ kind: "video" as const, item }));
    }

    const combined: FeedCardItem[] = [];
    const maxLen = Math.max(articles.length, photos.length, videos.length);
    for (let i = 0; i < maxLen && combined.length < MAX_FEED_ITEMS; i += 1) {
      if (i < articles.length && combined.length < MAX_FEED_ITEMS) {
        combined.push({ kind: "article", item: articles[i] });
      }
      if (i < photos.length && combined.length < MAX_FEED_ITEMS) {
        combined.push({ kind: "photo", item: photos[i] });
      }
      if (i < videos.length && combined.length < MAX_FEED_ITEMS) {
        combined.push({ kind: "video", item: videos[i] });
      }
    }
    return combined;
  }, [mediaFilter, articles, photos, videos]);

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);
  const introVideoSrc = !bioNear
    ? null
    : bio && bio.introVideoUrl !== undefined
      ? bio.introVideoUrl
      : bioQuery.isSuccess
        ? DEFAULT_INTRO_VIDEO_URL
        : null;

  return (
    <>
      <section id="photos" className="border-b border-border bg-background py-12 sm:py-16">
        <div id="videos" className="mx-auto w-11/12 md:w-9/12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-serif text-2xl text-foreground sm:text-4xl">
              {t("archiveTitle")}
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div
                ref={filterContainerRef}
                className="relative inline-flex items-center p-1 font-mono text-xs"
              >
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${filterPillStyle.left}px)`,
                    width: `${filterPillStyle.width}px`,
                    opacity: filterPillStyle.visible ? 1 : 0,
                  }}
                  className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-2xl bg-accent transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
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
                    ref={(el) => {
                      filterItemRefs.current[tab.key] = el;
                    }}
                    type="button"
                    onClick={() => setMediaFilter(tab.key)}
                    className={`relative z-10 px-3.5 py-1.5 transition-colors duration-300 cursor-pointer ${
                      mediaFilter === tab.key
                        ? "text-accent-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            ref={feedRef}
            className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {feedItems.length > 0 ? (
              feedItems.map((entry) => {
                if (entry.kind === "article") {
                  const article = entry.item;
                  return (
                    <Link
                      key={`article-${article.id}`}
                      href={`/articles/${article.slug}`}
                      className="group flex flex-col"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface">
                        {article.coverImage ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={article.coverImage}
                            alt={getText(article.title, article.titleRu)}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center p-5 text-xs text-muted">
                            {getText(article.title, article.titleRu)}
                          </div>
                        )}
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm leading-snug">
                        <span className="text-foreground">
                          {getText(article.title, article.titleRu)}
                        </span>{" "}
                        <span className="text-muted">
                          {getText(article.summary, article.summaryRu)}
                        </span>
                      </p>
                    </Link>
                  );
                }

                if (entry.kind === "photo") {
                  const photo = entry.item;
                  return (
                    <button
                      key={`photo-${photo.id}`}
                      type="button"
                      onClick={() => setLightboxPhoto(photo)}
                      className="group flex flex-col text-left cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-surface">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.imageUrl}
                          alt={getText(photo.title, photo.titleRu)}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm leading-snug">
                        <span className="text-foreground">
                          {getText(photo.title, photo.titleRu)}
                        </span>{" "}
                        <span className="text-muted">
                          {getText(photo.caption, photo.captionRu)}
                        </span>
                      </p>
                    </button>
                  );
                }

                return (
                  <VideoPreviewCard
                    key={`video-${entry.item.id}`}
                    video={entry.item}
                    variant="minimal"
                    onSelect={setActiveVideo}
                  />
                );
              })
            ) : isFeedLoading ? (
              Array.from({ length: MAX_FEED_ITEMS }).map((_, idx) => (
                <div key={`feed-skeleton-${idx}`} className="flex flex-col">
                  <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-surface" />
                  <div className="mt-3 h-4 w-4/5 animate-pulse bg-surface" />
                  <div className="mt-1.5 h-3 w-3/5 animate-pulse bg-surface" />
                </div>
              ))
            ) : null}
          </div>
        </div>
      </section>

      <div ref={bioRef}>
        {introVideoSrc && <JournalistIntroBanner src={introVideoSrc} />}
      </div>

      {leadArticle && (
        <section id="articles" className="border-b border-border bg-background py-12 sm:py-16">
          <div className="mx-auto w-11/12 md:w-9/12">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <article className="lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 font-mono text-[11px] text-accent">
                  <span>
                    {getCategoryLabel(categories, leadArticle.sport, locale)} •{" "}
                    {getCategoryLabel(categories, leadArticle.category, locale)}
                  </span>
                  <span className="text-muted">
                    {leadArticle.readMinutes} {t("minRead")}
                  </span>
                </div>

                {leadArticle.coverImage && (
                  <Link
                    href={`/articles/${leadArticle.slug}`}
                    className="mt-5 block overflow-hidden rounded-2xl border border-border bg-surface"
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
                          {getCategoryLabel(categories, item.sport, locale)} •{" "}
                          {getCategoryLabel(categories, item.category, locale)}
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
        <section id="bio" className="bg-background py-12 sm:py-16">
          <div className="mx-auto w-11/12 md:w-9/12">
            <div className="grid grid-cols-1 gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12">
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

      {lightboxPhoto && (
        <PhotoLightboxModal
          photo={lightboxPhoto}
          onClose={() => setLightboxPhoto(null)}
        />
      )}
      {activeVideo && (
        <VideoPlayerModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}
