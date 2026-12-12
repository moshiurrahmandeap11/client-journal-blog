"use client";

import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
import { getCategoryLabel, useCategoriesQuery } from "@/lib/queries";
import { PhotoEssayItem, SportType, VideoDispatchItem } from "@/types/journal";
import { CommentSection } from "./CommentSection";
import { CustomVideoPlayer } from "./CustomVideoPlayer";

export type SportFilter = "ALL" | SportType;

export function SportFilterBar({
  value,
  onChange,
}: {
  value: SportFilter;
  onChange: (next: SportFilter) => void;
}) {
  const locale = useLocale();
  const t = useTranslations("journal");
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const isRu = locale === "ru";

  const items: Array<{ key: SportFilter; label: string }> = [
    { key: "ALL", label: t("sports.ALL") },
    ...(sportCategories.length > 0
      ? sportCategories.map((c) => ({
          key: c.slug,
          label: isRu ? c.nameRu || c.name : c.name,
        }))
      : (["FOOTBALL", "TENNIS", "BASKETBALL", "ATHLETICS"] as const).map(
          (sportKey) => ({
            key: sportKey,
            label: t(`sports.${sportKey}`),
          })
        )),
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
            value === item.key
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-background text-muted hover:text-foreground"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function PhotoLightboxModal({
  photo,
  onClose,
  disableComments = false,
}: {
  photo: PhotoEssayItem | null;
  onClose: () => void;
  disableComments?: boolean;
}) {
  const locale = useLocale();
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const isRu = locale === "ru";

  useEffect(() => {
    if (!photo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [photo, onClose]);

  if (!photo) return null;

  const title = isRu && photo.titleRu ? photo.titleRu : photo.title;
  const caption = isRu && photo.captionRu ? photo.captionRu : photo.caption;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background p-4 sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="font-mono text-xs text-accent">
            {getCategoryLabel(sportCategories, photo.sport, locale)}
            {photo.venue ? ` • ${photo.venue}` : ""}
            {photo.takenAt ? ` • ${photo.takenAt}` : ""}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.imageUrl}
            alt={title}
            className="max-h-[65vh] w-full object-contain"
          />
        </div>

        {title && <h3 className="mt-4 font-serif text-2xl text-foreground">{title}</h3>}
        {caption && <p className="mt-2 text-sm text-muted">{caption}</p>}
        {photo.credit && (
          <p className="mt-2 font-mono text-[11px] text-muted">{photo.credit}</p>
        )}

        {!disableComments && (
          <CommentSection targetType="PHOTO" targetId={photo.id} />
        )}
      </div>
    </div>
  );
}

export function VideoPlayerModal({
  video,
  onClose,
}: {
  video: VideoDispatchItem | null;
  onClose: () => void;
}) {
  const locale = useLocale();
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const isRu = locale === "ru";

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [video, onClose]);

  if (!video) return null;

  const title = isRu && video.titleRu ? video.titleRu : video.title;
  const summary = isRu && video.summaryRu ? video.summaryRu : video.summary;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background p-4 sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <span className="font-mono text-xs text-accent">
            {getCategoryLabel(sportCategories, video.sport, locale)} • {video.venue} • {video.duration}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-4">
          <CustomVideoPlayer video={video} autoPlay />
        </div>

        <h3 className="mt-4 font-serif text-2xl text-foreground">{title}</h3>
        <p className="mt-2 text-sm text-muted">{summary}</p>

        <CommentSection targetType="VIDEO" targetId={video.id} />
      </div>
    </div>
  );
}
