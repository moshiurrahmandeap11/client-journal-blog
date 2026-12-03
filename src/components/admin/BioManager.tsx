"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useState } from "react";
import { SharedInput, SharedTextarea } from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { queryKeys } from "@/lib/queries";
import { JournalistBioItem } from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

export function BioManager() {
  const queryClient = useQueryClient();
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [name, setName] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [roleTitleRu, setRoleTitleRu] = useState("");
  const [bio, setBio] = useState("");
  const [bioRu, setBioRu] = useState("");
  const [beats, setBeats] = useState("");
  const [credentials, setCredentials] = useState("");
  const [email, setEmail] = useState("");
  const [hasBio, setHasBio] = useState(false);
  const [introVideoUrl, setIntroVideoUrl] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [removingVideo, setRemovingVideo] = useState(false);
  const [videoFeedback, setVideoFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    apiFetch<{ bio: JournalistBioItem | null }>("/bio", { method: "GET" })
      .then((res) => {
        const data = res.data?.bio;
        if (!data) return;
        setHasBio(true);
        setName(data.name);
        setNameRu(data.nameRu ?? "");
        setRoleTitle(data.roleTitle);
        setRoleTitleRu(data.roleTitleRu ?? "");
        setBio(data.bio);
        setBioRu(data.bioRu ?? "");
        setBeats(data.beats.join(", "));
        setCredentials(data.credentials.join(", "));
        setEmail(data.email);
        setIntroVideoUrl(data.introVideoUrl ?? null);
      })
      .catch(() => undefined);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback("");
    setSaving(true);

    try {
      const res = await apiFetch<{ bio: JournalistBioItem }>("/bio", {
        method: "PUT",
        body: JSON.stringify({
          name,
          nameRu: nameRu.trim() || undefined,
          roleTitle,
          roleTitleRu: roleTitleRu.trim() || undefined,
          bio,
          bioRu: bioRu.trim() || undefined,
          beats: beats.split(",").map((s) => s.trim()).filter(Boolean),
          credentials: credentials.split(",").map((s) => s.trim()).filter(Boolean),
          email,
        }),
      });
      setHasBio(true);
      if (res.data?.bio?.introVideoUrl !== undefined) {
        setIntroVideoUrl(res.data.bio.introVideoUrl);
      }
      if (res.data?.bio) {
        queryClient.setQueryData(queryKeys.bio, res.data.bio);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.bio });
      }
      setFeedback(tAdmin("saved"));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSaving(false);
    }
  };

  const handleIntroVideoSelected = async (files: File[]) => {
    const file = files.find((f) => f.type.startsWith("video/"));
    if (!file) return;

    if (!hasBio) {
      setVideoFeedback({ type: "err", text: tAdmin("introVideoSaveBioFirst") });
      return;
    }

    setVideoFeedback(null);
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append("video", file);
      const res = await apiUpload<{ bio: JournalistBioItem }>(
        "/bio/intro-video",
        formData,
        "PUT"
      );
      setIntroVideoUrl(res.data?.bio?.introVideoUrl ?? null);
      if (res.data?.bio) {
        queryClient.setQueryData(queryKeys.bio, res.data.bio);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.bio });
      }
      setVideoFeedback({ type: "ok", text: tAdmin("saved") });
    } catch (err) {
      setVideoFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleRemoveIntroVideo = async () => {
    setVideoFeedback(null);
    setRemovingVideo(true);
    try {
      const res = await apiFetch<{ bio: JournalistBioItem }>("/bio/intro-video", {
        method: "DELETE",
      });
      setIntroVideoUrl(res.data?.bio?.introVideoUrl ?? null);
      if (res.data?.bio) {
        queryClient.setQueryData(queryKeys.bio, res.data.bio);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.bio });
      }
      setVideoFeedback({ type: "ok", text: tAdmin("saved") });
    } catch (err) {
      setVideoFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setRemovingVideo(false);
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 border border-border bg-surface p-6"
      >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SharedInput
          label={`${tAdmin("bioName")} (EN)`}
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
          label={`${tAdmin("bioName")} (RU)`}
          value={nameRu}
          onChange={(e) => setNameRu(e.target.value)}
          translateFrom={{
            sourceText: name,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setNameRu,
          }}
        />
        <SharedInput
          label={`${tAdmin("bioRole")} (EN)`}
          required
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          translateFrom={{
            sourceText: roleTitleRu,
            sourceLang: "ru",
            targetLang: "en",
            onTranslated: setRoleTitle,
          }}
        />
        <SharedInput
          label={`${tAdmin("bioRole")} (RU)`}
          value={roleTitleRu}
          onChange={(e) => setRoleTitleRu(e.target.value)}
          translateFrom={{
            sourceText: roleTitle,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setRoleTitleRu,
          }}
        />
      </div>

      <SharedTextarea
        label={`${tAdmin("bioText")} (EN)`}
        required
        rows={3}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        translateFrom={{
          sourceText: bioRu,
          sourceLang: "ru",
          targetLang: "en",
          onTranslated: setBio,
        }}
      />

      <SharedTextarea
        label={`${tAdmin("bioText")} (RU)`}
        rows={3}
        value={bioRu}
        onChange={(e) => setBioRu(e.target.value)}
        translateFrom={{
          sourceText: bio,
          sourceLang: "en",
          targetLang: "ru",
          onTranslated: setBioRu,
        }}
      />

      <SharedInput
        label={tAdmin("bioBeats")}
        required
        value={beats}
        onChange={(e) => setBeats(e.target.value)}
      />

      <SharedInput
        label={tAdmin("bioCredentials")}
        required
        value={credentials}
        onChange={(e) => setCredentials(e.target.value)}
      />

      <SharedInput
        label={tAdmin("bioEmail")}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {feedback && (
        <p className="border border-accent bg-background px-3 py-2 font-mono text-xs text-accent">
          {feedback}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {saving ? tAdmin("saving") : tAdmin("saveBio")}
        </button>
      </div>
    </form>

      <div className="flex flex-col gap-4 border border-border bg-surface p-6">
        <div>
          <h3 className="text-base text-foreground">{tAdmin("introVideoHeading")}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {tAdmin("introVideoHint")}
          </p>
        </div>

        <FileDropZone
          label={uploadingVideo ? tAdmin("uploading") : tAdmin("dropIntroVideo")}
          accept="video/mp4,video/webm,video/quicktime"
          disabled={uploadingVideo || removingVideo}
          onFilesSelected={(files) => void handleIntroVideoSelected(files)}
        />

        {introVideoUrl && (
          <div className="flex flex-col gap-3">
            <div className="overflow-hidden border border-border bg-background">
              <video
                src={introVideoUrl}
                controls
                muted
                loop
                playsInline
                preload="metadata"
                className="aspect-video w-full object-cover"
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => void handleRemoveIntroVideo()}
                disabled={removingVideo || uploadingVideo}
                className="inline-flex h-9 items-center gap-2 border border-press px-4 font-mono text-xs text-press transition-opacity hover:opacity-80 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>{tAdmin("removeIntroVideo")}</span>
              </button>
            </div>
          </div>
        )}

        {videoFeedback && (
          <p
            className={`border px-3 py-2 font-mono text-xs ${
              videoFeedback.type === "err"
                ? "border-press bg-background text-press"
                : "border-accent bg-background text-accent"
            }`}
          >
            {videoFeedback.text}
          </p>
        )}
      </div>
    </div>
  );
}
