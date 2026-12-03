"use client";

import { Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import {
  ARTICLE_CATEGORY_OPTIONS,
  ArticleCategory,
  ArticleItem,
  SPORT_OPTIONS,
  SportType,
} from "@/types/journal";
import { FileDropZone } from "./FileDropZone";
import { RichTextEditor } from "./RichTextEditor";

const stripHtml = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim();

export function ArticlesManager() {
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");

  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [title, setTitle] = useState("");
  const [titleRu, setTitleRu] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryRu, setSummaryRu] = useState("");
  const [content, setContent] = useState("");
  const [contentRu, setContentRu] = useState("");
  const [sport, setSport] = useState<SportType>("FOOTBALL");
  const [category, setCategory] = useState<ArticleCategory>("MATCH_REPORT");
  const [dateline, setDateline] = useState("");
  const [readMinutes, setReadMinutes] = useState("4");
  const [featured, setFeatured] = useState(false);

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [previewItem, setPreviewItem] = useState<PreviewMediaItem | null>(null);

  useEffect(() => {
    apiFetch<{ articles: ArticleItem[] }>("/articles", { method: "GET" })
      .then((res) => setArticles(res.data?.articles ?? []))
      .catch(() => undefined);
  }, []);

  const thumbnailPreview = useMemo(
    () => (thumbnailFile ? URL.createObjectURL(thumbnailFile) : null),
    [thumbnailFile]
  );

  const extraPreviews = useMemo(
    () => extraFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [extraFiles]
  );

  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
  }, [thumbnailPreview]);

  useEffect(() => {
    return () => {
      extraPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [extraPreviews]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (stripHtml(content).length < 20) {
      setError("Article body must be at least 20 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title);
      if (titleRu.trim()) formData.append("titleRu", titleRu.trim());
      formData.append("summary", summary);
      if (summaryRu.trim()) formData.append("summaryRu", summaryRu.trim());
      formData.append("content", content);
      if (stripHtml(contentRu).length > 0) formData.append("contentRu", contentRu);
      formData.append("sport", sport);
      formData.append("category", category);
      formData.append("dateline", dateline);
      formData.append("readMinutes", readMinutes);
      formData.append("featured", String(featured));

      if (thumbnailFile) {
        formData.append("thumbnail", thumbnailFile);
      }
      extraFiles.forEach((file) => {
        formData.append("extraImages", file);
      });

      const res = await apiUpload<{ article: ArticleItem }>("/articles", formData, "POST");
      if (res.data?.article) {
        setArticles((prev) => [res.data!.article, ...prev]);
        setTitle("");
        setTitleRu("");
        setSummary("");
        setSummaryRu("");
        setContent("");
        setContentRu("");
        setDateline("");
        setThumbnailFile(null);
        setExtraFiles([]);
        setFeatured(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/articles/${id}`, { method: "DELETE" });
      setArticles((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : tCommon("errorGeneric"));
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="flex flex-col gap-4 border border-border bg-surface p-5 xl:col-span-7"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedInput
            label={tAdmin("titleEn")}
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            translateFrom={{
              sourceText: titleRu,
              sourceLang: "ru",
              targetLang: "en",
              onTranslated: setTitle,
            }}
          />
          <SharedInput
            label={tAdmin("titleRu")}
            value={titleRu}
            onChange={(e) => setTitleRu(e.target.value)}
            translateFrom={{
              sourceText: title,
              sourceLang: "en",
              targetLang: "ru",
              onTranslated: setTitleRu,
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <SharedSelect
            label={tAdmin("sport")}
            value={sport}
            onChange={setSport}
            options={SPORT_OPTIONS}
          />

          <SharedSelect
            label={tAdmin("category")}
            value={category}
            onChange={setCategory}
            options={ARTICLE_CATEGORY_OPTIONS}
          />

          <SharedInput
            label={tAdmin("dateline")}
            required
            value={dateline}
            onChange={(e) => setDateline(e.target.value)}
            className="text-xs"
          />

          <SharedInput
            label={tAdmin("readMinutes")}
            type="number"
            min={1}
            max={60}
            value={readMinutes}
            onChange={(e) => setReadMinutes(e.target.value)}
            className="text-xs"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedTextarea
            label={tAdmin("summaryEn")}
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            translateFrom={{
              sourceText: summaryRu,
              sourceLang: "ru",
              targetLang: "en",
              onTranslated: setSummary,
            }}
          />
          <SharedTextarea
            label={tAdmin("summaryRu")}
            rows={2}
            value={summaryRu}
            onChange={(e) => setSummaryRu(e.target.value)}
            translateFrom={{
              sourceText: summary,
              sourceLang: "en",
              targetLang: "ru",
              onTranslated: setSummaryRu,
            }}
          />
        </div>

