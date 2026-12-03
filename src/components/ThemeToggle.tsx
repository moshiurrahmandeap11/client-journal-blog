"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("nav");
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return (
      <span className="inline-flex h-8 w-16 items-center justify-center rounded-full border border-border bg-surface font-mono text-xs text-muted">
        —
      </span>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? t("themeLight") : t("themeDark")}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 font-mono text-xs text-foreground transition-opacity hover:opacity-80 cursor-pointer"
    >
      {isDark ? <Sun className="h-3.5 w-3.5" strokeWidth={1.5} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />}
      <span>{isDark ? t("themeLight") : t("themeDark")}</span>
    </button>
  );
}
