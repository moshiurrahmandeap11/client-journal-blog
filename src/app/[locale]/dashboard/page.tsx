"use client";

import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useState } from "react";
import { AvatarUploadCard } from "@/components/AvatarUploadCard";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";

interface SessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
  createdAt: string;
}

export default function UserDashboardPage() {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const { user, isLoading, setUser } = useAuth();
  const router = useRouter();

  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
