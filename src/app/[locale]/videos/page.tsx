"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  SportFilter,
  SportFilterBar,
} from "@/components/journal/MediaModals";
import { VideoPreviewCard } from "@/components/journal/VideoPreviewCard";
import { InfiniteScrollTrigger } from "@/components/shared";
import { useInfiniteVideosQuery } from "@/lib/queries";
import { VideoDispatchItem } from "@/types/journal";

const VideoPlayerModal = dynamic(
  () => import("@/components/journal/MediaModals").then((m) => m.VideoPlayerModal),
  { ssr: false }
);

function VideosPageInner({ initialSport }: { initialSport: SportFilter }) {
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  const [sportFilter, setSportFilter] = useState<SportFilter>(initialSport);
  const {
    data,
    isLoading: loading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteVideosQuery(sportFilter, 10);
  const filtered = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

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
            <>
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
            <InfiniteScrollTrigger
              hasMore={Boolean(hasNextPage)}
              isLoadingMore={isFetchingNextPage}
              onLoadMore={() => {
                if (hasNextPage && !isFetchingNextPage) fetchNextPage();
              }}
              loadingLabel={tCommon("loading")}
            />
            </>
          )}
        </div>
      </section>

      {activeVideo && (
        <VideoPlayerModal
          video={activeVideo}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}

function VideosPageWithSearch() {
  const searchParams = useSearchParams();
  const urlSport = searchParams.get("sport")?.trim() || "ALL";
  return <VideosPageInner key={urlSport} initialSport={urlSport} />;
}

export default function VideosPage() {
  return (
    <Suspense fallback={null}>
      <VideosPageWithSearch />
    </Suspense>
  );
}
