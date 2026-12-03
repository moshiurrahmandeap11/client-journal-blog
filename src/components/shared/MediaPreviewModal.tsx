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

