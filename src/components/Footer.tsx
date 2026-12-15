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

  const rawSocials: Array<SocialItem | null> = [
    settings.githubUrl
      ? {
          key: "github",
          label: "GitHub",
          href: settings.githubUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.51 2.87 8.33 6.84 9.68.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.55-1.13-4.55-5.04 0-1.11.39-2.02 1.03-2.73-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.04a9.35 9.35 0 0 1 5 0c1.91-1.31 2.75-1.04 2.75-1.04.55 1.41.2 2.45.1 2.71.64.71 1.03 1.62 1.03 2.73 0 3.92-2.34 4.78-4.57 5.03.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.58.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z" />
            </svg>
          ),
        }
      : null,
    settings.linkedinUrl
      ? {
          key: "linkedin",
          label: "LinkedIn",
          href: settings.linkedinUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
            </svg>
          ),
        }
      : null,
    settings.twitterUrl
      ? {
          key: "twitter",
          label: "X",
          href: settings.twitterUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23Z" />
            </svg>
          ),
        }
      : null,
    settings.facebookUrl
      ? {
          key: "facebook",
          label: "Facebook",
          href: settings.facebookUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06c0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
            </svg>
          ),
        }
      : null,
    settings.instagramUrl
      ? {
          key: "instagram",
          label: "Instagram",
          href: settings.instagramUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
            </svg>
          ),
        }
      : null,
    settings.youtubeUrl
      ? {
          key: "youtube",
          label: "YouTube",
          href: settings.youtubeUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73Z" />
            </svg>
          ),
        }
      : null,
    settings.websiteUrl
      ? {
          key: "website",
          label: "Website",
          href: settings.websiteUrl,
          icon: (
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
            </svg>
          ),
        }
      : null,
  ];
  const socials = rawSocials.filter((item): item is SocialItem => Boolean(item));

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;

    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{ alreadySubscribed: boolean }>(
        "/newsletter/subscribe",
        {
          method: "POST",
          body: JSON.stringify({
            email: email.trim(),
            locale: locale === "ru" ? "ru" : "en",
          }),
        },
        false
      );

      if (res.data?.alreadySubscribed) {
        setFeedback({ type: "ok", text: tFooter("subscribedExisting") });
      } else {
        setFeedback({ type: "ok", text: tFooter("subscribedOk") });
        setEmail("");
      }
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="dark border-t border-[#2C2A26] bg-[#0B0B0B] text-[#F6F3EC]">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="flex flex-col justify-between gap-8 pt-12 pb-8 lg:flex-row lg:items-end">
          <div className="flex max-w-md flex-col gap-3">
            <Link href="/" className="inline-flex w-fit items-center">
              <BrandMark showTagline darkSurface />
            </Link>

            {descriptionText && (
              <p className="text-xs leading-relaxed text-[#A6A196]">
                {descriptionText}
              </p>
            )}

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs text-[#A6A196]"
            >
              <Link href="/" className="transition-colors hover:text-[#F6F3EC]">
                {tNav("home")}
              </Link>
              <Link
                href="/articles"
                className="transition-colors hover:text-[#F6F3EC]"
              >
                {tNav("articles")}
              </Link>
              <Link
                href="/photos"
                className="transition-colors hover:text-[#F6F3EC]"
              >
                {tNav("photos")}
              </Link>
              <Link
                href="/videos"
                className="transition-colors hover:text-[#F6F3EC]"
              >
                {tNav("videos")}
              </Link>
              <Link
                href="/about"
                className="transition-colors hover:text-[#F6F3EC]"
              >
                {tNav("about")}
              </Link>
            </nav>
          </div>

          <div className="w-full lg:max-w-md">
            <p className="font-serif text-base text-[#F6F3EC]">
              {newsletterTitle}
            </p>
            <p className="mt-1 text-xs text-[#A6A196]">
              {newsletterSubtitle}
            </p>

            <form
              onSubmit={handleSubscribe}
              className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <SharedInput
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tFooter("emailPlaceholder")}
                containerClassName="flex-1"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-10 shrink-0 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? tFooter("subscribingBtn") : tFooter("subscribeBtn")}
              </button>
            </form>

            {feedback && (
              <p
                className={`mt-2 font-mono text-xs ${
                  feedback.type === "err" ? "text-press" : "text-[#86EFAC]"
                }`}
              >
                {feedback.text}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#2C2A26] py-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#A6A196]">
            {copyrightText.startsWith("©")
              ? copyrightText
              : `© ${copyrightText}`}
          </p>

          {socials.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 text-[#A6A196]">
              {socials.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="transition-colors hover:text-[#F6F3EC]"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-full overflow-hidden px-3 pt-2 sm:px-6 sm:pt-4">
        <div
          aria-hidden="true"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 12%, rgba(0, 0, 0, 0.06) 96%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0, 0, 0, 0.92) 12%, rgba(0, 0, 0, 0.06) 96%)",
          }}
          className="-mb-[0.14em] w-full select-none text-center font-sans text-[clamp(2.8rem,15.5vw,13.5rem)] leading-[0.82] tracking-[-0.03em] text-[#E5E2DA] whitespace-nowrap"
        >
          {settings.footerWordmark || settings.logoText}
        </div>
      </div>
    </footer>
  );
}
