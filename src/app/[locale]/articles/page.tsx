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

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "MATCH_REPORT", "TACTICAL", "PROFILE", "COLUMN"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  {cat === "ALL" ? t("allCategories") : t(`categories.${cat}`)}
                </button>
              )
            )}
          </div>
        </div>

        {loading ? (
          <p className="mt-10 font-mono text-xs text-muted">{tCommon("loading")}</p>
        ) : filtered.length === 0 ? (
          <p className="mt-10 font-mono text-xs text-muted">{t("emptyItems")}</p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.slug}`}
                className="flex flex-col justify-between border border-border bg-surface p-5 transition-opacity hover:opacity-85"
              >
                <div>
                  {article.coverImage && (
                    <div className="mb-4 overflow-hidden border border-border bg-background">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.coverImage}
                        alt={getText(article.title, article.titleRu)}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="font-mono text-[10px] text-accent">
                    {t(`sports.${article.sport}`)} • {t(`categories.${article.category}`)}
                  </p>
                  <h2 className="mt-2 font-serif text-xl leading-snug text-foreground">
                    {getText(article.title, article.titleRu)}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {getText(article.summary, article.summaryRu)}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-3 font-mono text-[11px] text-muted">
                  <span>{article.dateline}</span>
                  <span>
                    {article.readMinutes} {t("minRead")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
