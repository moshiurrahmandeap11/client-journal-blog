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
