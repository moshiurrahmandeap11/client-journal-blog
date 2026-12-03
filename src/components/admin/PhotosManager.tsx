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

