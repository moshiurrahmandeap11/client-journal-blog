"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { SharedInput } from "@/components/shared";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { Link, usePathname } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";

interface SocialItem {
  key: string;
  label: string;
  href: string;
  icon: React.ReactNode;
}

export function Footer() {
  const pathname = usePathname();
  const locale = useLocale();
  const tNav = useTranslations("nav");
  const tFooter = useTranslations("footer");
  const tCommon = useTranslations("common");
  const { settings } = useSiteSettings();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const descriptionText =
    locale === "ru"
      ? settings.footerDescriptionRu || settings.footerDescription
      : settings.footerDescription;
  const copyrightText =
    locale === "ru"
      ? settings.copyrightTextRu || settings.copyrightText
      : settings.copyrightText;
  const newsletterTitle =
    locale === "ru"
      ? settings.newsletterTitleRu || settings.newsletterTitle
      : settings.newsletterTitle;
  const newsletterSubtitle =
    locale === "ru"
      ? settings.newsletterSubtitleRu || settings.newsletterSubtitle
      : settings.newsletterSubtitle;

