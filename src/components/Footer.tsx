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

  const socials: SocialItem[] = [
    {
      key: "youtube",
      label: "YouTube",
      href: settings.youtubeUrl || "https://youtube.com",
      icon: (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
          <path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49-.1 3.59-.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73Z" />
        </svg>
      ),
    },
    {
      key: "instagram",
      label: "Instagram",
      href: settings.instagramUrl || "https://instagram.com",
      icon: (
        <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
        </svg>
      ),
    },
    {
      key: "twitter",
      label: "X",
      href: settings.twitterUrl || "https://x.com",
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      key: "telegram",
      label: "Telegram",
      href: settings.telegramUrl || "https://t.me",
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42Z" />
        </svg>
      ),
    },
  ];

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

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <p>
              {copyrightText.startsWith("©")
                ? copyrightText
                : `© ${copyrightText}`}
            </p>
            <span aria-hidden="true" className="text-border">
              |
            </span>
            <span>
              Crafted by{" "}
              <a
                href="https://moshiur.pro"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground/90 underline-offset-4 transition-colors hover:text-[#6D9400] hover:underline dark:hover:text-[#C8FF00]"
              >
                Moshiur
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
