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
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeLocale === "ru" ? "translate-x-full" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => switchLocale("en")}
        className={`relative z-10 flex h-full items-center justify-center rounded-full transition-colors duration-300 cursor-pointer ${
          activeLocale === "en" ? "text-accent-foreground" : "text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLocale("ru")}
        className={`relative z-10 flex h-full items-center justify-center rounded-full transition-colors duration-300 cursor-pointer ${
          activeLocale === "ru" ? "text-accent-foreground" : "text-foreground"
        }`}
      >
        RU
      </button>
    </div>
  );
}
