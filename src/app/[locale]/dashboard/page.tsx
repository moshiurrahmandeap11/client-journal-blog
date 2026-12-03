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
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ sessions: SessionItem[] }>("/auth/sessions", { method: "GET" })
      .then((res) => setSessions(res.data?.sessions ?? []))
      .catch(() => setSessions([]));
  }, [user]);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setUpdating(true);

    try {
      await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setFeedback({ type: "ok", text: t("passwordUpdated") });
      setUser(null);
      router.replace("/login");
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : tCommon("errorGeneric"),
      });
    } finally {
      setUpdating(false);
    }
  };
