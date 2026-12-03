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

  if (isLoading || !user) {
    return (
      <section className="py-14">
        <div className="mx-auto w-11/12 md:w-9/12 font-mono text-xs text-muted">
          {tCommon("loading")}
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="border-b border-border pb-6">
          <p className="font-mono text-xs tracking-wider text-accent">{t("userLabel")}</p>
          <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
            {t("userTitle")}
          </h1>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="border border-border bg-surface p-6 lg:col-span-5">
            <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
              {t("profileHeading")}
            </h2>
            <AvatarUploadCard />
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="font-mono text-xs text-muted">{t("usernameLabel")}</dt>
                <dd className="font-mono text-xs text-foreground">@{user.username}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="font-mono text-xs text-muted">{t("emailLabel")}</dt>
                <dd className="text-foreground">{user.email}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-border pb-2">
                <dt className="font-mono text-xs text-muted">{t("roleLabel")}</dt>
                <dd className="font-mono text-xs uppercase text-accent">{user.role}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="font-mono text-xs text-muted">{t("statusLabel")}</dt>
                <dd className="font-mono text-xs text-foreground">{user.status}</dd>
              </div>
            </dl>
          </div>

          <div className="border border-border bg-surface p-6 lg:col-span-7">
            <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
              {t("securityHeading")}
            </h2>
            <form onSubmit={handlePasswordChange} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-xs text-muted">{t("currentPassword")}</span>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-mono text-xs text-muted">{t("newPassword")}</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
                />
              </label>

              {feedback && (
                <p
                  className={`sm:col-span-2 border px-3 py-2 font-mono text-xs ${
                    feedback.type === "err"
                      ? "border-press text-press"
                      : "border-accent text-accent"
                  }`}
                >
                  {feedback.text}
                </p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {t("updatePassword")}
                </button>
              </div>
            </form>
          </div>

          <div className="border border-border bg-surface p-6 lg:col-span-12">
            <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
              {t("sessionsHeading")}
            </h2>
            {sessions.length === 0 ? (
              <p className="mt-4 font-mono text-xs text-muted">{t("noSessions")}</p>
            ) : (
              <div className="mt-4 divide-y divide-border">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex flex-col justify-between gap-2 py-3 font-mono text-xs sm:flex-row sm:items-center"
                  >
                    <span className="text-foreground">
                      {t("ipLabel")}: {session.ipAddress || "—"}
                    </span>
                    <span className="truncate text-muted sm:max-w-md">
                      {t("agentLabel")}: {session.userAgent || "—"}
                    </span>
                    <span className="text-muted">
                      {t("expiresLabel")}: {new Date(session.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
