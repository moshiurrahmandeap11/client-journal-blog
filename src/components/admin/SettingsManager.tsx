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
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [removeFavicon, setRemoveFavicon] = useState(false);
  const [faviconError, setFaviconError] = useState("");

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

  const localLogoPreview = useMemo(
    () => (logoFile ? URL.createObjectURL(logoFile) : null),
    [logoFile]
  );

  const localFaviconPreview = useMemo(
    () => (faviconFile ? URL.createObjectURL(faviconFile) : null),
    [faviconFile]
  );

  useEffect(() => {
    return () => {
      if (localLogoPreview) URL.revokeObjectURL(localLogoPreview);
    };
  }, [localLogoPreview]);

  useEffect(() => {
    return () => {
      if (localFaviconPreview) URL.revokeObjectURL(localFaviconPreview);
    };
  }, [localFaviconPreview]);

  const activeLogoPreview =
    localLogoPreview ?? (!removeLogoImage ? settings.logoImageUrl : null);

  const activeFaviconPreview =
    localFaviconPreview ?? (!removeFavicon ? settings.faviconUrl : null);

  const handleFaviconSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    const hasIcoExtension = file.name.toLowerCase().endsWith(".ico");
    let hasIcoHeader = false;
    try {
      const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
      hasIcoHeader =
        header.length >= 4 &&
        header[0] === 0x00 &&
        header[1] === 0x00 &&
        header[2] === 0x01 &&
        header[3] === 0x00;
    } catch {
      hasIcoHeader = false;
    }

    if (!hasIcoExtension || !hasIcoHeader) {
      setFaviconFile(null);
      setFaviconError(tAdmin("invalidIcoError"));
      return;
    }

    setFaviconError("");
    setFaviconFile(file);
    setRemoveFavicon(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("logoType", logoType);
      formData.append("logoText", logoText);
      formData.append("logoTextRu", logoTextRu.trim());
      formData.append("tagline", tagline);
      formData.append("taglineRu", taglineRu.trim());
      formData.append("footerWordmark", footerWordmark);
      formData.append("footerDescription", footerDescription.trim());
      formData.append("footerDescriptionRu", footerDescriptionRu.trim());
      formData.append("copyrightText", copyrightText);
      formData.append("copyrightTextRu", copyrightTextRu.trim());
      formData.append("newsletterTitle", newsletterTitle);
      formData.append("newsletterTitleRu", newsletterTitleRu.trim());
      formData.append("newsletterSubtitle", newsletterSubtitle);
      formData.append("newsletterSubtitleRu", newsletterSubtitleRu.trim());
      formData.append("githubUrl", githubUrl.trim());
      formData.append("linkedinUrl", linkedinUrl.trim());
      formData.append("twitterUrl", twitterUrl.trim());
      formData.append("facebookUrl", facebookUrl.trim());
      formData.append("instagramUrl", instagramUrl.trim());
      formData.append("youtubeUrl", youtubeUrl.trim());
      formData.append("websiteUrl", websiteUrl.trim());
      if (removeLogoImage) {
        formData.append("removeLogoImage", "true");
      }
      if (logoFile) {
        formData.append("logoImage", logoFile);
      }
      if (removeFavicon) {
        formData.append("removeFavicon", "true");
      }
      if (faviconFile) {
        formData.append("favicon", faviconFile);
      }

      const res = await apiUpload<{ settings: SiteSettingsItem }>(
        "/settings",
        formData,
        "PUT"
      );

      if (res.data?.settings) {
        setSettings(res.data.settings);
        setLogoFile(null);
        setRemoveLogoImage(false);
        setFaviconFile(null);
        setRemoveFavicon(false);
        setFaviconError("");
        setFeedback({ type: "ok", text: tAdmin("saved") });
      }
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubscriber = async (id: string) => {
    try {
      await apiFetch(`/newsletter/subscribers/${id}`, { method: "DELETE" });
      setSubscribers((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 border border-border bg-surface p-5 sm:p-6 xl:col-span-8"
      >
        <div className="flex flex-col gap-4 border-b border-border pb-6">
          <h2 className="font-serif text-lg text-foreground">
            {tAdmin("settingsBrandHeading")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SharedSelect
              label={tAdmin("logoType")}
              value={logoType}
              onChange={setLogoType}
              options={LOGO_TYPE_OPTIONS}
            />

            <SharedInput
              label={tAdmin("logoTextEn")}
              required
              value={logoText}
              onChange={(e) => setLogoText(e.target.value)}
              translateFrom={{
                sourceText: logoTextRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setLogoText,
              }}
            />

            <SharedInput
              label={tAdmin("logoTextRu")}
              value={logoTextRu}
              onChange={(e) => setLogoTextRu(e.target.value)}
              translateFrom={{
                sourceText: logoText,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setLogoTextRu,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SharedInput
              label={tAdmin("taglineEn")}
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              translateFrom={{
                sourceText: taglineRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setTagline,
              }}
            />
            <SharedInput
              label={tAdmin("taglineRu")}
              value={taglineRu}
              onChange={(e) => setTaglineRu(e.target.value)}
              translateFrom={{
                sourceText: tagline,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setTaglineRu,
              }}
            />
          </div>

          {logoType === "IMAGE" && (
            <div className="flex flex-col gap-3 border border-border bg-background p-4">
              <span className="font-mono text-xs text-muted">
                {tAdmin("logoImageLabel")}
              </span>
              <FileDropZone
                label={tAdmin("dropLogoImage")}
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                selectedName={logoFile?.name}
                onFilesSelected={(files) => {
                  const file = files[0] ?? null;
                  setLogoFile(file);
                  if (file) setRemoveLogoImage(false);
                }}
              />

              {activeLogoPreview && (
                <div className="flex items-center justify-between gap-4 border border-border bg-surface p-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeLogoPreview}
                      alt={logoText}
                      className="h-9 w-auto max-w-[180px] object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLogoFile(null);
                      setRemoveLogoImage(true);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-3 font-mono text-[11px] text-press cursor-pointer"
                  >
                    <X className="h-3 w-3" strokeWidth={1.5} />
                    <span>{tAdmin("removeLogoImage")}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col gap-2.5 border border-border bg-background p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted">
                {tAdmin("faviconLabel")}
              </span>
              <span className="font-mono text-xs text-press">
                {tAdmin("faviconNotice")}
              </span>
            </div>

            <FileDropZone
              label={tAdmin("dropFavicon")}
              accept=".ico,image/x-icon,image/vnd.microsoft.icon"
              selectedName={faviconFile?.name}
              onFilesSelected={(files) => void handleFaviconSelected(files)}
            />

            {faviconError && (
              <p className="border border-press bg-surface px-3 py-2 font-mono text-xs text-press">
                {faviconError}
              </p>
            )}

            {activeFaviconPreview && (
              <div className="flex items-center justify-between gap-4 border border-border bg-surface p-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeFaviconPreview}
                    alt={faviconFile?.name || "Favicon"}
                    className="h-6 w-6 object-contain"
                  />
                  <span className="truncate font-mono text-xs text-foreground">
                    {faviconFile?.name || "favicon.ico"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFaviconFile(null);
                    setRemoveFavicon(true);
                    setFaviconError("");
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-3 font-mono text-[11px] text-press cursor-pointer"
                >
                  <X className="h-3 w-3" strokeWidth={1.5} />
                  <span>{tAdmin("removeFavicon")}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-b border-border pb-6">
          <h2 className="font-serif text-lg text-foreground">
            {tAdmin("settingsFooterHeading")}
          </h2>

          <SharedInput
            label={tAdmin("footerWordmark")}
            required
            value={footerWordmark}
            onChange={(e) => setFooterWordmark(e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SharedTextarea
              label={tAdmin("footerDescEn")}
              rows={2}
              value={footerDescription}
              onChange={(e) => setFooterDescription(e.target.value)}
              translateFrom={{
                sourceText: footerDescriptionRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setFooterDescription,
              }}
            />
            <SharedTextarea
              label={tAdmin("footerDescRu")}
              rows={2}
              value={footerDescriptionRu}
              onChange={(e) => setFooterDescriptionRu(e.target.value)}
              translateFrom={{
                sourceText: footerDescription,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setFooterDescriptionRu,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SharedInput
              label={tAdmin("copyrightEn")}
              required
              value={copyrightText}
              onChange={(e) => setCopyrightText(e.target.value)}
              translateFrom={{
                sourceText: copyrightTextRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setCopyrightText,
              }}
            />
            <SharedInput
              label={tAdmin("copyrightRu")}
              value={copyrightTextRu}
              onChange={(e) => setCopyrightTextRu(e.target.value)}
              translateFrom={{
                sourceText: copyrightText,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setCopyrightTextRu,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SharedInput
              label={tAdmin("newsletterTitleEn")}
              required
              value={newsletterTitle}
              onChange={(e) => setNewsletterTitle(e.target.value)}
              translateFrom={{
                sourceText: newsletterTitleRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setNewsletterTitle,
              }}
            />
            <SharedInput
              label={tAdmin("newsletterTitleRu")}
              value={newsletterTitleRu}
              onChange={(e) => setNewsletterTitleRu(e.target.value)}
              translateFrom={{
                sourceText: newsletterTitle,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setNewsletterTitleRu,
              }}
            />
            <SharedInput
              label={tAdmin("newsletterSubEn")}
              required
              value={newsletterSubtitle}
              onChange={(e) => setNewsletterSubtitle(e.target.value)}
              translateFrom={{
                sourceText: newsletterSubtitleRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setNewsletterSubtitle,
              }}
            />
            <SharedInput
              label={tAdmin("newsletterSubRu")}
              value={newsletterSubtitleRu}
              onChange={(e) => setNewsletterSubtitleRu(e.target.value)}
              translateFrom={{
                sourceText: newsletterSubtitle,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setNewsletterSubtitleRu,
              }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-lg text-foreground">
            {tAdmin("settingsSocialHeading")}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SharedInput
              label="GitHub URL"
              type="url"
              placeholder="https://github.com/..."
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
            />
            <SharedInput
              label="LinkedIn URL"
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
            <SharedInput
              label="X / Twitter URL"
              type="url"
              placeholder="https://x.com/..."
              value={twitterUrl}
              onChange={(e) => setTwitterUrl(e.target.value)}
            />
            <SharedInput
              label="Facebook URL"
              type="url"
              placeholder="https://facebook.com/..."
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
            />
            <SharedInput
              label="Instagram URL"
              type="url"
              placeholder="https://instagram.com/..."
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
            />
            <SharedInput
              label="YouTube URL"
              type="url"
              placeholder="https://youtube.com/..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
            />
            <SharedInput
              label="Website / Feed URL"
              type="url"
              placeholder="https://..."
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
            />
          </div>
        </div>

        {feedback && (
          <p
            className={`border bg-background px-3 py-2 font-mono text-xs ${
              feedback.type === "err"
                ? "border-press text-press"
                : "border-accent text-accent"
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? tAdmin("saving") : tAdmin("saveSettings")}
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3 border border-border bg-surface p-5 xl:col-span-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg text-foreground">
            {tAdmin("subscribersHeading")}
          </h2>
          <span className="font-mono text-xs text-muted">
            {subscribers.length}
          </span>
        </div>

        {subscribers.length === 0 ? (
          <p className="py-4 font-mono text-xs text-muted">—</p>
        ) : (
          <div className="divide-y divide-border">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs text-foreground">
                    {sub.email}
                  </p>
                  <p className="font-mono text-[10px] text-muted">
                    {sub.locale} • {new Date(sub.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={tAdmin("deleteImage")}
                  onClick={() => void handleDeleteSubscriber(sub.id)}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-press transition-opacity hover:opacity-80 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
