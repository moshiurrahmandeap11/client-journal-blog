"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { CustomVideoPlayer } from "@/components/journal/CustomVideoPlayer";
import { VideoDispatchItem } from "@/types/journal";

export type PreviewMediaItem =
  | {
      kind: "image";
      src: string;
      title?: string;
      subtitle?: string;
    }
  | {
      kind: "video";
      video: VideoDispatchItem;
    };

export function MediaPreviewModal({
  item,
  onClose,
}: {
  item: PreviewMediaItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const title = item.kind === "video" ? item.video.title : item.title;
  const subtitle =
    item.kind === "video"
      ? `${item.video.sport}${item.video.venue ? ` • ${item.video.venue}` : ""}${item.video.duration ? ` • ${item.video.duration}` : ""}`
      : item.subtitle;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4 backdrop-blur-sm"
    >
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-border bg-background p-4 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0">
            {subtitle && (
              <p className="truncate font-mono text-xs text-accent">{subtitle}</p>
            )}
            {title && (
              <h3 className="truncate text-base text-foreground sm:text-lg">
                {title}
              </h3>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="mt-4">
          {item.kind === "image" ? (
            <div className="overflow-hidden border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={title || "Preview"}
                className="max-h-[72vh] w-full object-contain"
              />
            </div>
          ) : (
            <CustomVideoPlayer video={item.video} autoPlay />
          )}
        </div>
      </div>
    </div>
  );
}
