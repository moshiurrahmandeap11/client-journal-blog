"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Play, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { MediaPreviewModal, PreviewMediaItem } from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { queryKeys } from "@/lib/queries";
import { FileDropZone } from "./FileDropZone";

type HeroSlotKey = "left" | "topRight" | "bottomLeft" | "bottomRight";
type HeroMediaType = "IMAGE" | "VIDEO";

interface HeroImageItem {
  id: string;
  slot: HeroSlotKey;
  mediaType?: HeroMediaType;
  imageUrl: string;
  alt: string;
  order: number;
}

type HeroSlotsState = Record<HeroSlotKey, HeroImageItem[]>;

const EMPTY_SLOTS: HeroSlotsState = {
  left: [],
  topRight: [],
  bottomLeft: [],
  bottomRight: [],
};

export function HeroGridManager() {
  const queryClient = useQueryClient();
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [slots, setSlots] = useState<HeroSlotsState>(EMPTY_SLOTS);
  const [uploadingSlot, setUploadingSlot] = useState<HeroSlotKey | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [previewItem, setPreviewItem] = useState<PreviewMediaItem | null>(null);

  useEffect(() => {
    apiFetch<{ slots: HeroSlotsState }>("/hero", { method: "GET" })
      .then((res) => {
        if (res.data?.slots) setSlots(res.data.slots);
      })
      .catch(() => undefined);
  }, []);

  const handleUpload = useCallback(
    async (slotKey: HeroSlotKey, files: File[]) => {
      const mediaFiles = files.filter(
        (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
      );
      if (mediaFiles.length === 0) return;

      setError("");
      setUploadingSlot(slotKey);
      try {
        const formData = new FormData();
        mediaFiles.forEach((file) => formData.append("media", file));
        const res = await apiUpload<{ images: HeroImageItem[] }>(
          `/hero/${slotKey}`,
          formData,
          "POST"
        );
        if (res.data?.images) {
          setSlots((prev) => ({
            ...prev,
            [slotKey]: [...prev[slotKey], ...res.data!.images],
          }));
          void queryClient.invalidateQueries({ queryKey: queryKeys.hero });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
      } finally {
        setUploadingSlot(null);
      }
    },
    [queryClient, tCommon]
  );

  const handleDelete = async (slotKey: HeroSlotKey, id: string) => {
    setError("");
    setDeletingId(id);
    try {
      await apiFetch(`/hero/${id}`, { method: "DELETE" });
      setSlots((prev) => ({
        ...prev,
        [slotKey]: prev[slotKey].filter((item) => item.id !== id),
      }));
      void queryClient.invalidateQueries({ queryKey: queryKeys.hero });
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setDeletingId(null);
    }
  };

  const slotConfigs: Array<{ key: HeroSlotKey; title: string }> = [
    { key: "left", title: tAdmin("slotLeft") },
    { key: "topRight", title: tAdmin("slotTopRight") },
    { key: "bottomLeft", title: tAdmin("slotBottomLeft") },
    { key: "bottomRight", title: tAdmin("slotBottomRight") },
  ];

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <p className="border border-press bg-surface px-4 py-2 font-mono text-xs text-press">
          {error}
        </p>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {slotConfigs.map(({ key, title }) => {
          const items = slots[key];
          return (
            <div key={key} className="flex flex-col border border-border bg-surface p-5">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-lg text-foreground">{title}</h2>
                <span className="font-mono text-xs text-muted">{items.length}</span>
              </div>

              <div className="mt-4">
                <FileDropZone
                  label={uploadingSlot === key ? tAdmin("uploading") : tAdmin("dropHeroMedia")}
                  accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                  multiple
                  disabled={uploadingSlot === key}
                  onFilesSelected={(files) => void handleUpload(key, files)}
                />
              </div>

              {items.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {items.map((item) => {
                    const isVideo = item.mediaType === "VIDEO";
                    return (
                      <div
                        key={item.id}
                        className="relative aspect-video overflow-hidden border border-border bg-background"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            isVideo
                              ? setPreviewItem({
                                  kind: "video",
                                  video: {
                                    id: item.id,
                                    title: item.alt || title,
                                    titleRu: null,
                                    summary: "",
                                    summaryRu: null,
                                    sourceType: "UPLOAD",
                                    videoUrl: item.imageUrl,
                                    youtubeId: null,
                                    thumbnailUrl: null,
                                    sport: "FOOTBALL",
                                    duration: "",
                                    venue: title,
                                  },
                                })
                              : setPreviewItem({
                                  kind: "image",
                                  src: item.imageUrl,
                                  title: item.alt || title,
                                  subtitle: title,
                                })
                          }
                          aria-label={`Preview ${title}`}
                          className="group relative h-full w-full cursor-pointer"
                        >
                          {isVideo ? (
                            <>
                              <video
                                src={item.imageUrl}
                                muted
                                preload="metadata"
                                className="h-full w-full object-cover"
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-foreground/20 transition-colors group-hover:bg-foreground/35">
                                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground">
                                  <Play className="ml-0.5 h-3 w-3" strokeWidth={1.8} />
                                </span>
                              </span>
                            </>
                          ) : (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={item.imageUrl}
                              alt={item.alt || title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          aria-label={tAdmin("deleteImage")}
                          onClick={() => void handleDelete(key, item.id)}
                          className="absolute top-1 right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press transition-opacity hover:opacity-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <MediaPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
