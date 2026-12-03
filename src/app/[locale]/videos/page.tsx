"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  SportFilter,
  SportFilterBar,
  VideoPlayerModal,
} from "@/components/journal/MediaModals";
import { VideoPreviewCard } from "@/components/journal/VideoPreviewCard";
import { apiFetch } from "@/lib/api";
import { VideoDispatchItem } from "@/types/journal";

export default function VideosPage() {
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  const [videos, setVideos] = useState<VideoDispatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState<SportFilter>("ALL");
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

  useEffect(() => {
    apiFetch<{ videos: VideoDispatchItem[] }>("/videos", { method: "GET" }, false)
      .then((res) => setVideos(res.data?.videos ?? []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    sportFilter === "ALL" ? videos : videos.filter((v) => v.sport === sportFilter);

  return (
    <>
      <section className="py-10 sm:py-16">
        <div className="mx-auto w-11/12 md:w-9/12">
          <div className="border-b border-border pb-6">
            <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
              {tNav("videos")}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {t("videosSubtitle")}
            </p>
          </div>

          <div className="mt-6">
            <SportFilterBar value={sportFilter} onChange={setSportFilter} />
          </div>

          {loading ? (
            <p className="mt-10 font-mono text-xs text-muted">{tCommon("loading")}</p>
          ) : filtered.length === 0 ? (
            <p className="mt-10 font-mono text-xs text-muted">{t("emptyItems")}</p>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((video) => (
                <VideoPreviewCard
                  key={video.id}
                  video={video}
                  cardBgClass="bg-surface"
                  onSelect={setActiveVideo}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
