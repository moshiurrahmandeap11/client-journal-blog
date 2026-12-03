"use client";

import { ArrowUpRight, Images, LogOut, Menu, Trash2, Upload, User, X } from "lucide-react";
import { useTranslations } from "next-intl";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AvatarUploadCard } from "@/components/AvatarUploadCard";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch, apiUpload } from "@/lib/api";

type AdminTab = "hero" | "profile";
type HeroSlotKey = "left" | "topRight" | "bottomLeft" | "bottomRight";

interface HeroImageItem {
  id: string;
  slot: HeroSlotKey;
  imageUrl: string;
  alt: string;
  order: number;
}

type HeroSlotsState = Record<HeroSlotKey, HeroImageItem[]>;

const EMPTY_SLOTS: HeroSlotsState = {
  left: [],
  topRight: [],
  bottomLeft: [],
  bottomRight: [],
};

interface SlotDropCardProps {
  slotKey: HeroSlotKey;
  title: string;
  items: HeroImageItem[];
  onUploaded: (slot: HeroSlotKey, added: HeroImageItem[]) => void;
  onDeleted: (slot: HeroSlotKey, id: string) => void;
}

function SlotDropCard({
  slotKey,
  title,
  items,
  onUploaded,
  onDeleted,
}: SlotDropCardProps) {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (files.length === 0) return;

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));

      const res = await apiUpload<{ images: HeroImageItem[] }>(
        `/hero/${slotKey}`,
        formData,
        "POST"
      );

      if (res.data?.images) {
        onUploaded(slotKey, res.data.images);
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

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files?.length) {
      void uploadFiles(e.dataTransfer.files);
    }
  };

  const handleDelete = async (id: string) => {
    setError("");
    setDeletingId(id);
    try {
      await apiFetch(`/hero/${id}`, { method: "DELETE" });
      onDeleted(slotKey, id);
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex flex-col border border-border bg-surface p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-serif text-lg text-foreground">{title}</h2>
