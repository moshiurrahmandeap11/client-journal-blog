"use client";

import { useLocale } from "next-intl";
import { useSiteSettings } from "@/context/SiteSettingsContext";

export interface BrandMarkProps {
  showTagline?: boolean;
  darkSurface?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandMark({
  showTagline = false,
  darkSurface = false,
  size = "md",
  className = "",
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

  const sizeClasses =
    size === "sm"
      ? "text-[15px] leading-[0.86]"
      : size === "lg"
        ? "text-[22px] sm:text-[26px] leading-[0.84]"
        : "text-[17px] sm:text-[19px] leading-[0.84]";

  const parts = brandText.trim().split(/\s+/);
  const topLine = parts[0] || "STNN";
  const bottomLine = parts.slice(1).join(" ") || "SPORTS";

  return (
    <span className={`inline-flex shrink-0 items-center gap-3 ${className}`}>
      {isImageMode ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={settings.logoImageUrl!}
          alt={brandText}
          className="h-8 w-auto max-w-[160px] object-contain"
        />
      ) : (
        <span
          aria-label={brandText}
          className={`inline-flex flex-col select-none font-sans font-black uppercase italic tracking-[-0.04em] ${sizeClasses}`}
        >
          <span className={darkSurface ? "text-[#F6F3EC]" : "text-foreground"}>
            {topLine}
          </span>
          <span
            className={
              darkSurface
                ? "text-[#C8FF00]"
                : "text-[#6D9400] dark:text-[#C8FF00]"
            }
          >
            {bottomLine}
          </span>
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
