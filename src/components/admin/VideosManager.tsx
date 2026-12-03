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

