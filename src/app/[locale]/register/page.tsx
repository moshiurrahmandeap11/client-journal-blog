"use client";

import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { AuthUser, useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const { setUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await apiFetch<{ user: AuthUser }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, username, email, password }),
      });

      setUser(res.data?.user ?? null);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-14 sm:py-20">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="mx-auto max-w-md border border-border bg-surface p-6 sm:p-8">
          <h1 className="font-serif text-3xl text-foreground">{t("registerTitle")}</h1>
          <p className="mt-2 font-sans text-sm text-muted">{t("registerSubtitle")}</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("nameLabel")}</span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("usernameLabel")}</span>
              <input
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("emailLabel")}</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("passwordLabel")}</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            {error && (
              <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-11 rounded-full bg-accent px-5 font-mono text-xs tracking-wide text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t("submitting") : t("registerButton")}
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-4 font-sans text-xs text-muted">
            {t("hasAccount")}{" "}
            <Link href="/login" className="text-accent underline underline-offset-4">
              {t("goLogin")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
