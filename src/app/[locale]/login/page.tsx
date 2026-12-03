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
