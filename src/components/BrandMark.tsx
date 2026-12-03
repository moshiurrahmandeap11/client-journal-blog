"use client";

import { useLocale } from "next-intl";
import { useSiteSettings } from "@/context/SiteSettingsContext";

interface BrandMarkProps {
  showTagline?: boolean;
  darkSurface?: boolean;
}

export function BrandMark({
  showTagline = false,
  darkSurface = false,
}: BrandMarkProps) {
  const locale = useLocale();
  const { settings } = useSiteSettings();

  const brandText =
    locale === "ru"
      ? settings.logoTextRu || settings.logoText
      : settings.logoText;
  const taglineText =
    locale === "ru"
      ? settings.taglineRu || settings.tagline
      : settings.tagline;

  const isImageMode =
    settings.logoType === "IMAGE" && Boolean(settings.logoImageUrl);

