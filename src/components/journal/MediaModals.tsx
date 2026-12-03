"use client";

import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";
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
  const t = useTranslations("journal");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {(["ALL", "FOOTBALL", "TENNIS", "BASKETBALL", "ATHLETICS"] as const).map(
        (sportKey) => (
          <button
            key={sportKey}
            type="button"
            onClick={() => onChange(sportKey)}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
              value === sportKey
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-muted hover:text-foreground"
            }`}
          >
            {t(`sports.${sportKey}`)}
          </button>
        )
      )}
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
  const t = useTranslations("journal");
  const isRu = locale === "ru";

