"use client";

import { useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { AuthUser, useAuth } from "@/context/AuthContext";
import { Link, useRouter } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";

export default function LoginPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const { setUser } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await apiFetch<{ user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });

      const loggedUser = res.data?.user ?? null;
      setUser(loggedUser);

      if (loggedUser?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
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
          <h1 className="font-serif text-3xl text-foreground">{t("loginTitle")}</h1>
          <p className="mt-2 font-sans text-sm text-muted">{t("loginSubtitle")}</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("identifierLabel")}</span>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-muted">{t("passwordLabel")}</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10 border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-accent"
              />
            </label>

            {error && (
              <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
                {error}
