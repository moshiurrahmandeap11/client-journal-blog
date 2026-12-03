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

