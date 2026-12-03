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

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-2xl flex-col gap-4 border border-border bg-surface p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SharedInput
          label={`${tAdmin("bioName")} (EN)`}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          translateFrom={{
            sourceText: nameRu,
            sourceLang: "ru",
            targetLang: "en",
            onTranslated: setName,
          }}
        />
        <SharedInput
          label={`${tAdmin("bioName")} (RU)`}
          value={nameRu}
          onChange={(e) => setNameRu(e.target.value)}
          translateFrom={{
            sourceText: name,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setNameRu,
          }}
        />
        <SharedInput
          label={`${tAdmin("bioRole")} (EN)`}
          required
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          translateFrom={{
            sourceText: roleTitleRu,
            sourceLang: "ru",
            targetLang: "en",
            onTranslated: setRoleTitle,
          }}
        />
        <SharedInput
          label={`${tAdmin("bioRole")} (RU)`}
          value={roleTitleRu}
          onChange={(e) => setRoleTitleRu(e.target.value)}
          translateFrom={{
            sourceText: roleTitle,
            sourceLang: "en",
            targetLang: "ru",
            onTranslated: setRoleTitleRu,
          }}
        />
      </div>

      <SharedTextarea
        label={`${tAdmin("bioText")} (EN)`}
        required
        rows={3}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        translateFrom={{
          sourceText: bioRu,
          sourceLang: "ru",
          targetLang: "en",
          onTranslated: setBio,
        }}
      />

      <SharedTextarea
        label={`${tAdmin("bioText")} (RU)`}
        rows={3}
        value={bioRu}
        onChange={(e) => setBioRu(e.target.value)}
        translateFrom={{
          sourceText: bio,
          sourceLang: "en",
          targetLang: "ru",
          onTranslated: setBioRu,
        }}
      />

      <SharedInput
        label={tAdmin("bioBeats")}
        required
        value={beats}
        onChange={(e) => setBeats(e.target.value)}
      />

      <SharedInput
        label={tAdmin("bioCredentials")}
        required
        value={credentials}
        onChange={(e) => setCredentials(e.target.value)}
      />

      <SharedInput
        label={tAdmin("bioEmail")}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {feedback && (
        <p className="border border-accent bg-background px-3 py-2 font-mono text-xs text-accent">
          {feedback}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {saving ? tAdmin("saving") : tAdmin("saveBio")}
        </button>
      </div>
    </form>
  );
}
