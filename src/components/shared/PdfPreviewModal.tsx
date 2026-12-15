"use client";

import { Download, FileText, Printer, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { apiFetchBlob } from "@/lib/api";

export function PdfPreviewModal({
  applicationId,
  fileName,
  onClose,
}: {
  applicationId: string;
  fileName: string;
  onClose: () => void;
}) {
  const t = useTranslations("pdfModal");
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [printing, setPrinting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    apiFetchBlob(`/team/applications/${encodeURIComponent(applicationId)}/cv`)
      .then((blob) => {
        if (!active) return;
        const pdfBlob =
          blob.type === "application/pdf"
            ? blob
            : new Blob([blob], { type: "application/pdf" });
        createdUrl = URL.createObjectURL(pdfBlob);
        setBlobUrl(createdUrl);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : t("loadError"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [applicationId, t]);

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      const blob = await apiFetchBlob(
        `/team/applications/${encodeURIComponent(applicationId)}/cv?download=1`
      );
      const pdfBlob =
        blob.type === "application/pdf"
          ? blob
          : new Blob([blob], { type: "application/pdf" });
      const dlUrl = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = fileName || "cv.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("loadError"));
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = async () => {
    setPrinting(true);
    setError(null);
    try {
      const blob = await apiFetchBlob(
        `/team/applications/${encodeURIComponent(applicationId)}/cv`
      );
      const pdfBlob =
        blob.type === "application/pdf"
          ? blob
          : new Blob([blob], { type: "application/pdf" });
      const printUrl = URL.createObjectURL(pdfBlob);

      const printFrame = document.createElement("iframe");
      printFrame.style.position = "fixed";
      printFrame.style.right = "0";
      printFrame.style.bottom = "0";
      printFrame.style.width = "0";
      printFrame.style.height = "0";
      printFrame.style.border = "0";
      printFrame.src = printUrl;

      printFrame.onload = () => {
        window.setTimeout(() => {
          try {
            printFrame.contentWindow?.focus();
            printFrame.contentWindow?.print();
          } finally {
            window.setTimeout(() => {
              printFrame.remove();
              URL.revokeObjectURL(printUrl);
            }, 60_000);
          }
        }, 250);
      };

      document.body.appendChild(printFrame);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("loadError"));
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={fileName}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-5 animate-[fadeIn_160ms_ease-out]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl animate-[scaleIn_180ms_cubic-bezier(0.16,1,0.3,1)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText
              className="h-4 w-4 shrink-0 text-[#6D9400] dark:text-[#C8FF00]"
              strokeWidth={1.7}
            />
            <span className="truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
              {fileName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePrint()}
              disabled={loading || printing || Boolean(error)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 font-mono text-[11px] uppercase tracking-wider text-foreground transition-colors hover:border-foreground disabled:opacity-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{printing ? t("printing") : t("print")}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={loading || downloading || Boolean(error)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#6D9400] px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-[#C8FF00] dark:text-[#0D0F12] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{downloading ? t("downloading") : t("download")}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div className="bg-background p-3 sm:p-4">
          {loading ? (
            <div className="flex h-[70vh] items-center justify-center font-mono text-xs text-muted">
              {t("loading")}
            </div>
          ) : error ? (
            <div className="flex h-[70vh] items-center justify-center font-mono text-xs text-press">
              {error}
            </div>
          ) : blobUrl ? (
            <iframe
              src={blobUrl}
              title={fileName}
              className="h-[72vh] w-full rounded-lg border border-border bg-white"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
