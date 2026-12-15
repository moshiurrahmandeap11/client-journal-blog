"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { JournalistIntroBanner } from "@/components/journal/JournalistIntroBanner";
import { OurTeamSection } from "@/components/journal/OurTeamSection";
import { Link } from "@/i18n/navigation";
import { useBioQuery, usePhotosQuery } from "@/lib/queries";

export default function AboutPage() {
  const locale = useLocale();
  const t = useTranslations("aboutPage");
  const tJournal = useTranslations("journal");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const { data: bio, isLoading } = useBioQuery();
  const { data: photos = [] } = usePhotosQuery();

  const teamImage = bio?.portraitUrl || photos[0]?.imageUrl || "";

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="mx-auto w-11/12 max-w-[1440px] font-mono text-xs text-muted">
          {tCommon("loading")}
        </div>
      </section>
    );
  }

  return (
    <div className="bg-background">
      <section className="border-b border-border py-10 sm:py-14">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="border-b border-border pb-6">
            <h1 className="font-sans text-3xl font-black uppercase italic tracking-tight text-foreground sm:text-5xl">
              {t("title")}{" "}
              <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          {bio ? (
            <div className="mt-8 grid grid-cols-1 gap-8 rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12">
              <div className="flex flex-col gap-6 lg:col-span-7">
                {teamImage && (
                  <div className="overflow-hidden rounded-xl border border-border bg-background">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={teamImage}
                      alt={isRu && bio.nameRu ? bio.nameRu : bio.name}
                      className="aspect-[16/9] w-full object-cover object-[50%_20%] grayscale"
                    />
                  </div>
                )}

                <div>
                  <h2 className="font-sans text-2xl font-black uppercase italic tracking-tight text-foreground sm:text-3xl">
                    {isRu && bio.nameRu ? bio.nameRu : bio.name}
                  </h2>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-[#6D9400] dark:text-[#C8FF00]">
                    {isRu && bio.roleTitleRu ? bio.roleTitleRu : bio.roleTitle}
                  </p>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/90 sm:text-base">
                    {isRu && bio.bioRu ? bio.bioRu : bio.bio}
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-6 border-t border-border pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                <div className="flex flex-col gap-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {tJournal("beatsLabel")}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {bio.beats.map((beat) => (
                        <span
                          key={beat}
                          className="rounded-lg border border-border bg-background px-3 py-1 font-mono text-xs text-foreground"
                        >
                          {beat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {tJournal("credentialsLabel")}
                    </p>
                    <ul className="mt-2.5 flex flex-col gap-2 text-sm text-foreground/90">
                      {bio.credentials.map((cred) => (
                        <li key={cred} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6D9400] dark:bg-[#C8FF00]" />
                          <span>{cred}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {tJournal("contactLabel")}
                    </p>
                    <a
                      href={`mailto:${bio.email}`}
                      className="mt-2 inline-flex items-center gap-2 font-mono text-xs text-[#6D9400] hover:underline underline-offset-4 dark:text-[#C8FF00]"
                    >
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{bio.email}</span>
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 border-t border-border pt-5">
                  <Link
                    href="/articles"
                    className="inline-flex items-center gap-1.5 rounded bg-[#6D9400] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90 dark:bg-[#C8FF00] dark:text-[#0D0F12]"
                  >
                    <span>{t("exploreMagazine")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </Link>
                  <Link
                    href="/photos"
                    className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-foreground transition-colors hover:border-foreground"
                  >
                    <span>{t("explorePhotos")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-border bg-surface p-8 font-mono text-xs text-muted">
              {t("fallbackText")}
            </div>
          )}
        </div>
      </section>

      {bio?.introVideoUrl && <JournalistIntroBanner src={bio.introVideoUrl} />}
      <OurTeamSection />
    </div>
  );
}
