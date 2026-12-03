"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { SportFilter, SportFilterBar } from "@/components/journal/MediaModals";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { ArticleCategory, ArticleItem } from "@/types/journal";

type CategoryFilter = "ALL" | ArticleCategory;

export default function ArticlesPage() {
  const locale = useLocale();
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState<SportFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");

  useEffect(() => {
    apiFetch<{ articles: ArticleItem[] }>("/articles", { method: "GET" }, false)
      .then((res) => setArticles(res.data?.articles ?? []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = articles.filter((item) => {
    const sportOk = sportFilter === "ALL" || item.sport === sportFilter;
    const catOk = categoryFilter === "ALL" || item.category === categoryFilter;
    return sportOk && catOk;
  });

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);

  return (
    <section className="py-10 sm:py-16">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="border-b border-border pb-6">
          <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
            {tNav("articles")}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {t("articlesSubtitle")}
          </p>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <SportFilterBar value={sportFilter} onChange={setSportFilter} />

