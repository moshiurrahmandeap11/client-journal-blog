"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Play, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { queryKeys, useCategoriesQuery } from "@/lib/queries";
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
  const queryClient = useQueryClient();
  const locale = useLocale();
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const sportOptions = useMemo(
    () =>
      sportCategories.length > 0
        ? sportCategories.map((c) => ({
            value: c.slug,
            label: locale === "ru" ? c.nameRu || c.name : c.name,
          }))
        : SPORT_OPTIONS,
    [sportCategories, locale]
  );
  const [videos, setVideos] = useState<VideoDispatchItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingVideoUrl, setExistingVideoUrl] = useState<string | null>(null);
  const [existingThumbUrl, setExistingThumbUrl] = useState<string | null>(null);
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
  const [successMessage, setSuccessMessage] = useState("");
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
      if (!editingId) setDuration("");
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

  const resetForm = () => {
    setEditingId(null);
    setExistingVideoUrl(null);
    setExistingThumbUrl(null);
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
  };

  const startEdit = (video: VideoDispatchItem) => {
    setEditingId(video.id);
    setTitle(video.title);
    setTitleRu(video.titleRu ?? "");
    setSummary(video.summary);
    setSummaryRu(video.summaryRu ?? "");
    setSport(video.sport);
    setSourceType(video.sourceType);
    setDuration(video.duration ?? "");
    setVenue(video.venue);
    if (video.sourceType === "YOUTUBE") {
      const ytUrl = video.youtubeId
        ? `https://www.youtube.com/watch?v=${video.youtubeId}`
        : video.videoUrl;
      setYoutubeUrl(ytUrl);
      setResolvedYtId(video.youtubeId ?? extractYouTubeId(ytUrl) ?? "");
    } else {
      setYoutubeUrl("");
      setResolvedYtId("");
    }
    setExistingVideoUrl(video.videoUrl);
    setExistingThumbUrl(video.thumbnailUrl ?? null);
    setVideoFile(null);
    setThumbFile(null);
    lastAutoTitleRef.current = { en: "", ru: "" };
    setError("");
    setSuccessMessage("");
  };

  const canSubmit = editingId
    ? sourceType === "YOUTUBE"
      ? Boolean(parsedYtId)
      : true
    : sourceType === "YOUTUBE"
      ? Boolean(parsedYtId)
      : Boolean(videoFile);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setSuccessMessage("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (editingId) {
        formData.append("titleRu", titleRu.trim());
      } else if (titleRu.trim()) {
        formData.append("titleRu", titleRu.trim());
      }
      formData.append("summary", summary);
      if (editingId) {
        formData.append("summaryRu", summaryRu.trim());
      } else if (summaryRu.trim()) {
        formData.append("summaryRu", summaryRu.trim());
      }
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

      if (editingId) {
        const res = await apiUpload<{ video: VideoDispatchItem }>(
          `/videos/${editingId}`,
          formData,
          "PATCH"
        );
        if (res.data?.video) {
          setVideos((prev) =>
            prev.map((item) => (item.id === editingId ? res.data!.video : item))
          );
          void queryClient.invalidateQueries({ queryKey: queryKeys.videos });
          resetForm();
          setSuccessMessage(tAdmin("videoUpdated"));
        }
      } else {
        const res = await apiUpload<{ video: VideoDispatchItem }>(
          "/videos",
          formData,
          "POST"
        );
        if (res.data?.video) {
          setVideos((prev) => [res.data!.video, ...prev]);
          void queryClient.invalidateQueries({ queryKey: queryKeys.videos });
          resetForm();
        }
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
      if (editingId === id) {
        resetForm();
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.videos });
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    }
  };

  const activeThumbPreviewUrl =
    localThumbPreviewUrl ??
    (editingId ? existingThumbUrl : null) ??
    (sourceType === "YOUTUBE" && parsedYtId
      ? `https://i.ytimg.com/vi/${parsedYtId}/hqdefault.jpg`
      : null);

  const effectiveUploadPreviewUrl =
    localVideoPreviewUrl ??
    (editingId && sourceType === "UPLOAD" ? existingVideoUrl : null);

  const pendingVideoPreview: VideoDispatchItem | null =
    sourceType === "YOUTUBE" && parsedYtId
      ? {
          id: editingId ?? "pending-yt-preview",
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
      : sourceType === "UPLOAD" && effectiveUploadPreviewUrl
        ? {
            id: editingId ?? "pending-upload-preview",
            title: title || videoFile?.name || "Video preview",
            titleRu: titleRu || null,
            summary,
            summaryRu: summaryRu || null,
            sourceType: "UPLOAD",
            videoUrl: effectiveUploadPreviewUrl,
            youtubeId: null,
            thumbnailUrl: activeThumbPreviewUrl,
            sport,
            duration: duration || "—",
            venue,
          }
        : null;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 border border-border bg-surface p-5 xl:col-span-5"
      >
        {editingId && (
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <span className="font-mono text-xs text-accent">
              {tAdmin("editingVideo")}
            </span>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
              <span>{tAdmin("cancel")}</span>
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedInput
            label={tAdmin("titleEn")}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            translateFrom={{
              sourceText: titleRu,
              sourceLang: "ru",
              targetLang: "en",
              onTranslated: setTitle,
            }}
          />
          <SharedInput
            label={tAdmin("titleRu")}
            value={titleRu}
            onChange={(e) => setTitleRu(e.target.value)}
            translateFrom={{
              sourceText: title,
              sourceLang: "en",
              targetLang: "ru",
              onTranslated: setTitleRu,
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SharedSelect
            label={tAdmin("videoSource")}
            value={sourceType}
            onChange={(next) => {
              setSourceType(next);
              setDuration("");
            }}
            options={VIDEO_SOURCE_OPTIONS}
          />
          <SharedSelect
            label={tAdmin("sport")}
            value={sport}
            onChange={setSport}
            options={sportOptions}
          />
          <SharedInput
            label={tAdmin("duration")}
            readOnly
            value={duration}
            placeholder={detectingDuration ? "..." : "—"}
            className="font-mono text-xs"
          />
          <SharedInput
            label={tAdmin("venue")}
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="text-xs"
          />
        </div>

        <SharedTextarea
          label={tAdmin("summaryEn")}
          required
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          translateFrom={{
            sourceText: summaryRu,
            sourceLang: "ru",
            targetLang: "en",
            onTranslated: setSummary,
          }}
        />

        <SharedTextarea
          label={tAdmin("summaryRu")}
          rows={2}
          value={summaryRu}
          onChange={(e) => setSummaryRu(e.target.value)}
          translateFrom={{
            sourceText: summary,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setSummaryRu,
          }}
        />

        {sourceType === "YOUTUBE" ? (
          <SharedInput
            label={tAdmin("youtubeUrl")}
            type="url"
            required
            value={youtubeUrl}
            onChange={(e) => {
              const nextVal = e.target.value;
              setYoutubeUrl(nextVal);
              if (!extractYouTubeId(nextVal)) {
                setDuration("");
                setResolvedYtId("");
              }
            }}
            placeholder={tAdmin("youtubePlaceholder")}
          />
        ) : (
          <FileDropZone
            label={tAdmin("dropVideo")}
            accept="video/mp4,video/webm,video/quicktime"
            selectedName={videoFile?.name}
            onFilesSelected={(files) => void handleVideoSelected(files)}
          />
        )}

        {pendingVideoPreview && (
          <div className="relative aspect-video w-full overflow-hidden border border-border bg-background">
            {pendingVideoPreview.sourceType === "UPLOAD" ? (
              <video
                src={pendingVideoPreview.videoUrl}
                poster={pendingVideoPreview.thumbnailUrl ?? undefined}
                muted
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : pendingVideoPreview.thumbnailUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={pendingVideoPreview.thumbnailUrl}
                alt={pendingVideoPreview.title}
                className="h-full w-full object-cover"
              />
            ) : null}

            <button
              type="button"
              onClick={() =>
                setPreviewItem({ kind: "video", video: pendingVideoPreview })
              }
              aria-label="Preview video"
              className="absolute inset-0 flex items-center justify-center bg-foreground/20 transition-colors hover:bg-foreground/30 cursor-pointer"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-sm">
                <Play className="ml-0.5 h-4 w-4" strokeWidth={1.6} />
              </span>
            </button>

            <span className="pointer-events-none absolute left-2 bottom-2 border border-border bg-background/95 px-2 py-0.5 font-mono text-[11px] text-foreground">
              {pendingVideoPreview.duration}
            </span>

            {sourceType === "UPLOAD" && videoFile && (
              <button
                type="button"
                aria-label={tAdmin("deleteImage")}
                onClick={() => {
                  setVideoFile(null);
                  setDuration("");
                }}
                className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}

        <FileDropZone
          label={tAdmin("dropThumb")}
          accept="image/jpeg,image/png,image/webp,image/gif"
          selectedName={thumbFile?.name}
          onFilesSelected={(files) => setThumbFile(files[0] ?? null)}
        />

        {activeThumbPreviewUrl && (
          <div className="relative aspect-[16/9] w-full max-w-[240px] overflow-hidden border border-border bg-background">
            <button
              type="button"
              onClick={() =>
                setPreviewItem({
                  kind: "image",
                  src: activeThumbPreviewUrl,
                  title: thumbFile?.name || title || "Thumbnail",
                })
              }
              aria-label="Preview thumbnail"
              className="h-full w-full cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeThumbPreviewUrl}
                alt={thumbFile?.name || "Thumbnail preview"}
                className="h-full w-full object-cover"
              />
            </button>
            {thumbFile && (
              <button
                type="button"
                aria-label={tAdmin("deleteImage")}
                onClick={() => setThumbFile(null)}
                className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}

        {error && (
          <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
            {error}
          </p>
        )}

        {successMessage && (
          <p className="border border-accent bg-background px-3 py-2 font-mono text-xs text-accent">
            {successMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={submitting || !canSubmit}
            className="h-10 flex-1 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? editingId
                ? tAdmin("saving")
                : tAdmin("uploading")
              : editingId
                ? tAdmin("updateVideo")
                : tAdmin("uploadVideo")}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-10 rounded-full border border-border bg-background px-5 font-mono text-xs text-foreground transition-colors hover:border-accent cursor-pointer"
            >
              {tAdmin("cancel")}
            </button>
          )}
        </div>
      </form>

      <div className="border border-border bg-surface p-5 xl:col-span-7">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg text-foreground">{tAdmin("navVideos")}</h2>
          <span className="font-mono text-xs text-muted">{videos.length}</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {videos.map((video) => (
            <div
              key={video.id}
              className={`border bg-background transition-colors ${
                editingId === video.id ? "border-accent" : "border-border"
              }`}
            >
              <div className="relative aspect-video overflow-hidden bg-surface">
                <button
                  type="button"
                  onClick={() => setPreviewItem({ kind: "video", video })}
                  aria-label={`Play ${video.title}`}
                  className="group relative block h-full w-full text-left cursor-pointer"
                >
                  {video.sourceType === "YOUTUBE" || video.thumbnailUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={
                        video.thumbnailUrl ||
                        (video.youtubeId
                          ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
                          : "")
                      }
                      alt={video.title}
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
                  <span className="absolute inset-0 flex items-center justify-center bg-foreground/15 transition-colors group-hover:bg-foreground/30">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <Play className="ml-0.5 h-4 w-4" strokeWidth={1.6} />
                    </span>
                  </span>
                </button>
                <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={tAdmin("edit")}
                    title={tAdmin("edit")}
                    onClick={() => startEdit(video)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-foreground transition-colors hover:text-accent cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    aria-label={tAdmin("deleteImage")}
                    title={tAdmin("deleteImage")}
                    onClick={() => void handleDelete(video.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <p className="font-mono text-[10px] text-accent">
                  {video.sport} • {video.duration}
                </p>
                <p className="mt-1 truncate font-serif text-sm text-foreground">
                  {video.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MediaPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
