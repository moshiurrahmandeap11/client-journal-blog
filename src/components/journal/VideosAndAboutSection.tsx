"use client";

import { ArrowRight, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useBioQuery, usePhotosQuery, useVideosQuery } from "@/lib/queries";
import { VideoDispatchItem } from "@/types/journal";

const VideoPlayerModal = dynamic(
  () => import("./MediaModals").then((m) => m.VideoPlayerModal),
  { ssr: false }
);

function getVideoThumb(video: VideoDispatchItem): string {
  if (video.thumbnailUrl) return video.thumbnailUrl;
  if (video.sourceType === "YOUTUBE" && video.youtubeId) {
    return `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`;
  }
  return "";
}

export function VideosAndAboutSection() {
  const locale = useLocale();
  const t = useTranslations("videosAbout");
  const isRu = locale === "ru";

  const { data: videos = [] } = useVideosQuery();
  const { data: bio } = useBioQuery();
  const { data: photos = [] } = usePhotosQuery();
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

  const featuredVideo = videos[0] ?? null;
  const sideVideos = useMemo(() => videos.slice(1, 3), [videos]);

  const aboutImageUrl = bio?.portraitUrl || photos[1]?.imageUrl || photos[0]?.imageUrl || "";
  const aboutSummary = bio
    ? isRu && bio.bioRu
      ? bio.bioRu
      : bio.bio
    : t("aboutFallback");

  const getTitle = (v: VideoDispatchItem) => (isRu && v.titleRu ? v.titleRu : v.title);
  const getSummary = (v: VideoDispatchItem) => (isRu && v.summaryRu ? v.summaryRu : v.summary);

  return (
    <>
      <section className="bg-background py-12 sm:py-16">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-7">
            {/* Left (~75%): LATEST VIDEOS / */}
            <div className="lg:col-span-9">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground sm:text-2xl">
                  {t("latestVideosTitle")}{" "}
                  <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
                </h2>
                <Link
                  href="/videos"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:text-[#6D9400] dark:hover:text-[#C8FF00]"
                >
                  <span>{t("viewAll")}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Link>
              </div>

              {featuredVideo ? (
                <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
                  {/* Featured video thumbnail */}
                  <button
                    type="button"
                    onClick={() => setActiveVideo(featuredVideo)}
                    className={`group relative overflow-hidden rounded-xl border border-border bg-surface text-left cursor-pointer ${
                      sideVideos.length > 0 ? "md:col-span-5" : "md:col-span-6"
                    }`}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-black sm:min-h-[250px] lg:min-h-[270px]">
                      {getVideoThumb(featuredVideo) ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={getVideoThumb(featuredVideo)}
                          alt={getTitle(featuredVideo)}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <video
                          src={featuredVideo.videoUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/15" />

                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-black/40 text-white transition-transform duration-300 group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-white" />
                        </span>
                      </span>

                      <span className="absolute right-2.5 bottom-2.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {featuredVideo.duration}
                      </span>
                    </div>
                  </button>

                  {/* Featured video title + summary */}
                  <div
                    className={
                      sideVideos.length > 0 ? "md:col-span-3" : "md:col-span-6"
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setActiveVideo(featuredVideo)}
                      className="text-left cursor-pointer group"
                    >
                      <h3 className="font-sans text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-[#6D9400] dark:group-hover:text-[#C8FF00] sm:text-xl">
                        {getTitle(featuredVideo)}
                      </h3>
                    </button>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                      {getSummary(featuredVideo)}
                    </p>
                  </div>

                  {/* Right 2 compact side videos (when available) */}
                  {sideVideos.length > 0 && (
                    <div className="flex flex-col divide-y divide-border md:col-span-4">
                      {sideVideos.map((vid) => {
                        const thumb = getVideoThumb(vid);
                        return (
                          <button
                            key={vid.id}
                            type="button"
                            onClick={() => setActiveVideo(vid)}
                            className="group flex items-center gap-3.5 py-4 text-left first:pt-0 last:pb-0 cursor-pointer"
                          >
                            <div className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-lg border border-border bg-black">
                              {thumb ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={thumb}
                                  alt={getTitle(vid)}
                                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <video
                                  src={vid.videoUrl}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="h-full w-full object-cover"
                                />
                              )}
                              <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1 py-0.5 font-mono text-[10px] font-semibold text-white">
                                {vid.duration}
                              </span>
                            </div>

                            <h4 className="line-clamp-2 flex-1 font-sans text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-[#6D9400] dark:group-hover:text-[#C8FF00]">
                              {getTitle(vid)}
                            </h4>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-border bg-surface font-mono text-xs text-muted">
                  {t("emptyVideos")}
                </div>
              )}
            </div>

            {/* Right (~25%): ABOUT US / */}
            <div className="flex flex-col border-t border-border pt-7 lg:col-span-3 lg:border-t-0 lg:border-l lg:pl-7 lg:pt-0">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground sm:text-2xl">
                  {t("aboutUsTitle")}{" "}
                  <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
                </h2>
              </div>

              <Link
                href="/about"
                className="group overflow-hidden rounded-lg border border-border bg-surface"
              >
                {aboutImageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={aboutImageUrl}
                    alt={t("aboutUsTitle")}
                    className="aspect-[16/10] w-full object-cover object-[50%_20%] grayscale transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[16/9] w-full items-center justify-center font-mono text-xs text-muted">
                    STNN SPORTS
                  </div>
                )}
              </Link>

              <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-foreground/85">
                {aboutSummary}
              </p>

              <Link
                href="/about"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#6D9400] transition-opacity hover:opacity-80 dark:text-[#C8FF00]"
              >
                <span>{t("ourTeam")}</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
              </Link>
            </div>
          </div>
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
