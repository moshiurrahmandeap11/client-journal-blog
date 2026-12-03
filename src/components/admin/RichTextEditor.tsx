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
  value: string;
  onChange: (html: string) => void;
  translateFrom?: FieldTranslateConfig;
}

