"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import "react-quill-new/dist/quill.snow.css";
import {
  FieldTranslateConfig,
  hasTranslatableContent,
  TranslateCornerButton,
} from "@/components/shared";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-[222px] border border-border bg-background p-3 font-mono text-xs text-muted">
      ...
    </div>
  ),
});

const QUILL_MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ["bold", "italic", "underline", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "clean"],
  ],
};

interface RichTextEditorProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (html: string) => void;
  translateFrom?: FieldTranslateConfig;
}

export function RichTextEditor({
  label,
  required = false,
  value,
  onChange,
  translateFrom,
}: RichTextEditorProps) {
  const [translateError, setTranslateError] = useState("");
  const showTranslateButton = Boolean(
    translateFrom &&
      hasTranslatableContent(translateFrom.sourceText, translateFrom.format ?? "html")
  );

  return (
    <div className="flex flex-col gap-1.5">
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

      <div className="journal-quill relative">
        <ReactQuill
          theme="snow"
          value={value}
          onChange={(html) => {
            if (translateError) setTranslateError("");
            onChange(html);
          }}
          modules={QUILL_MODULES}
        />

        {showTranslateButton && translateFrom && (
          <div className="pointer-events-none absolute right-2 bottom-2 z-10">
            <div className="pointer-events-auto">
              <TranslateCornerButton
                translateFrom={{
                  ...translateFrom,
                  format: translateFrom.format ?? "html",
                }}
                onError={setTranslateError}
              />
            </div>
          </div>
        )}
      </div>

      {translateError && (
        <span className="font-mono text-[11px] text-press">{translateError}</span>
      )}
    </div>
  );
}
