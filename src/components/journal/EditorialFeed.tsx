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

