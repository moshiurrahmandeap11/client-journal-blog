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
      className="relative inline-grid h-8 w-[64px] grid-cols-2 items-center font-mono text-sm text-foreground"
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0.5 h-[2.5px] w-[calc(50%-4px)] bg-foreground transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          activeLocale === "ru" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => switchLocale("en")}
        className={`relative z-10 flex h-full items-center justify-center transition-opacity duration-300 hover:opacity-75 cursor-pointer ${
          activeLocale === "en" ? "opacity-100" : "opacity-65"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLocale("ru")}
        className={`relative z-10 flex h-full items-center justify-center transition-opacity duration-300 hover:opacity-75 cursor-pointer ${
          activeLocale === "ru" ? "opacity-100" : "opacity-65"
        }`}
      >
        RU
      </button>
    </div>
  );
}
