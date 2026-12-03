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

