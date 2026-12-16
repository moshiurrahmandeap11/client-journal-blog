"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Trash2, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  MediaPreviewModal,
  PreviewMediaItem,
  SharedInput,
  SharedSelect,
  SharedTextarea,
} from "@/components/shared";
import { apiFetch, apiUpload } from "@/lib/api";
import { queryKeys, useCategoriesQuery } from "@/lib/queries";
import { normalizeRichTextHtml } from "@/lib/richText";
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
  const queryClient = useQueryClient();
  const locale = useLocale();
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const { data: sportCategories = [] } = useCategoriesQuery("SPORT");
  const { data: articleCategories = [] } = useCategoriesQuery("ARTICLE");

  const sportOptions = useMemo(
    () =>
      sportCategories.length > 0
        ? sportCategories.map((c) => ({
            value: c.slug,
            label: locale === "ru" ? c.nameRu || c.name : c.name,
          }))
        : SPORT_OPTIONS,
    [sportCategories, locale]
  );

  const categoryOptions = useMemo(
    () =>
      articleCategories.length > 0
        ? articleCategories.map((c) => ({
            value: c.slug,
            label: locale === "ru" ? c.nameRu || c.name : c.name,
          }))
        : ARTICLE_CATEGORY_OPTIONS,
    [articleCategories, locale]
  );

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
      formData.append("content", normalizeRichTextHtml(content));
      if (stripHtml(contentRu).length > 0) {
        formData.append("contentRu", normalizeRichTextHtml(contentRu));
      }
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
        void queryClient.invalidateQueries({ queryKey: queryKeys.articles });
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
      void queryClient.invalidateQueries({ queryKey: queryKeys.articles });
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
            options={sportOptions}
          />

          <SharedSelect
            label={tAdmin("category")}
            value={category}
            onChange={setCategory}
            options={categoryOptions}
          />

          <SharedInput
            label={tAdmin("dateline")}
            required
            placeholder="London · Matchday 4"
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

        <RichTextEditor
          label={tAdmin("contentEn")}
          value={content}
          onChange={setContent}
          translateFrom={{
            sourceText: contentRu,
            sourceLang: "ru",
            targetLang: "en",
            format: "html",
            onTranslated: setContent,
          }}
        />

        <RichTextEditor
          label={tAdmin("contentRu")}
          value={contentRu}
          onChange={setContentRu}
          translateFrom={{
            sourceText: content,
            sourceLang: "en",
            targetLang: "ru",
            format: "html",
            onTranslated: setContentRu,
          }}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs text-muted">{tAdmin("thumbnailLabel")}</span>
            <FileDropZone
              label={tAdmin("dropSingleImage")}
              accept="image/jpeg,image/png,image/webp,image/gif"
              selectedName={thumbnailFile?.name}
              onFilesSelected={(files) => setThumbnailFile(files[0] ?? null)}
            />
            {thumbnailPreview && (
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-background">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: "image",
                      src: thumbnailPreview,
                      title: thumbnailFile?.name || title || "Thumbnail",
                    })
                  }
                  aria-label="Preview thumbnail"
                  className="h-full w-full cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailPreview}
                    alt={thumbnailFile?.name || "Thumbnail"}
                    className="h-full w-full object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setThumbnailFile(null)}
                  aria-label={tAdmin("deleteImage")}
                  className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs text-muted">{tAdmin("extraImagesLabel")}</span>
            <FileDropZone
              label={tAdmin("dropExtraImages")}
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onFilesSelected={(files) =>
                setExtraFiles((prev) => [...prev, ...files.filter((f) => f.type.startsWith("image/"))].slice(0, 10))
              }
            />
            {extraPreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {extraPreviews.map((item, idx) => (
                  <div
                    key={`${item.file.name}-${idx}`}
                    className="relative aspect-square overflow-hidden border border-border bg-background"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewItem({
                          kind: "image",
                          src: item.url,
                          title: item.file.name,
                        })
                      }
                      aria-label={`Preview ${item.file.name}`}
                      className="h-full w-full cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={item.file.name}
                        className="h-full w-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExtraFiles((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={tAdmin("deleteImage")}
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-background/90 text-press cursor-pointer"
                    >
                      <X className="h-3 w-3" strokeWidth={1.5} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 font-mono text-xs text-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="accent-accent"
          />
          <span>{tAdmin("featured")}</span>
        </label>

        {error && (
          <p className="border border-press bg-background px-3 py-2 font-mono text-xs text-press">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-full bg-accent px-5 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {submitting ? tAdmin("saving") : tAdmin("publishArticle")}
        </button>
      </form>

      <div className="flex flex-col gap-3 border border-border bg-surface p-5 xl:col-span-5">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg text-foreground">{tAdmin("navArticles")}</h2>
          <span className="font-mono text-xs text-muted">{articles.length}</span>
        </div>

        <div className="divide-y divide-border">
          {articles.map((article) => (
            <div key={article.id} className="flex items-start justify-between gap-4 py-3">
              <div className="flex min-w-0 items-start gap-3">
                {article.coverImage && (
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewItem({
                        kind: "image",
                        src: article.coverImage!,
                        title: article.title,
                        subtitle: `${article.sport} • ${article.category}`,
                      })
                    }
                    aria-label={`Preview ${article.title}`}
                    className="h-12 w-16 shrink-0 overflow-hidden border border-border cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={article.coverImage}
                      alt={article.title}
                      className="h-full w-full object-cover"
                    />
                  </button>
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-accent">
                    {article.sport} • {article.category}
                  </p>
                  <p className="mt-1 truncate font-serif text-base text-foreground">
                    {article.title}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
                    {article.dateline}
                    {article.extraImages?.length > 0 ? ` • +${article.extraImages.length}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={tAdmin("deleteImage")}
                onClick={() => void handleDelete(article.id)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-press transition-opacity hover:opacity-80 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <MediaPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
