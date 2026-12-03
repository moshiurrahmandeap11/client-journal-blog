import { apiFetch } from "@/lib/api";

export type TranslationLanguage = "en" | "ru";

export interface FieldTranslateConfig {
  sourceText: string;
  sourceLang: TranslationLanguage;
  targetLang: TranslationLanguage;
  onTranslated: (translatedText: string) => void;
  format?: "text" | "html";
}

export function hasTranslatableContent(text: string, format: "text" | "html" = "text"): boolean {
  if (format === "html") {
    return (
      text
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .trim().length > 0
    );
  }
  return text.trim().length > 0;
}

export async function requestFieldTranslation(
  config: Omit<FieldTranslateConfig, "onTranslated"> & { sourceText: string }
): Promise<string> {
  const res = await apiFetch<{ translatedText: string }>("/translate", {
    method: "POST",
    body: JSON.stringify({
      text: config.sourceText,
      sourceLang: config.sourceLang,
      targetLang: config.targetLang,
      format: config.format ?? "text",
    }),
  });

  if (!res.data?.translatedText) {
    throw new Error("Empty translation response");
  }

  return res.data.translatedText;
}
