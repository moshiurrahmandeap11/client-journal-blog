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
      ? "text-[18px] leading-[0.8]"
      : size === "lg"
        ? "text-[28px] sm:text-[32px] leading-[0.78]"
        : "text-[22px] sm:text-[24px] leading-[0.78]";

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
          style={{
            fontFamily: "var(--font-masthead)",
            fontWeight: 900,
            WebkitTextStroke: "0.4px currentColor",
          }}
          className={`inline-flex flex-col select-none font-masthead font-black uppercase italic tracking-[0.01em] ${sizeClasses}`}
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
