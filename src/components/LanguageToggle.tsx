"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { useSlidingIndicator } from "@/hooks/useSlidingIndicator";
import { usePathname, useRouter } from "@/i18n/navigation";

export type AppLocale = "en" | "ru" | "es" | "fr";

const LOCALE_ITEMS: Array<{ code: AppLocale; label: string; nativeName: string }> = [
  { code: "en", label: "EN", nativeName: "English" },
  { code: "ru", label: "RU", nativeName: "Русский" },
  { code: "es", label: "ESP", nativeName: "Español" },
  { code: "fr", label: "FR", nativeName: "Français" },
];

export function LanguageToggle() {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [visualLocale, setVisualLocale] = useState<AppLocale>(locale);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<AppLocale, HTMLButtonElement | null>>({
    en: null,
    ru: null,
    es: null,
    fr: null,
  });

  const activeLocale = isPending ? visualLocale : locale;
  const activeItem = LOCALE_ITEMS.find((i) => i.code === activeLocale) ?? LOCALE_ITEMS[0];
  const barStyle = useSlidingIndicator(activeLocale, containerRef, itemRefs, []);

  useEffect(() => {
    document.documentElement.lang = activeLocale;
  }, [activeLocale]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [dropdownOpen]);

  const switchLocale = (nextLocale: AppLocale) => {
    setDropdownOpen(false);
    if (nextLocale === activeLocale) return;
    setVisualLocale(nextLocale);
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale, scroll: false });
    });
  };

  return (
    <>
      {/* Mobile (< sm): Custom styled dropdown */}
      <div ref={dropdownRef} className="relative sm:hidden">
        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          aria-label="Language"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-foreground transition-colors hover:border-foreground cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-[#6D9400] dark:text-[#C8FF00]" strokeWidth={1.7} />
          <span>{activeItem.label}</span>
          <ChevronDown
            className={`h-3 w-3 text-muted transition-transform duration-200 ${
              dropdownOpen ? "rotate-180" : "rotate-0"
            }`}
            strokeWidth={1.8}
          />
        </button>

        <div
          role="listbox"
          aria-label="Select language"
          className={`absolute right-0 top-full z-50 mt-2 w-40 origin-top-right overflow-hidden rounded-2xl border border-border bg-surface p-1.5 shadow-2xl transition-all duration-200 ease-out ${
            dropdownOpen
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
          }`}
        >
          {LOCALE_ITEMS.map((item) => {
            const isActive = item.code === activeLocale;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => switchLocale(item.code)}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "bg-background font-semibold text-foreground"
                    : "text-muted hover:bg-background/60 hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="font-mono text-[11px] tracking-[0.06em]">
                    {item.label}
                  </span>
                  <span className="text-xs">{item.nativeName}</span>
                </span>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6D9400] dark:bg-[#C8FF00]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tablet & Desktop (>= sm): Horizontal bar with fluid sliding underline */}
      <div
        ref={containerRef}
        role="group"
        aria-label="Language"
        className="relative hidden items-center gap-3.5 font-mono text-xs sm:inline-flex"
      >
        <span
          aria-hidden="true"
          style={{
            transform: `translateX(${barStyle.left}px)`,
            width: `${barStyle.width}px`,
            opacity: barStyle.visible ? 1 : 0,
          }}
          className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#6D9400] transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#C8FF00]"
        />
        {LOCALE_ITEMS.map((item) => {
          const isActive = activeLocale === item.code;
          return (
            <button
              key={item.code}
              ref={(el) => {
                itemRefs.current[item.code] = el;
              }}
              type="button"
              onClick={() => switchLocale(item.code)}
              className={`relative z-10 py-1 tracking-[0.08em] transition-colors duration-200 cursor-pointer ${
                isActive
                  ? "font-semibold text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </>
  );
}
