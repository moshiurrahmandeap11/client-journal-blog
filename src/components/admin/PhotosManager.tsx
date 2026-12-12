"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Trash2, X } from "lucide-react";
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
        void queryClient.invalidateQueries({ queryKey: queryKeys.photos });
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
      void queryClient.invalidateQueries({ queryKey: queryKeys.photos });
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

        <FileDropZone
          label={tAdmin("dropZone")}
          accept="image/jpeg,image/png,image/webp,image/gif"
          selectedName={imageFile?.name}
          onFilesSelected={(files) => setImageFile(files[0] ?? null)}
        />

        {imagePreviewUrl && (
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-background">
            <button
              type="button"
              onClick={() =>
                setPreviewItem({
                  kind: "image",
                  src: imagePreviewUrl,
                  title: imageFile?.name || title || "Photo preview",
                })
              }
              aria-label="Preview photo"
              className="h-full w-full cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreviewUrl}
                alt={imageFile?.name || "Preview"}
                className="h-full w-full object-cover"
              />
            </button>
            <button
              type="button"
              onClick={() => setImageFile(null)}
              aria-label={tAdmin("deleteImage")}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {error && (
          <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !imageFile}
          className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? tAdmin("uploading") : tAdmin("uploadPhoto")}
        </button>
      </form>

      <div className="border border-border bg-surface p-5 xl:col-span-7">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg text-foreground">{tAdmin("navPhotos")}</h2>
          <span className="font-mono text-xs text-muted">{photos.length}</span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {photos.map((photo) => (
            <div key={photo.id} className="border border-border bg-background">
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
                <button
                  type="button"
                  aria-label={tAdmin("deleteImage")}
                  onClick={() => void handleDelete(photo.id)}
                  className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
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
