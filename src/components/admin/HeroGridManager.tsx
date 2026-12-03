"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { MediaPreviewModal, PreviewMediaItem } from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { FileDropZone } from "./FileDropZone";

type HeroSlotKey = "left" | "topRight" | "bottomLeft" | "bottomRight";

interface HeroImageItem {
  id: string;
  slot: HeroSlotKey;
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
      const images = files.filter((f) => f.type.startsWith("image/"));
      if (images.length === 0) return;

      setError("");
      setUploadingSlot(slotKey);
      try {
        const formData = new FormData();
        images.forEach((file) => formData.append("images", file));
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
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
      } finally {
        setUploadingSlot(null);
      }
    },
    [tCommon]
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
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setDeletingId(null);
    }
  };

