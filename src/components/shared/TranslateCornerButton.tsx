"use client";

import { Languages, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  FieldTranslateConfig,
  hasTranslatableContent,
  requestFieldTranslation,
} from "./translation";

interface TranslateCornerButtonProps {
  translateFrom?: FieldTranslateConfig;
  className?: string;
  compact?: boolean;
  onError?: (message: string) => void;
}

export function TranslateCornerButton({
  translateFrom,
  className = "",
  compact = false,
  onError,
}: TranslateCornerButtonProps) {
  const tAdmin = useTranslations("admin");
  const [translating, setTranslating] = useState(false);

  if (
    !translateFrom ||
    !hasTranslatableContent(translateFrom.sourceText, translateFrom.format)
  ) {
    return null;
  }

  const handleTranslate = async () => {
    if (translating) return;
    setTranslating(true);
    try {
      const translated = await requestFieldTranslation({
        sourceText: translateFrom.sourceText,
        sourceLang: translateFrom.sourceLang,
        targetLang: translateFrom.targetLang,
        format: translateFrom.format,
      });
      translateFrom.onTranslated(translated);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : tAdmin("translateError"));
    } finally {
      setTranslating(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleTranslate()}
      disabled={translating}
      title={tAdmin("translateAction")}
      aria-label={tAdmin("translateAction")}
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-accent hover:text-accent disabled:opacity-60 cursor-pointer ${className}`}
    >
      {translating ? (
        <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.6} />
      ) : (
        <Languages className="h-3 w-3 text-accent" strokeWidth={1.6} />
      )}
      {!compact && (
        <span>{translating ? tAdmin("translatingAction") : tAdmin("translateAction")}</span>
      )}
    </button>
  );
}
