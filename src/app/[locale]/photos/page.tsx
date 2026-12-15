"use client";

import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  SportFilter,
  SportFilterBar,
} from "@/components/journal/MediaModals";
import { InfiniteScrollTrigger } from "@/components/shared";
import { getCategoryLabel, useCategoriesQuery, useInfinitePhotosQuery } from "@/lib/queries";
import { PhotoEssayItem } from "@/types/journal";

const PhotoLightboxModal = dynamic(
  () => import("@/components/journal/MediaModals").then((m) => m.PhotoLightboxModal),
  { ssr: false }
);

function PhotosPageInner({ initialSport }: { initialSport: SportFilter }) {
  const locale = useLocale();
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const [sportFilter, setSportFilter] = useState<SportFilter>(initialSport);
  const {
    data,
    isLoading: loading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfinitePhotosQuery(sportFilter, 10);
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const filtered = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEssayItem | null>(null);

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);

  return (
    <>
      <section className="py-10 sm:py-16">
        <div className="mx-auto w-11/12 md:w-9/12">
          <div className="border-b border-border pb-6">
            <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
              {tNav("photos")}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {t("photosSubtitle")}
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
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <div className="w-full overflow-hidden border-b border-border bg-background">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageUrl}
                      alt={getText(photo.title, photo.titleRu)}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex w-full flex-col p-4">
                    <span className="font-mono text-[10px] text-accent">
                      {getCategoryLabel(sportCategories, photo.sport, locale)} • {photo.venue}
                    </span>
                    <h2 className="mt-1.5 font-serif text-xl text-foreground">
                      {getText(photo.title, photo.titleRu)}
                    </h2>
                    <p className="mt-2 text-sm text-muted">
                      {getText(photo.caption, photo.captionRu)}
                    </p>
                    <span className="mt-3 font-mono text-[10px] text-muted">
                      {photo.takenAt} • {photo.credit}
                    </span>
                  </div>
                </button>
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

      {lightboxPhoto && (
        <PhotoLightboxModal
          photo={lightboxPhoto}
          onClose={() => setLightboxPhoto(null)}
        />
      )}
    </>
  );
}

function PhotosPageWithSearch() {
  const searchParams = useSearchParams();
  const urlSport = searchParams.get("sport")?.trim() || "ALL";
  return <PhotosPageInner key={urlSport} initialSport={urlSport} />;
}

export default function PhotosPage() {
  return (
    <Suspense fallback={null}>
      <PhotosPageWithSearch />
    </Suspense>
  );
}
