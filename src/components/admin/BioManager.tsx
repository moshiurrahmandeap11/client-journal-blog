"use client";

import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useState } from "react";
import { SharedInput, SharedTextarea } from "@/components/shared";
import { apiFetch } from "@/lib/api";
import { JournalistBioItem } from "@/types/journal";

export function BioManager() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const [name, setName] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [roleTitleRu, setRoleTitleRu] = useState("");
  const [bio, setBio] = useState("");
  const [bioRu, setBioRu] = useState("");
  const [beats, setBeats] = useState("");
  const [credentials, setCredentials] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    apiFetch<{ bio: JournalistBioItem | null }>("/bio", { method: "GET" })
      .then((res) => {
        const data = res.data?.bio;
        if (!data) return;
        setName(data.name);
        setNameRu(data.nameRu ?? "");
        setRoleTitle(data.roleTitle);
        setRoleTitleRu(data.roleTitleRu ?? "");
        setBio(data.bio);
        setBioRu(data.bioRu ?? "");
        setBeats(data.beats.join(", "));
        setCredentials(data.credentials.join(", "));
        setEmail(data.email);
      })
      .catch(() => undefined);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback("");
    setSaving(true);

    try {
      await apiFetch("/bio", {
        method: "PUT",
        body: JSON.stringify({
          name,
          nameRu: nameRu.trim() || undefined,
          roleTitle,
          roleTitleRu: roleTitleRu.trim() || undefined,
          bio,
          bioRu: bioRu.trim() || undefined,
          beats: beats.split(",").map((s) => s.trim()).filter(Boolean),
          credentials: credentials.split(",").map((s) => s.trim()).filter(Boolean),
          email,
        }),
      });
      setFeedback(tAdmin("saved"));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSaving(false);
    }
  };

