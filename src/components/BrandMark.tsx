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

  return (
    <span className="flex shrink-0 items-center gap-3">
      {isImageMode ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={settings.logoImageUrl!}
          alt={brandText}
          className="h-8 w-auto max-w-[160px] object-contain"
        />
      ) : (
        <span
          className={`whitespace-nowrap font-masthead text-[24px] tracking-[0.02em] ${
            darkSurface ? "text-[#F6F3EC]" : "text-foreground"
          }`}
        >
          {brandText}
        </span>
      )}

      {showTagline && taglineText && (
        <span
          className={`hidden whitespace-nowrap border-l pl-3 font-mono text-xs tracking-[0.08em] xl:inline ${
            darkSurface
              ? "border-[#2C2A26] text-[#A6A196]"
              : "border-border text-foreground"
          }`}
        >
          {taglineText}
        </span>
      )}
    </span>
  );
}
