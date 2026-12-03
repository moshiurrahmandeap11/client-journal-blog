"use client";

import { Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { SharedInput, SharedSelect, SharedTextarea } from "@/components/shared";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { apiFetch, apiUpload } from "@/lib/api";
import {
  LOGO_TYPE_OPTIONS,
  LogoType,
  NewsletterSubscriberItem,
  SiteSettingsItem,
} from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

export function SettingsManager() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { settings, setSettings } = useSiteSettings();

  const [logoType, setLogoType] = useState<LogoType>(settings.logoType);
  const [logoText, setLogoText] = useState(settings.logoText);
  const [logoTextRu, setLogoTextRu] = useState(settings.logoTextRu ?? "");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogoImage, setRemoveLogoImage] = useState(false);

  const [tagline, setTagline] = useState(settings.tagline);
  const [taglineRu, setTaglineRu] = useState(settings.taglineRu ?? "");
  const [footerWordmark, setFooterWordmark] = useState(settings.footerWordmark);
  const [footerDescription, setFooterDescription] = useState(
    settings.footerDescription ?? ""
  );
  const [footerDescriptionRu, setFooterDescriptionRu] = useState(
    settings.footerDescriptionRu ?? ""
  );
  const [copyrightText, setCopyrightText] = useState(settings.copyrightText);
  const [copyrightTextRu, setCopyrightTextRu] = useState(
    settings.copyrightTextRu ?? ""
  );

  const [newsletterTitle, setNewsletterTitle] = useState(
    settings.newsletterTitle
  );
  const [newsletterTitleRu, setNewsletterTitleRu] = useState(
    settings.newsletterTitleRu ?? ""
  );
  const [newsletterSubtitle, setNewsletterSubtitle] = useState(
    settings.newsletterSubtitle
  );
  const [newsletterSubtitleRu, setNewsletterSubtitleRu] = useState(
    settings.newsletterSubtitleRu ?? ""
  );

  const [githubUrl, setGithubUrl] = useState(settings.githubUrl ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(settings.linkedinUrl ?? "");
  const [twitterUrl, setTwitterUrl] = useState(settings.twitterUrl ?? "");
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl ?? "");
  const [instagramUrl, setInstagramUrl] = useState(settings.instagramUrl ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState(settings.youtubeUrl ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(settings.websiteUrl ?? "");

  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    apiFetch<{ settings: SiteSettingsItem }>("/settings", { method: "GET" })
      .then((res) => {
        const s = res.data?.settings;
        if (!s) return;
        setSettings(s);
        setLogoType(s.logoType);
        setLogoText(s.logoText);
        setLogoTextRu(s.logoTextRu ?? "");
        setTagline(s.tagline);
        setTaglineRu(s.taglineRu ?? "");
        setFooterWordmark(s.footerWordmark);
        setFooterDescription(s.footerDescription ?? "");
        setFooterDescriptionRu(s.footerDescriptionRu ?? "");
        setCopyrightText(s.copyrightText);
        setCopyrightTextRu(s.copyrightTextRu ?? "");
        setNewsletterTitle(s.newsletterTitle);
        setNewsletterTitleRu(s.newsletterTitleRu ?? "");
        setNewsletterSubtitle(s.newsletterSubtitle);
        setNewsletterSubtitleRu(s.newsletterSubtitleRu ?? "");
        setGithubUrl(s.githubUrl ?? "");
        setLinkedinUrl(s.linkedinUrl ?? "");
        setTwitterUrl(s.twitterUrl ?? "");
        setFacebookUrl(s.facebookUrl ?? "");
        setInstagramUrl(s.instagramUrl ?? "");
        setYoutubeUrl(s.youtubeUrl ?? "");
        setWebsiteUrl(s.websiteUrl ?? "");
      })
      .catch(() => undefined);

    apiFetch<{ subscribers: NewsletterSubscriberItem[] }>(
      "/newsletter/subscribers",
      { method: "GET" }
    )
      .then((res) => setSubscribers(res.data?.subscribers ?? []))
      .catch(() => undefined);
  }, [setSettings]);

