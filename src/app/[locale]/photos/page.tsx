"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  PhotoLightboxModal,
  SportFilter,
  SportFilterBar,
} from "@/components/journal/MediaModals";
import { apiFetch } from "@/lib/api";
import { PhotoEssayItem } from "@/types/journal";

export default function PhotosPage() {
  const locale = useLocale();
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const [photos, setPhotos] = useState<PhotoEssayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState<SportFilter>("ALL");
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoEssayItem | null>(null);

  useEffect(() => {
    apiFetch<{ photos: PhotoEssayItem[] }>("/photos", { method: "GET" }, false)
      .then((res) => setPhotos(res.data?.photos ?? []))
      .catch(() => setPhotos([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    sportFilter === "ALL" ? photos : photos.filter((p) => p.sport === sportFilter);

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);

  return (
    <>
      <section className="py-10 sm:py-16">
        <div className="mx-auto w-11/12 md:w-9/12">
          <div className="border-b border-border pb-6">
            <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
              {tNav("photos")}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {t("photosSubtitle")}
            </p>
          </div>

