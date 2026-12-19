"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { queryKeys, useCategoriesQuery } from "@/lib/queries";
import { PhotoEssayItem, SPORT_OPTIONS, SportType } from "@/types/journal";
import { FileDropZone } from "./FileDropZone";

export function PhotosManager() {
  const queryClient = useQueryClient();
  const locale = useLocale();
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const sportOptions = useMemo(
    () =>
      sportCategories.length > 0
        ? sportCategories.map((c) => ({
            value: c.slug,
            label: locale === "ru" ? c.nameRu || c.name : c.name,
          }))
        : SPORT_OPTIONS,
    [sportCategories, locale]
  );
  const [photos, setPhotos] = useState<PhotoEssayItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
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
  const [successMessage, setSuccessMessage] = useState("");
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

  const resetForm = () => {
    setEditingId(null);
    setExistingImageUrl(null);
    setTitle("");
    setTitleRu("");
    setCaption("");
    setCaptionRu("");
    setVenue("");
    setTakenAt("");
    setCredit("");
    setImageFile(null);
  };

  const startEdit = (photo: PhotoEssayItem) => {
    setEditingId(photo.id);
    setExistingImageUrl(photo.imageUrl);
    setTitle(photo.title);
    setTitleRu(photo.titleRu ?? "");
    setCaption(photo.caption);
    setCaptionRu(photo.captionRu ?? "");
    setSport(photo.sport);
    setVenue(photo.venue);
    setTakenAt(photo.takenAt);
    setCredit(photo.credit);
    setImageFile(null);
    setError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId && !imageFile) return;

    setError("");
    setSuccessMessage("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (editingId) {
        formData.append("titleRu", titleRu.trim());
      } else if (titleRu.trim()) {
        formData.append("titleRu", titleRu.trim());
      }
      formData.append("caption", caption);
      if (editingId) {
        formData.append("captionRu", captionRu.trim());
      } else if (captionRu.trim()) {
        formData.append("captionRu", captionRu.trim());
      }
      formData.append("sport", sport);
      formData.append("venue", venue);
      formData.append("takenAt", takenAt);
      formData.append("credit", credit);
      if (imageFile) {
        formData.append("image", imageFile);
      }

      if (editingId) {
        const res = await apiUpload<{ photo: PhotoEssayItem }>(
          `/photos/${editingId}`,
          formData,
          "PATCH"
        );
        if (res.data?.photo) {
          setPhotos((prev) =>
            prev.map((item) => (item.id === editingId ? res.data!.photo : item))
          );
          void queryClient.invalidateQueries({ queryKey: queryKeys.photos });
          resetForm();
          setSuccessMessage(tAdmin("photoUpdated"));
        }
      } else {
        const res = await apiUpload<{ photo: PhotoEssayItem }>(
          "/photos",
          formData,
          "POST"
        );
        if (res.data?.photo) {
          setPhotos((prev) => [res.data!.photo, ...prev]);
          void queryClient.invalidateQueries({ queryKey: queryKeys.photos });
          resetForm();
        }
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
      if (editingId === id) {
        resetForm();
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.photos });
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    }
  };

  const displayedImagePreview = imagePreviewUrl ?? existingImageUrl;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 border border-border bg-surface p-5 xl:col-span-5"
      >
        {editingId && (
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <span className="font-mono text-xs text-accent">
              {tAdmin("editingPhoto")}
            </span>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:text-foreground cursor-pointer"
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
              <span>{tAdmin("cancel")}</span>
            </button>
          </div>
        )}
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
            options={sportOptions}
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

        <div className="flex flex-col gap-1.5">
          <FileDropZone
            label={tAdmin("dropZone")}
            accept="image/jpeg,image/png,image/webp,image/gif"
            selectedName={imageFile?.name}
            onFilesSelected={(files) => setImageFile(files[0] ?? null)}
          />
          {editingId && (
            <span className="font-mono text-[10px] text-muted">
              {tAdmin("keepCurrentMediaHint")}
            </span>
          )}
        </div>

        {displayedImagePreview && (
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-background">
            <button
              type="button"
              onClick={() =>
                setPreviewItem({
                  kind: "image",
                  src: displayedImagePreview,
                  title: imageFile?.name || title || "Photo preview",
                })
              }
              aria-label="Preview photo"
              className="h-full w-full cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayedImagePreview}
                alt={imageFile?.name || title || "Preview"}
                className="h-full w-full object-cover"
              />
            </button>
            {imageFile && (
              <button
                type="button"
                onClick={() => setImageFile(null)}
                aria-label={tAdmin("deleteImage")}
                className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        )}

        {error && (
          <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
            {error}
          </p>
        )}

        {successMessage && (
          <p className="border border-accent bg-background px-3 py-2 font-mono text-xs text-accent">
            {successMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={submitting || (!editingId && !imageFile)}
            className="h-10 flex-1 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? editingId
                ? tAdmin("saving")
                : tAdmin("uploading")
              : editingId
                ? tAdmin("updatePhoto")
                : tAdmin("uploadPhoto")}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="h-10 rounded-full border border-border bg-background px-5 font-mono text-xs text-foreground transition-colors hover:border-accent cursor-pointer"
            >
              {tAdmin("cancel")}
            </button>
          )}
        </div>
      </form>

      <div className="border border-border bg-surface p-5 xl:col-span-7">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg text-foreground">{tAdmin("navPhotos")}</h2>
          <span className="font-mono text-xs text-muted">{photos.length}</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className={`border bg-background transition-colors ${
                editingId === photo.id ? "border-accent" : "border-border"
              }`}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: "image",
                      src: photo.imageUrl,
                      title: photo.title,
                      subtitle: `${photo.sport} • ${photo.venue}`,
                    })
                  }
                  aria-label={`Preview ${photo.title}`}
                  className="h-full w-full cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="absolute top-2 right-2 z-10 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={tAdmin("edit")}
                    title={tAdmin("edit")}
                    onClick={() => startEdit(photo)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-foreground transition-colors hover:text-accent cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    aria-label={tAdmin("deleteImage")}
                    title={tAdmin("deleteImage")}
                    onClick={() => void handleDelete(photo.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <p className="font-mono text-[10px] text-accent">
                  {photo.sport} • {photo.venue}
                </p>
                <p className="mt-1 truncate font-serif text-sm text-foreground">
                  {photo.title}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MediaPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
