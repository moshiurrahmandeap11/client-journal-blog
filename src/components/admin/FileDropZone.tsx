"use client";

import { Upload } from "lucide-react";
import React, { useRef, useState } from "react";

interface FileDropZoneProps {
  label: string;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  selectedName?: string | null;
  onFilesSelected: (files: File[]) => void;
}

export function FileDropZone({
  label,
  accept,
  multiple = false,
  disabled = false,
  selectedName,
  onFilesSelected,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    onFilesSelected(Array.from(fileList));
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />
      <div
        role="button"
        tabIndex={0}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragActive(true);
        }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragActive(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={`flex min-h-24 flex-col items-center justify-center gap-2 border border-dashed p-4 text-center transition-colors cursor-pointer ${
          isDragActive
            ? "border-accent bg-background"
            : "border-border bg-background/60 hover:border-foreground"
        } ${disabled ? "opacity-60 pointer-events-none" : ""}`}
      >
        <Upload className="h-4 w-4 text-muted" strokeWidth={1.5} />
        <span className="font-mono text-xs text-muted">
          {selectedName || label}
        </span>
      </div>
    </>
  );
}
