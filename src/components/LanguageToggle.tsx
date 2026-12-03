"use client";

import { useLocale } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageToggle() {
  const locale = useLocale() as "en" | "ru";
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [visualLocale, setVisualLocale] = useState<"en" | "ru">(locale);

  const activeLocale = isPending ? visualLocale : locale;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const switchLocale = (nextLocale: "en" | "ru") => {
    if (nextLocale === activeLocale) return;
    setVisualLocale(nextLocale);
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale, scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label="Language"
      className="relative inline-grid h-8 w-[84px] grid-cols-2 items-center rounded-full border border-border bg-surface p-0.5 font-mono text-xs"
