"use client";

import { forwardRef, TextareaHTMLAttributes, useState } from "react";
import { TranslateCornerButton } from "./TranslateCornerButton";
import { FieldTranslateConfig, hasTranslatableContent } from "./translation";

export interface SharedTextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
  translateFrom?: FieldTranslateConfig;
}

export const SharedTextarea = forwardRef<
  HTMLTextAreaElement,
  SharedTextareaProps
>(function SharedTextarea(
  {
    label,
    hint,
    error,
    rows = 3,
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
  const [translateError, setTranslateError] = useState("");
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
        className={`relative rounded-xl border transition-colors ${
          readOnly || disabled
            ? "border-border bg-surface/60"
            : effectiveError
              ? "border-press bg-background focus-within:border-press"
              : "border-border bg-background focus-within:border-accent"
        }`}
      >
        <textarea
          ref={ref}
          rows={rows}
          readOnly={readOnly}
          disabled={disabled}
          required={required}
          onChange={(e) => {
            if (translateError) setTranslateError("");
            rest.onChange?.(e);
          }}
          className={`block w-full resize-y bg-transparent p-3 text-sm text-foreground outline-none placeholder:text-muted/70 disabled:cursor-not-allowed disabled:text-muted ${
            showTranslateButton ? "pb-10" : ""
          } ${className}`}
          {...rest}
        />

        {showTranslateButton && (
          <div className="pointer-events-none absolute right-2 bottom-2 flex justify-end">
            <div className="pointer-events-auto">
              <TranslateCornerButton
                translateFrom={translateFrom}
                onError={setTranslateError}
              />
            </div>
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
});
