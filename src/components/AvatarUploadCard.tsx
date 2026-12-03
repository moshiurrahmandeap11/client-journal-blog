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
