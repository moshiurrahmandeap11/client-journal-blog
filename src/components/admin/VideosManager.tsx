"use client";

import { Play, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import {
  SPORT_OPTIONS,
  SportType,
  VIDEO_SOURCE_OPTIONS,
  VideoDispatchItem,
  VideoSourceType,
} from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function readVideoDuration(file: File): Promise<string> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const videoEl = document.createElement("video");
    videoEl.preload = "metadata";
    videoEl.onloadedmetadata = () => {
      const formatted = formatDurationSeconds(videoEl.duration);
      URL.revokeObjectURL(url);
      resolve(formatted);
    };
    videoEl.onerror = () => {
      URL.revokeObjectURL(url);
      resolve("");
    };
    videoEl.src = url;
  });
}

export function VideosManager() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [videos, setVideos] = useState<VideoDispatchItem[]>([]);
  const [title, setTitle] = useState("");
  const [titleRu, setTitleRu] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryRu, setSummaryRu] = useState("");
  const [sport, setSport] = useState<SportType>("FOOTBALL");
  const [sourceType, setSourceType] = useState<VideoSourceType>("UPLOAD");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [resolvedYtId, setResolvedYtId] = useState("");
  const [duration, setDuration] = useState("");
  const [venue, setVenue] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewItem, setPreviewItem] = useState<PreviewMediaItem | null>(null);
  const lastAutoTitleRef = useRef<{ en: string; ru: string }>({ en: "", ru: "" });

  const localVideoPreviewUrl = useMemo(
    () => (videoFile ? URL.createObjectURL(videoFile) : null),
    [videoFile]
  );

  const localThumbPreviewUrl = useMemo(
    () => (thumbFile ? URL.createObjectURL(thumbFile) : null),
    [thumbFile]
  );

  useEffect(() => {
    return () => {
      if (localVideoPreviewUrl) URL.revokeObjectURL(localVideoPreviewUrl);
    };
  }, [localVideoPreviewUrl]);

  useEffect(() => {
    return () => {
      if (localThumbPreviewUrl) URL.revokeObjectURL(localThumbPreviewUrl);
    };
  }, [localThumbPreviewUrl]);

  useEffect(() => {
    apiFetch<{ videos: VideoDispatchItem[] }>("/videos", { method: "GET" })
      .then((res) => setVideos(res.data?.videos ?? []))
      .catch(() => undefined);
  }, []);

  const handleVideoSelected = async (files: File[]) => {
    const file = files[0] ?? null;
    setVideoFile(file);
    if (!file) {
      setDuration("");
      return;
    }
    const detected = await readVideoDuration(file);
    if (detected) {
      setDuration(detected);
    }
  };

  const parsedYtId = extractYouTubeId(youtubeUrl);
  const detectingDuration =
    sourceType === "YOUTUBE" &&
    Boolean(parsedYtId) &&
    resolvedYtId !== parsedYtId;

  useEffect(() => {
    if (sourceType !== "YOUTUBE" || !parsedYtId) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      apiFetch<{
        youtubeId: string;
        duration: string;
        title: string;
        titleRu: string;
      }>(
        `/videos/youtube-meta?url=${encodeURIComponent(parsedYtId)}`,
        { method: "GET" }
      )
        .then((res) => {
          if (cancelled) return;
          const meta = res.data;
          if (!meta) return;
          if (meta.duration) {
            setDuration(meta.duration);
          }
          if (meta.title) {
            setTitle((prev) => {
              if (!prev.trim() || prev === lastAutoTitleRef.current.en) {
                lastAutoTitleRef.current.en = meta.title;
                return meta.title;
              }
              return prev;
            });
          }
          if (meta.titleRu) {
            setTitleRu((prev) => {
              if (!prev.trim() || prev === lastAutoTitleRef.current.ru) {
                lastAutoTitleRef.current.ru = meta.titleRu;
                return meta.titleRu;
              }
              return prev;
            });
          }
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) {
            setResolvedYtId(parsedYtId);
          }
        });
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [sourceType, parsedYtId]);

  const canSubmit =
    sourceType === "YOUTUBE" ? Boolean(parsedYtId) : Boolean(videoFile);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (titleRu.trim()) formData.append("titleRu", titleRu.trim());
      formData.append("summary", summary);
      if (summaryRu.trim()) formData.append("summaryRu", summaryRu.trim());
      formData.append("sport", sport);
      formData.append("sourceType", sourceType);
      if (sourceType === "YOUTUBE") {
        formData.append("youtubeUrl", youtubeUrl.trim());
      } else if (videoFile) {
        formData.append("video", videoFile);
      }
      if (duration.trim()) formData.append("duration", duration.trim());
      formData.append("venue", venue);
      if (thumbFile) formData.append("thumbnail", thumbFile);

      const res = await apiUpload<{ video: VideoDispatchItem }>("/videos", formData, "POST");
      if (res.data?.video) {
        setVideos((prev) => [res.data!.video, ...prev]);
        setTitle("");
        setTitleRu("");
        setSummary("");
        setSummaryRu("");
        setDuration("");
        setVenue("");
        setYoutubeUrl("");
        setResolvedYtId("");
        lastAutoTitleRef.current = { en: "", ru: "" };
        setVideoFile(null);
        setThumbFile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/videos/${id}`, { method: "DELETE" });
      setVideos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    }
  };

  const activeThumbPreviewUrl =
    localThumbPreviewUrl ??
    (sourceType === "YOUTUBE" && parsedYtId
      ? `https://i.ytimg.com/vi/${parsedYtId}/hqdefault.jpg`
      : null);

  const pendingVideoPreview: VideoDispatchItem | null =
    sourceType === "YOUTUBE" && parsedYtId
      ? {
          id: "pending-yt-preview",
          title: title || parsedYtId,
          titleRu: titleRu || null,
          summary,
          summaryRu: summaryRu || null,
          sourceType: "YOUTUBE",
          videoUrl: youtubeUrl.trim(),
          youtubeId: parsedYtId,
          thumbnailUrl: activeThumbPreviewUrl,
          sport,
          duration: duration || "—",
          venue,
        }
      : sourceType === "UPLOAD" && localVideoPreviewUrl
        ? {
            id: "pending-upload-preview",
            title: title || videoFile?.name || "Video preview",
            titleRu: titleRu || null,
            summary,
            summaryRu: summaryRu || null,
            sourceType: "UPLOAD",
            videoUrl: localVideoPreviewUrl,
            youtubeId: null,
            thumbnailUrl: localThumbPreviewUrl,
            sport,
            duration: duration || "—",
            venue,
          }
        : null;

