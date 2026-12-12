"use client";

import { Play } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { getCategoryLabel, useCategoriesQuery } from "@/lib/queries";
import { VideoDispatchItem } from "@/types/journal";

const HIGHLIGHT_ANCHORS = [0.12, 0.46, 0.78] as const;
const SNIPPET_SECONDS = 1.6;
const YT_FRAME_INDICES = [1, 2, 3] as const;

function formatSeconds(sec: number): string {
  const total = Math.max(0, Math.floor(sec));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VideoPreviewCard({
  video,
  cardBgClass = "bg-surface",
  variant = "card",
  onSelect,
}: {
  video: VideoDispatchItem;
  cardBgClass?: string;
  variant?: "card" | "minimal";
  onSelect: (video: VideoDispatchItem) => void;
}) {
  const locale = useLocale();
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const isRu = locale === "ru";
  const isYouTube =
    video.sourceType === "YOUTUBE" && Boolean(video.youtubeId);

  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [segmentProgress, setSegmentProgress] = useState(0);
  const [currentStamp, setCurrentStamp] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ytIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const segmentIndexRef = useRef(0);
  const segmentStartRef = useRef(0);

  const title = isRu && video.titleRu ? video.titleRu : video.title;
  const summary = isRu && video.summaryRu ? video.summaryRu : video.summary;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (ytIntervalRef.current) clearInterval(ytIntervalRef.current);
    };
  }, []);

  const jumpToSegment = (el: HTMLVideoElement, idx: number) => {
    if (!Number.isFinite(el.duration) || el.duration <= 0) return;
    const targetTime = Math.min(
      Math.max(0, el.duration * HIGHLIGHT_ANCHORS[idx]),
      Math.max(0, el.duration - 0.5)
    );
    segmentIndexRef.current = idx;
    segmentStartRef.current = targetTime;
    setSegmentIndex(idx);
    setSegmentProgress(0);
    el.currentTime = targetTime;
  };

  const startPreview = (el: HTMLVideoElement) => {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      jumpToSegment(el, 0);
    }
    void el.play().catch(() => undefined);
  };

  const handleMouseEnter = () => {
    hoverTimerRef.current = setTimeout(() => {
      setIsHovered(true);

      if (isYouTube) {
        setIsPlaying(true);
        setSegmentIndex(0);
        setSegmentProgress(100);
        ytIntervalRef.current = setInterval(() => {
          setSegmentIndex((prev) => (prev + 1) % YT_FRAME_INDICES.length);
        }, 1200);
        return;
      }

      const el = videoRef.current;
      if (el && el.readyState >= 1) {
        startPreview(el);
      }
    }, 150);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (ytIntervalRef.current) {
      clearInterval(ytIntervalRef.current);
      ytIntervalRef.current = null;
    }
    setIsHovered(false);
    setIsPlaying(false);
    setSegmentIndex(0);
    setSegmentProgress(0);
    setCurrentStamp(null);
    segmentIndexRef.current = 0;

    const el = videoRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
  };

  const handleLoadedMetadata = () => {
    const el = videoRef.current;
    if (el && isHovered && !isYouTube) {
      startPreview(el);
    }
  };

  const handleTimeUpdate = () => {
    const el = videoRef.current;
    if (
      !el ||
      !isHovered ||
      isYouTube ||
      !Number.isFinite(el.duration) ||
      el.duration <= 0
    ) {
      return;
    }

    const snippetLen = Math.min(SNIPPET_SECONDS, Math.max(0.8, el.duration / 4));
    const elapsed = el.currentTime - segmentStartRef.current;
    setCurrentStamp(formatSeconds(el.currentTime));

    if (elapsed >= snippetLen || el.currentTime >= el.duration - 0.15) {
      const nextIdx = (segmentIndexRef.current + 1) % HIGHLIGHT_ANCHORS.length;
      jumpToSegment(el, nextIdx);
      return;
    }

    setSegmentProgress(Math.min(100, Math.max(0, (elapsed / snippetLen) * 100)));
  };

  const ytPreviewFrameUrl =
    isYouTube && isHovered && video.youtubeId
      ? `https://i.ytimg.com/vi/${video.youtubeId}/hq${YT_FRAME_INDICES[segmentIndex]}.jpg`
      : null;

  const basePosterUrl =
    video.thumbnailUrl ||
    (isYouTube && video.youtubeId
      ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
      : null);

  const isMinimal = variant === "minimal";

  return (
    <button
      type="button"
      onClick={() => onSelect(video)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={
        isMinimal
          ? "group flex flex-col text-left cursor-pointer"
          : `group flex flex-col overflow-hidden rounded-2xl border border-border ${cardBgClass} text-left cursor-pointer`
      }
    >
      <div
        className={
          isMinimal
            ? "relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-background"
            : "relative aspect-video w-full overflow-hidden border-b border-border bg-background"
        }
      >
        {ytPreviewFrameUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={ytPreviewFrameUrl}
            alt={title}
            className="h-full w-full object-cover transition-opacity duration-200"
          />
        ) : basePosterUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={basePosterUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <video
            src={video.videoUrl}
            preload="metadata"
            muted
            className="h-full w-full object-cover"
          />
        )}

        {!isYouTube && (
          <video
            ref={videoRef}
            src={video.videoUrl}
            muted
            playsInline
            preload={isHovered ? "auto" : "none"}
            onLoadedMetadata={handleLoadedMetadata}
            onPlaying={() => setIsPlaying(true)}
            onTimeUpdate={handleTimeUpdate}
            className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              isHovered && isPlaying ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        <span
          className={`absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground transition-opacity duration-200 ${
            isHovered && isPlaying ? "opacity-0" : "opacity-100"
          }`}
        >
          <Play className="h-4 w-4" strokeWidth={1.5} />
        </span>

        <span className="absolute left-3 bottom-3 rounded-lg border border-border bg-background/95 px-2 py-0.5 font-mono text-[11px] text-foreground">
          {!isYouTube && isHovered && isPlaying && currentStamp
            ? currentStamp
            : video.duration}
        </span>

        <div
          className={`absolute right-0 bottom-0 left-0 grid grid-cols-3 gap-0.5 bg-background/40 px-0.5 py-0.5 transition-opacity duration-200 ${
            isHovered && isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          {HIGHLIGHT_ANCHORS.map((_, idx) => {
            const widthPct =
              idx < segmentIndex ? 100 : idx === segmentIndex ? segmentProgress : 0;
            return (
              <div key={idx} className="h-[3px] overflow-hidden bg-border/80">
                <div
                  className="h-full bg-accent transition-[width] duration-100 ease-linear"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {isMinimal ? (
        <p className="mt-3 line-clamp-2 text-sm leading-snug">
          <span className="text-foreground">{title}</span>{" "}
          <span className="text-muted">{summary}</span>
        </p>
      ) : (
        <div className="p-5">
          <span className="font-mono text-[10px] text-accent">
            {getCategoryLabel(sportCategories, video.sport, locale)} • {video.venue}
          </span>
          <h2 className="mt-1.5 font-serif text-xl text-foreground">{title}</h2>
          <p className="mt-2 text-sm text-muted">{summary}</p>
        </div>
      )}
    </button>
  );
}
