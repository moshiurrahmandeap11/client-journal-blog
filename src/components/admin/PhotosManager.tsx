"use client";

import { Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { PhotoEssayItem, SPORT_OPTIONS, SportType } from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

export function PhotosManager() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [photos, setPhotos] = useState<PhotoEssayItem[]>([]);
  const [title, setTitle] = useState("");
  const [titleRu, setTitleRu] = useState("");
  const [caption, setCaption] = useState("");
  const [captionRu, setCaptionRu] = useState("");
  const [sport, setSport] = useState<SportType>("FOOTBALL");
  const [venue, setVenue] = useState("");
  const [takenAt, setTakenAt] = useState("");
  const [credit, setCredit] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewItem, setPreviewItem] = useState<PreviewMediaItem | null>(null);

  const imagePreviewUrl = useMemo(
    () => (imageFile ? URL.createObjectURL(imageFile) : null),
    [imageFile]
  );

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  useEffect(() => {
    apiFetch<{ photos: PhotoEssayItem[] }>("/photos", { method: "GET" })
      .then((res) => setPhotos(res.data?.photos ?? []))
      .catch(() => undefined);
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!imageFile) return;

    setError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (titleRu.trim()) formData.append("titleRu", titleRu.trim());
      formData.append("caption", caption);
      if (captionRu.trim()) formData.append("captionRu", captionRu.trim());
      formData.append("sport", sport);
      formData.append("venue", venue);
      formData.append("takenAt", takenAt);
      formData.append("credit", credit);
      formData.append("image", imageFile);

      const res = await apiUpload<{ photo: PhotoEssayItem }>("/photos", formData, "POST");
      if (res.data?.photo) {
        setPhotos((prev) => [res.data!.photo, ...prev]);
        setTitle("");
        setTitleRu("");
        setCaption("");
        setCaptionRu("");
        setVenue("");
        setTakenAt("");
        setCredit("");
        setImageFile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/photos/${id}`, { method: "DELETE" });
      setPhotos((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-4 border border-border bg-surface p-5 xl:col-span-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedInput
            label={tAdmin("titleEn")}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            translateFrom={{
              sourceText: titleRu,
              sourceLang: "ru",
              targetLang: "en",
              onTranslated: setTitle,
            }}
          />
          <SharedInput
            label={tAdmin("titleRu")}
            value={titleRu}
            onChange={(e) => setTitleRu(e.target.value)}
            translateFrom={{
              sourceText: title,
              sourceLang: "en",
              targetLang: "ru",
              onTranslated: setTitleRu,
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedSelect
            label={tAdmin("sport")}
            value={sport}
            onChange={setSport}
            options={SPORT_OPTIONS}
          />
          <SharedInput
            label={tAdmin("venue")}
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="text-xs"
          />
          <SharedInput
            label={tAdmin("takenAt")}
            required
            value={takenAt}
            onChange={(e) => setTakenAt(e.target.value)}
            className="text-xs"
          />
          <SharedInput
            label={tAdmin("credit")}
            required
            value={credit}
            onChange={(e) => setCredit(e.target.value)}
            className="text-xs"
          />
        </div>

        <SharedTextarea
          label={tAdmin("captionEn")}
          required
          rows={2}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          translateFrom={{
            sourceText: captionRu,
            sourceLang: "ru",
            targetLang: "en",
            onTranslated: setCaption,
          }}
        />

        <SharedTextarea
          label={tAdmin("captionRu")}
          rows={2}
          value={captionRu}
          onChange={(e) => setCaptionRu(e.target.value)}
          translateFrom={{
            sourceText: caption,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setCaptionRu,
          }}
        />

        <FileDropZone
          label={tAdmin("dropZone")}
          accept="image/jpeg,image/png,image/webp,image/gif"
          selectedName={imageFile?.name}
          onFilesSelected={(files) => setImageFile(files[0] ?? null)}
        />

