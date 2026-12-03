"use client";

import { User } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useRef, useState } from "react";
import { AuthUser, useAuth } from "@/context/AuthContext";
import { apiFetch, apiUpload } from "@/lib/api";

export function AvatarUploadCard() {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const { user, setUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await apiUpload<{ user: AuthUser }>("/auth/avatar", formData, "PATCH");
      if (res.data?.user) {
        setUser(res.data.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = async () => {
    setError("");
    setUploading(true);
    try {
      const res = await apiFetch<{ user: AuthUser }>("/auth/avatar", { method: "DELETE" });
      if (res.data?.user) {
        setUser(res.data.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-4 flex flex-col gap-3 border-b border-border pb-4">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
          {user.avatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={user.avatar}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-6 w-6 text-muted" strokeWidth={1.5} />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center rounded-full bg-accent px-4 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {uploading
              ? t("uploadingPhoto")
              : user.avatar
                ? t("changePhoto")
                : t("uploadPhoto")}
          </button>

          {user.avatar && (
            <button
              type="button"
              disabled={uploading}
              onClick={handleRemove}
              className="inline-flex h-8 items-center rounded-full border border-border bg-background px-3.5 font-mono text-xs text-muted transition-opacity hover:opacity-80 disabled:opacity-60 cursor-pointer"
            >
              {t("removePhoto")}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="border border-press bg-background px-3 py-1.5 font-mono text-xs text-press">
          {error}
        </p>
      )}
    </div>
  );
}
