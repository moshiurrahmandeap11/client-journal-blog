"use client";

import { Eye, EyeOff } from "lucide-react";
import { forwardRef, InputHTMLAttributes, useState } from "react";
import { TranslateCornerButton } from "./TranslateCornerButton";
import { FieldTranslateConfig, hasTranslatableContent } from "./translation";

export interface SharedInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  translateFrom?: FieldTranslateConfig;
}

export const SharedInput = forwardRef<HTMLInputElement, SharedInputProps>(
  function SharedInput(
    {
      label,
      hint,
      error,
      type = "text",
      className = "",
      containerClassName = "",
      translateFrom,
      readOnly,
      disabled,
      ...rest
    },
    ref
  ) {
    const [showPassword, setShowPassword] = useState(false);
    const [translateError, setTranslateError] = useState("");

    const isPassword = type === "password";
    const resolvedType = isPassword ? (showPassword ? "text" : "password") : type;
    const showTranslateButton = Boolean(
      translateFrom &&
        hasTranslatableContent(translateFrom.sourceText, translateFrom.format)
    );

    const effectiveError = error || translateError;

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <span className="font-mono text-xs text-muted">{label}</span>
        )}

