"use client";

import {
  ArrowUpRight,
  FileText,
  KeyRound,
  LogOut,
  MonitorSmartphone,
  Shield,
  User,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useState } from "react";
import { AvatarUploadCard } from "@/components/AvatarUploadCard";
import { BrandMark } from "@/components/BrandMark";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PdfPreviewModal, SharedInput } from "@/components/shared";
import { canAccessAdminPanel, useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { useMyTeamApplicationsQuery } from "@/lib/queries";
import { TeamApplicationStatus } from "@/types/journal";

type DashboardTab = "profile" | "applications" | "security" | "sessions";

const VALID_DASHBOARD_TABS: DashboardTab[] = [
  "profile",
  "applications",
  "security",
  "sessions",
];

const DASHBOARD_TAB_STORAGE_KEY = "stnn_user_dashboard_tab";

const STATUS_BADGE_STYLES: Record<TeamApplicationStatus, string> = {
  PENDING: "border-amber-500/40 bg-amber-500/10 text-amber-400",
  REVIEWED: "border-sky-500/40 bg-sky-500/10 text-sky-400",
  CONFIRMED:
    "border-[#6D9400]/50 bg-[#6D9400]/15 text-[#6D9400] dark:border-[#C8FF00]/50 dark:bg-[#C8FF00]/15 dark:text-[#C8FF00]",
  REJECTED: "border-press/40 bg-press/10 text-press",
};

interface SessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  expiresAt: string;
  createdAt: string;
}

function getInitialDashboardTab(): DashboardTab {
  if (typeof window === "undefined") return "profile";
  const urlTab = new URLSearchParams(window.location.search).get("tab") as DashboardTab | null;
  if (urlTab && VALID_DASHBOARD_TABS.includes(urlTab)) return urlTab;
  try {
    const saved = window.sessionStorage.getItem(DASHBOARD_TAB_STORAGE_KEY) as DashboardTab | null;
    if (saved && VALID_DASHBOARD_TABS.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return "profile";
}

export default function UserDashboardPage() {
  const t = useTranslations("dashboard");
  const tNav = useTranslations("nav");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");

  const { user, isLoading, setUser, logout } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<DashboardTab>(getInitialDashboardTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [updating, setUpdating] = useState(false);

  const { data: myApplications = [], isLoading: appsLoading } =
    useMyTeamApplicationsQuery(Boolean(user));
  const [previewPdf, setPreviewPdf] = useState<{ id: string; fileName: string } | null>(null);

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    try {
      window.sessionStorage.setItem(DASHBOARD_TAB_STORAGE_KEY, tab);
    } catch {
      // Ignore storage access errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  };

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

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-mono text-xs text-muted">
        {tCommon("loading")}
      </div>
    );
  }

  const navItems: Array<{ key: DashboardTab; label: string; icon: typeof User }> = [
    { key: "profile", label: t("tabProfile"), icon: User },
    { key: "applications", label: t("tabApplications"), icon: FileText },
    { key: "security", label: t("tabSecurity"), icon: KeyRound },
    { key: "sessions", label: t("tabSessions"), icon: MonitorSmartphone },
  ];

  const activeTitle =
    navItems.find((item) => item.key === activeTab)?.label ?? t("tabProfile");

  const sidebarNav = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex h-10 items-center justify-between border-b border-border pb-3">
          <Link href="/">
            <BrandMark />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border lg:hidden cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="mt-5 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  selectTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`flex items-center justify-between rounded-full px-4 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-background"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </span>
                {item.key === "applications" && myApplications.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      isActive
                        ? "bg-background/20 text-accent-foreground"
                        : "bg-background text-muted"
                    }`}
                  >
                    {myApplications.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-1.5 border-t border-border pt-4">
        {canAccessAdminPanel(user) && (
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-full border border-border bg-background px-4 py-2 font-mono text-xs text-foreground transition-opacity hover:opacity-80"
          >
            <span className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{tNav("admin")}</span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        )}
        <Link
          href="/"
          className="flex items-center justify-between rounded-full border border-border bg-background px-4 py-2 font-mono text-xs text-foreground transition-opacity hover:opacity-80"
        >
          <span>{tAdmin("viewSite")}</span>
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-full px-4 py-2 text-left font-mono text-xs text-press transition-colors hover:bg-background cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{tNav("logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 border-r border-border bg-surface lg:block">
        {sidebarNav}
      </aside>

      <div
        aria-hidden={!sidebarOpen}
        className={`fixed inset-0 z-50 flex lg:hidden ${
          sidebarOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div
          onClick={() => setSidebarOpen(false)}
          className={`absolute inset-0 bg-foreground/25 backdrop-blur-sm transition-opacity duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`relative h-full w-[90%] max-w-xs origin-left border-r border-foreground/15 bg-surface/92 backdrop-blur-xl transition-[transform,border-radius,opacity] ${
            sidebarOpen
              ? "translate-x-0 scale-x-100 rounded-r-2xl opacity-100 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "-translate-x-full scale-x-95 rounded-r-[48px] opacity-90 duration-400 ease-[cubic-bezier(0.4,0,0.2,1)]"
          }`}
        >
          {sidebarNav}
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Menu"
              aria-expanded={sidebarOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-transform duration-200 active:scale-95 lg:hidden cursor-pointer"
            >
              <span className="relative flex h-3.5 w-4 flex-col justify-between">
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sidebarOpen ? "translate-y-[6px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-200 ease-out ${
                    sidebarOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    sidebarOpen ? "-translate-y-[6px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
            <h1 className="font-serif text-xl text-foreground">{activeTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => selectTab("profile")}
              aria-label={user.name}
              className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full transition-opacity hover:opacity-80 cursor-pointer"
            >
              {user.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-foreground" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6">
          {activeTab === "profile" && (
            <div className="max-w-lg border border-border bg-surface p-6">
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
                  <dd className="font-mono text-xs text-accent">{user.role}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="font-mono text-xs text-muted">{t("statusLabel")}</dt>
                  <dd className="font-mono text-xs text-foreground">{user.status}</dd>
                </div>
              </dl>
            </div>
          )}

          {activeTab === "applications" && (
            <div className="max-w-4xl border border-border bg-surface p-6">
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-xl text-foreground">
                  {t("applicationsHeading")}
                </h2>
                <span className="font-mono text-xs text-muted">
                  {myApplications.length}
                </span>
              </div>

              {appsLoading ? (
                <p className="py-4 font-mono text-xs text-muted">
                  {tCommon("loading")}
                </p>
              ) : myApplications.length === 0 ? (
                <p className="py-4 font-mono text-xs text-muted">
                  {t("noApplications")}
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {myApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewPdf({ id: app.id, fileName: app.cvFileName })
                          }
                          className="inline-flex items-center gap-2 font-mono text-sm font-medium text-foreground hover:text-[#6D9400] hover:underline underline-offset-4 dark:hover:text-[#C8FF00] cursor-pointer"
                        >
                          <FileText className="h-4 w-4 shrink-0 text-muted" />
                          <span className="truncate">{app.cvFileName}</span>
                        </button>
                        <p className="mt-1 font-mono text-[11px] text-muted">
                          {t("submittedAtLabel")}:{" "}
                          {new Date(app.createdAt).toLocaleDateString()}
                          {app.reviewedAt && (
                            <>
                              {" "}
                              • {t("reviewedAtLabel")}:{" "}
                              {new Date(app.reviewedAt).toLocaleDateString()}
                            </>
                          )}
                        </p>
                        {app.adminNote && (
                          <p className="mt-1.5 text-xs text-muted">
                            {app.adminNote}
                          </p>
                        )}
                      </div>

                      <span
                        className={`shrink-0 rounded border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                          STATUS_BADGE_STYLES[app.status]
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "security" && (
            <div className="max-w-xl border border-border bg-surface p-6">
              <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
                {t("securityHeading")}
              </h2>
              <form
                onSubmit={handlePasswordChange}
                className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <SharedInput
                  label={t("currentPassword")}
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />

                <SharedInput
                  label={t("newPassword")}
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />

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
          )}

          {activeTab === "sessions" && (
            <div className="max-w-4xl border border-border bg-surface p-6">
              <h2 className="border-b border-border pb-3 font-serif text-xl text-foreground">
                {t("sessionsHeading")}
              </h2>
              {sessions.length === 0 ? (
                <p className="mt-4 font-mono text-xs text-muted">
                  {t("noSessions")}
                </p>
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
                        {t("expiresLabel")}:{" "}
                        {new Date(session.expiresAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {previewPdf && (
        <PdfPreviewModal
          applicationId={previewPdf.id}
          fileName={previewPdf.fileName}
          onClose={() => setPreviewPdf(null)}
        />
      )}
    </div>
  );
}
