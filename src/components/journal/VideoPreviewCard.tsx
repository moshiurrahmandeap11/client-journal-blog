"use client";

import { Play } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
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
  onSelect,
}: {
  video: VideoDispatchItem;
  cardBgClass?: string;
  onSelect: (video: VideoDispatchItem) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("journal");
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

