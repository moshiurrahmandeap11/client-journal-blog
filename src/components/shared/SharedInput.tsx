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
      required,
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
          <span className="font-mono text-xs text-muted">
            {label}
            {required && (
              <span className="ml-0.5 text-press" aria-hidden="true">
                *
              </span>
            )}
          </span>
        )}

        <div
          className={`relative flex min-h-10 items-center rounded-xl border transition-colors ${
            readOnly || disabled
              ? "border-border bg-surface/60 text-muted"
              : effectiveError
                ? "border-press bg-background focus-within:border-press"
                : "border-border bg-background focus-within:border-accent"
          }`}
        >
          <input
            ref={ref}
            type={resolvedType}
            readOnly={readOnly}
            disabled={disabled}
            required={required}
            onChange={(e) => {
              if (translateError) setTranslateError("");
              rest.onChange?.(e);
            }}
            className={`h-10 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted/70 disabled:cursor-not-allowed disabled:text-muted ${
              readOnly ? "text-muted" : ""
            } ${showTranslateButton ? "pr-28" : isPassword ? "pr-10" : ""} ${className}`}
            {...rest}
          />

          {isPassword && !showTranslateButton && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
          )}

          {showTranslateButton && (
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2">
              <TranslateCornerButton
                translateFrom={translateFrom}
                onError={setTranslateError}
              />
            </div>
          )}
        </div>

        {hint && !effectiveError && (
          <span className="font-mono text-[11px] text-muted">{hint}</span>
        )}
        {effectiveError && (
          <span className="font-mono text-[11px] text-press">{effectiveError}</span>
        )}
      </div>
    );
  }
);
