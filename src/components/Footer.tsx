"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, Fragment, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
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
  const tSubnav = useTranslations("subnav");
  const tFooter = useTranslations("footer");
  const tCommon = useTranslations("common");
  const { settings } = useSiteSettings();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard")) {
    return null;
  }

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

  const footerLinks = [
    { label: tSubnav("home"), href: "/" },
    { label: tSubnav("football"), href: "/articles?sport=FOOTBALL" },
    { label: tSubnav("sports"), href: "/photos" },
    { label: tSubnav("photoAlbum"), href: "/photos" },
    { label: tSubnav("magazine"), href: "/articles" },
    { label: tSubnav("videos"), href: "/videos" },
    { label: tSubnav("editorial"), href: "/articles" },
    { label: tSubnav("aboutUs"), href: "/about" },
  ];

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
    <footer className="border-t border-[#6D9400]/65 bg-surface text-foreground dark:border-[#C8FF00]/65 dark:bg-[#090B0E]">
      {/* Upper Row */}
      <div className="relative overflow-hidden border-b border-border py-11 sm:py-14">
        {/* Right decorative diagonal accent stripes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 hidden w-24 overflow-hidden sm:block"
        >
          <span className="absolute -top-4 right-7 h-[140%] w-2.5 rotate-[28deg] bg-[#D90479]" />
          <span className="absolute -top-4 right-1 h-[140%] w-2.5 rotate-[28deg] bg-[#6D9400] dark:bg-[#C8FF00]" />
        </div>

        <div className="relative z-10 mx-auto w-11/12 max-w-[1440px] sm:pr-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: BrandMark + Divider + Stay Updated */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
              <Link href="/" className="inline-flex w-fit items-center">
                <BrandMark size="lg" />
              </Link>

              <span
                aria-hidden="true"
                className="hidden h-11 w-[1.5px] shrink-0 bg-[#6D9400]/60 dark:bg-[#C8FF00]/60 sm:inline-block"
              />

              <div>
                <p className="font-sans text-lg font-black uppercase tracking-tight text-foreground sm:text-xl">
                  {newsletterTitle}
                </p>
                <p className="mt-0.5 text-xs text-muted sm:text-sm">
                  {newsletterSubtitle}
                </p>
              </div>
            </div>

            {/* Middle & Right: Newsletter Form + Social Icons */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div className="w-full sm:w-auto">
                <form
                  onSubmit={handleSubscribe}
                  className="flex w-full items-stretch sm:w-[340px] md:w-[380px]"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={tFooter("emailPlaceholder")}
                    aria-label={tFooter("emailPlaceholder")}
                    className="h-10 min-w-0 flex-1 rounded-l border border-r-0 border-border bg-background px-3.5 text-xs text-foreground placeholder:text-muted focus:border-[#6D9400] focus:outline-none dark:focus:border-[#C8FF00] sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-10 shrink-0 rounded-r bg-[#6D9400] px-4 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-90 disabled:opacity-60 dark:bg-[#C8FF00] dark:text-[#0D0F12] sm:px-5 cursor-pointer"
                  >
                    {submitting
                      ? tFooter("subscribingBtn")
                      : tFooter("subscribeBtn")}
                  </button>
                </form>

                {feedback && (
                  <p
                    className={`mt-1.5 font-mono text-[11px] ${
                      feedback.type === "err"
                        ? "text-press"
                        : "text-[#6D9400] dark:text-[#C8FF00]"
                    }`}
                  >
                    {feedback.text}
                  </p>
                )}
              </div>

              {socials.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 text-foreground/80">
                  {socials.map((item) => (
                    <a
                      key={item.key}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="transition-colors hover:text-[#6D9400] dark:hover:text-[#C8FF00]"
                    >
                      {item.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="mx-auto w-11/12 max-w-[1440px] py-5 sm:py-6">
        <div className="flex flex-col items-start justify-between gap-3 text-[11px] text-muted lg:flex-row lg:items-center">
          <p className="font-mono uppercase tracking-[0.14em]">
            {tNav("tagline")}
          </p>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs"
          >
            {footerLinks.map((item, idx) => (
              <Fragment key={`${item.label}-${idx}`}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-border">
                    |
                  </span>
                )}
                <Link
                  href={item.href}
                  className="transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </Fragment>
            ))}
          </nav>

          <p className="text-xs">
            {copyrightText.startsWith("©")
              ? copyrightText
              : `© ${copyrightText}`}
          </p>
        </div>
      </div>
    </footer>
  );
}
