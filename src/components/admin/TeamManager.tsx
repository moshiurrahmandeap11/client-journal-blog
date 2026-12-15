"use client";

import { useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Trash2, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useMemo, useState } from "react";
import { PdfPreviewModal, SharedInput, SharedSelect } from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import {
  queryKeys,
  useTeamApplicationsQuery,
  useTeamMembersQuery,
} from "@/lib/queries";
import {
  TeamApplicationItem,
  TeamApplicationStatus,
  TeamMemberItem,
} from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

const STATUS_BADGE_STYLES: Record<TeamApplicationStatus, string> = {
  PENDING: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  REVIEWED: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  CONFIRMED: "border-[#6D9400]/50 bg-[#6D9400]/15 text-[#6D9400] dark:border-[#C8FF00]/50 dark:bg-[#C8FF00]/15 dark:text-[#C8FF00]",
  REJECTED: "border-press/40 bg-press/10 text-press",
};

export function TeamManager() {
  const t = useTranslations("admin");
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const { data: applications = [], isLoading: appsLoading } =
    useTeamApplicationsQuery(statusFilter);
  const { data: members = [], isLoading: membersLoading } =
    useTeamMembersQuery();

  const [name, setName] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [role, setRole] = useState("");
  const [roleRu, setRoleRu] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submittingMember, setSubmittingMember] = useState(false);

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingAppId, setDeletingAppId] = useState<string | null>(null);
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [previewPdf, setPreviewPdf] = useState<{ id: string; fileName: string } | null>(null);

  const imagePreviewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile]
  );

  const statusOptions = [
    { value: "PENDING", label: t("appStatusPending") },
    { value: "REVIEWED", label: t("appStatusReviewed") },
    { value: "CONFIRMED", label: t("appStatusConfirmed") },
    { value: "REJECTED", label: t("appStatusRejected") },
  ];

  const filterOptions = [
    { value: "ALL", label: t("appFilterAll") },
    ...statusOptions,
  ];

  const handleStatusChange = async (
    app: TeamApplicationItem,
    nextStatus: TeamApplicationStatus
  ) => {
    setUpdatingId(app.id);
    setError(null);
    setMessage(null);
    try {
      await apiFetch<{ application: TeamApplicationItem }>(
        `/team/applications/${app.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      await queryClient.invalidateQueries({ queryKey: ["team-applications"] });
      await queryClient.invalidateQueries({ queryKey: queryKeys.myTeamApplications });
      setMessage(t("appStatusUpdated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("appStatusUpdateFailed"));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    setDeletingAppId(id);
    setError(null);
    setMessage(null);
    try {
      await apiFetch(`/team/applications/${id}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: ["team-applications"] });
      await queryClient.invalidateQueries({ queryKey: queryKeys.myTeamApplications });
      setMessage(t("appDeleted"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("appDeleteFailed"));
    } finally {
      setDeletingAppId(null);
    }
  };

  const handleCreateMember = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!imageFile) {
      setError(t("memberImageRequired"));
      return;
    }

    setSubmittingMember(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      if (nameRu.trim()) formData.append("nameRu", nameRu.trim());
      formData.append("role", role.trim());
      if (roleRu.trim()) formData.append("roleRu", roleRu.trim());
      formData.append("image", imageFile);

      await apiUpload<{ member: TeamMemberItem }>(
        "/team/members",
        formData,
        "POST"
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.teamMembers });
      setName("");
      setNameRu("");
      setRole("");
      setRoleRu("");
      setImageFile(null);
      setMessage(t("memberCreated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("memberCreateFailed"));
    } finally {
      setSubmittingMember(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    setDeletingMemberId(id);
    setError(null);
    setMessage(null);
    try {
      await apiFetch(`/team/members/${id}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: queryKeys.teamMembers });
      setMessage(t("memberDeleted"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("memberDeleteFailed"));
    } finally {
      setDeletingMemberId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {error && (
        <div className="border border-press bg-surface px-4 py-2.5 font-mono text-xs text-press">
          {error}
        </div>
      )}
      {message && (
        <div className="border border-border bg-surface px-4 py-2.5 font-mono text-xs text-foreground">
          {message}
        </div>
      )}

      {/* CV Applications Review Panel */}
      <div className="border border-border bg-surface p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div>
            <h3 className="font-serif text-lg text-foreground">
              {t("teamApplicationsHeading")}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-muted">
              {applications.length} {t("applicationsCountLabel")}
            </p>
          </div>
          <SharedSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={filterOptions}
            containerClassName="w-44"
          />
        </div>

        {appsLoading ? (
          <p className="py-6 font-mono text-xs text-muted">{t("loading")}</p>
        ) : applications.length === 0 ? (
          <p className="py-6 font-mono text-xs text-muted">
            {t("teamApplicationsEmpty")}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {app.user?.avatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={app.user.avatar}
                      alt={app.user.name}
                      className="h-10 w-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted">
                      <User className="h-4 w-4" strokeWidth={1.6} />
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-foreground">
                        {app.user?.name || "Applicant"}
                      </span>
                      {app.user?.username && (
                        <span className="font-mono text-xs text-muted">
                          @{app.user.username}
                        </span>
                      )}
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          STATUS_BADGE_STYLES[app.status]
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                      {app.user?.email} •{" "}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPdf({ id: app.id, fileName: app.cvFileName })
                      }
                      className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-[#6D9400] hover:underline underline-offset-4 dark:text-[#C8FF00] cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>{app.cvFileName}</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <SharedSelect
                    value={app.status}
                    disabled={updatingId === app.id}
                    onChange={(next) =>
                      void handleStatusChange(app, next as TeamApplicationStatus)
                    }
                    options={statusOptions}
                    containerClassName="w-36"
                  />
                  <button
                    type="button"
                    onClick={() => void handleDeleteApplication(app.id)}
                    disabled={deletingAppId === app.id}
                    aria-label={t("delete")}
                    className="inline-flex h-9 w-9 items-center justify-center border border-border text-muted transition-colors hover:border-press hover:text-press disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editorial Team Members Management */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <form
          onSubmit={handleCreateMember}
          className="flex flex-col gap-4 border border-border bg-surface p-5 xl:col-span-5"
        >
          <h3 className="border-b border-border pb-3 font-serif text-lg text-foreground">
            {t("addTeamMember")}
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SharedInput
              label={t("bioName")}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              translateFrom={{
                sourceText: nameRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setName,
              }}
            />
            <SharedInput
              label={t("memberNameRu")}
              value={nameRu}
              onChange={(e) => setNameRu(e.target.value)}
              translateFrom={{
                sourceText: name,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setNameRu,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <SharedInput
              label={t("bioRole")}
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              translateFrom={{
                sourceText: roleRu,
                sourceLang: "ru",
                targetLang: "en",
                onTranslated: setRole,
              }}
            />
            <SharedInput
              label={t("memberRoleRu")}
              value={roleRu}
              onChange={(e) => setRoleRu(e.target.value)}
              translateFrom={{
                sourceText: role,
                sourceLang: "en",
                targetLang: "ru",
                onTranslated: setRoleRu,
              }}
            />
          </div>

          <FileDropZone
            accept="image/*"
            label={t("dropZone")}
            selectedName={imageFile?.name ?? null}
            onFilesSelected={(files) => setImageFile(files[0] ?? null)}
          />

          {imagePreviewUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={imagePreviewUrl}
              alt="Preview"
              className="h-32 w-24 rounded border border-border object-cover object-[50%_20%]"
            />
          )}

          <button
            type="submit"
            disabled={submittingMember}
            className="inline-flex h-10 items-center justify-center gap-2 self-start bg-accent px-5 font-mono text-xs uppercase tracking-[0.14em] text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {submittingMember ? t("uploading") : t("addTeamMember")}
          </button>
        </form>

        <div className="border border-border bg-surface p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg text-foreground">
              {t("teamMembersHeading")}
            </h3>
            <span className="font-mono text-xs text-muted">{members.length}</span>
          </div>

          {membersLoading ? (
            <p className="py-6 font-mono text-xs text-muted">{t("loading")}</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 border border-border bg-background p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={m.name}
                      className="h-12 w-10 shrink-0 rounded object-cover object-[50%_20%]"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {m.name}
                      </p>
                      <p className="truncate font-mono text-[10px] uppercase text-muted">
                        {m.role}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteMember(m.id)}
                    disabled={deletingMemberId === m.id}
                    aria-label={t("delete")}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-border text-muted transition-colors hover:border-press hover:text-press disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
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
