"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, FileText, Plus, Upload, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useRef, useState } from "react";
import { PdfPreviewModal } from "@/components/shared";
import { useAuth } from "@/context/AuthContext";
import { Link } from "@/i18n/navigation";
import { apiUpload } from "@/lib/api";
import {
  queryKeys,
  useMyTeamApplicationsQuery,
  useTeamMembersQuery,
} from "@/lib/queries";
import { TeamApplicationItem, TeamApplicationStatus } from "@/types/journal";

const STATUS_BADGE_STYLES: Record<TeamApplicationStatus, string> = {
  PENDING: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  REVIEWED: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  CONFIRMED:
    "border-[#6D9400]/50 bg-[#6D9400]/15 text-[#6D9400] dark:border-[#C8FF00]/50 dark:bg-[#C8FF00]/15 dark:text-[#C8FF00]",
  REJECTED: "border-press/40 bg-press/10 text-press",
};

const MAX_CV_BYTES = 4 * 1024 * 1024;

function JoinTeamModal({ onClose }: { onClose: () => void }) {
  const t = useTranslations("teamSection");
  const tNav = useTranslations("nav");
  const queryClient = useQueryClient();
  const { user, isLoading: authLoading } = useAuth();
  const { data: myApplications = [] } = useMyTeamApplicationsQuery(Boolean(user));

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [previewPdf, setPreviewPdf] = useState<{ id: string; fileName: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !previewPdf) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, previewPdf]);

  const handleSelectFile = (file: File | null) => {
    setError(null);
    setSubmittedOk(false);
    if (!file) {
      setCvFile(null);
      return;
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError(t("pdfOnlyError"));
      setCvFile(null);
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setError(t("pdfSizeError"));
      setCvFile(null);
      return;
    }
    setCvFile(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedOk(false);
    if (!cvFile) {
      setError(t("cvRequiredError"));
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("cv", cvFile);
      await apiUpload<{ application: TeamApplicationItem }>(
        "/team/apply",
        formData,
        "POST"
      );
      await queryClient.invalidateQueries({
        queryKey: queryKeys.myTeamApplications,
      });
      setCvFile(null);
      setSubmittedOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("submitError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("joinModalTitle")}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-[fadeIn_160ms_ease-out]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-border bg-surface p-5 shadow-2xl sm:p-6 animate-[scaleIn_180ms_cubic-bezier(0.16,1,0.3,1)]"
      >
        <div className="flex items-center justify-between border-b border-border pb-3.5">
          <h3 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground">
            {t("joinModalTitle")}{" "}
            <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted transition-colors hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        {authLoading ? (
          <p className="py-8 text-center font-mono text-xs text-muted">
            {t("checkingAuth")}
          </p>
        ) : !user ? (
          <div className="py-6 text-center">
            <p className="text-sm text-foreground">{t("signInRequiredPrompt")}</p>
            <p className="mt-1 font-mono text-xs text-muted">
              {t("signInRequiredHint")}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link
                href="/login"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-xl bg-[#6D9400] px-5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-white transition-opacity hover:opacity-90 dark:bg-[#C8FF00] dark:text-[#0D0F12]"
              >
                {tNav("login")}
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-5 font-mono text-xs uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground"
              >
                {tNav("register")}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
            <p className="text-sm text-muted">{t("joinModalSubtitle")}</p>

            {error && (
              <div className="rounded-lg border border-press bg-background px-3 py-2 font-mono text-xs text-press">
                {error}
              </div>
            )}

            {submittedOk && (
              <div className="flex items-center gap-2 rounded-lg border border-[#6D9400]/50 bg-[#6D9400]/10 px-3 py-2.5 font-mono text-xs text-[#6D9400] dark:border-[#C8FF00]/50 dark:bg-[#C8FF00]/10 dark:text-[#C8FF00]">
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span>{t("submitSuccess")}</span>
              </div>
            )}

            <div>
              <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                {t("cvInputLabel")}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background p-6 text-center transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00] cursor-pointer"
              >
                <Upload
                  className="h-6 w-6 text-[#6D9400] dark:text-[#C8FF00]"
                  strokeWidth={1.6}
                />
                {cvFile ? (
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {cvFile.name} ({(cvFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </span>
                ) : (
                  <span className="font-mono text-xs text-muted">
                    {t("cvDropHint")}
                  </span>
                )}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting || !cvFile}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#6D9400] px-5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white transition-opacity hover:opacity-90 disabled:opacity-50 dark:bg-[#C8FF00] dark:text-[#0D0F12] cursor-pointer"
            >
              {submitting ? t("submitting") : t("submitButton")}
            </button>

            {myApplications.length > 0 && (
              <div className="mt-2 border-t border-border pt-3.5">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {t("yourApplications")}
                </p>
                <div className="flex max-h-32 flex-col gap-2 overflow-y-auto">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewPdf({ id: app.id, fileName: app.cvFileName })
                        }
                        className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-foreground hover:underline cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-muted" />
                        <span className="truncate">{app.cvFileName}</span>
                      </button>
                      <span
                        className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          STATUS_BADGE_STYLES[app.status]
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}
      </div>

      {previewPdf && (
        <PdfPreviewModal
          applicationId={previewPdf.id}
          fileName={previewPdf.fileName}
          onClose={() => setPreviewPdf(null)}
        />
      )}
    </div>
  );
}

export function OurTeamSection() {
  const locale = useLocale();
  const t = useTranslations("teamSection");
  const isRu = locale === "ru";

  const { data: members = [] } = useTeamMembersQuery();
  const [joinOpen, setJoinOpen] = useState(false);

  const visibleMembers = members.slice(0, 5);

  return (
    <>
      <section className="border-t border-border bg-background py-12 sm:py-16">
        <div className="mx-auto w-11/12 max-w-[1440px]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-sans text-xl font-black uppercase italic tracking-tight text-foreground sm:text-2xl">
              {t("title")}{" "}
              <span className="text-[#6D9400] dark:text-[#C8FF00]">/</span>
            </h2>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#6D9400] transition-opacity hover:opacity-80 dark:text-[#C8FF00]"
            >
              <span>{t("meetTeam")}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-3.5">
            {visibleMembers.map((member) => {
              const memberName = isRu && member.nameRu ? member.nameRu : member.name;
              const memberRole = isRu && member.roleRu ? member.roleRu : member.role;
              return (
                <Link
                  key={member.id}
                  href="/about"
                  className="group relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-surface"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.imageUrl}
                    alt={memberName}
                    className="h-full w-full object-cover object-[50%_20%] transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/30 to-transparent"
                  />
                  <div className="absolute inset-x-3 bottom-3">
                    <p className="truncate font-sans text-sm font-semibold leading-tight text-white sm:text-base">
                      {memberName}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-300">
                      {memberRole}
                    </p>
                  </div>
                </Link>
              );
            })}

            {/* 6th card: + JOIN OUR TEAM */}
            <button
              type="button"
              onClick={() => setJoinOpen(true)}
              className="group flex aspect-[3/4] flex-col items-center justify-center gap-2.5 rounded-lg border border-border bg-surface/65 p-4 text-center transition-colors hover:border-[#6D9400] dark:hover:border-[#C8FF00] cursor-pointer"
            >
              <Plus
                className="h-9 w-9 text-[#6D9400] transition-transform duration-300 group-hover:scale-110 dark:text-[#C8FF00]"
                strokeWidth={1.8}
              />
              <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground">
                {t("joinOurTeam")}
              </span>
            </button>
          </div>
        </div>
      </section>

      {joinOpen && <JoinTeamModal onClose={() => setJoinOpen(false)} />}
    </>
  );
}
