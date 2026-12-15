"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { SportFilter } from "@/components/journal/MediaModals";
import { InfiniteScrollTrigger, SharedSelect } from "@/components/shared";
import { Link } from "@/i18n/navigation";
import { getCategoryLabel, useCategoriesQuery, useInfiniteArticlesQuery } from "@/lib/queries";

function ArticlesPageInner({ initialSport }: { initialSport: SportFilter }) {
  const locale = useLocale();
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const [sportFilter, setSportFilter] = useState<SportFilter>(initialSport);
  const {
    data,
    isLoading: loading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteArticlesQuery(sportFilter, 10);
  const { data: categories = [] } = useCategoriesQuery();
  const sportCategories = useMemo(
    () => categories.filter((c) => c.type === "SPORT"),
    [categories]
  );
  const filtered = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data]
  );

  const sportOptions = useMemo(() => {
    const base: Array<{ value: SportFilter; label: string }> = [
      { value: "ALL", label: t("sports.ALL") },
    ];
    if (sportCategories.length > 0) {
      return [
        ...base,
        ...sportCategories.map((c) => ({
          value: c.slug,
          label: isRu ? c.nameRu || c.name : c.name,
        })),
      ];
    }
    return [
      ...base,
      ...(["FOOTBALL", "TENNIS", "BASKETBALL", "ATHLETICS"] as const).map(
        (sportKey) => ({
          value: sportKey as SportFilter,
          label: t(`sports.${sportKey}`),
        })
      ),
    ];
  }, [sportCategories, isRu, t]);

  const getText = (en: string, ru: string | null) => (isRu && ru ? ru : en);

  return (
    <section className="py-10 sm:py-16">
      <div className="mx-auto w-11/12 md:w-9/12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <h1 className="font-serif text-3xl text-foreground sm:text-5xl">
            {tNav("articles")}
          </h1>

          <SharedSelect<SportFilter>
            value={sportFilter}
            onChange={setSportFilter}
            options={sportOptions}
            containerClassName="w-44 sm:w-48"
            className="h-10 rounded-xl bg-surface px-3.5 text-xs sm:text-sm"
          />
        </div>

        {loading ? (
          <p className="mt-10 font-mono text-xs text-muted">{tCommon("loading")}</p>
        ) : filtered.length === 0 ? (
          <p className="mt-10 font-mono text-xs text-muted">{t("emptyItems")}</p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <Link
                key={article.id}
                href={`/articles/${article.slug}`}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 transition-opacity hover:opacity-85"
              >
                <div>
                  {article.coverImage && (
                    <div className="mb-4 overflow-hidden rounded-xl border border-border bg-background">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={article.coverImage}
                        alt={getText(article.title, article.titleRu)}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>
                  )}
                  <p className="font-mono text-[10px] text-accent">
                    {getCategoryLabel(categories, article.sport, locale)} •{" "}
                    {getCategoryLabel(categories, article.category, locale)}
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
          <InfiniteScrollTrigger
            hasMore={Boolean(hasNextPage)}
            isLoadingMore={isFetchingNextPage}
            onLoadMore={() => {
              if (hasNextPage && !isFetchingNextPage) fetchNextPage();
            }}
            loadingLabel={tCommon("loading")}
          />
          </>
        )}
      </div>
    </section>
  );
}

function ArticlesPageWithSearch() {
  const searchParams = useSearchParams();
  const urlSport = searchParams.get("sport")?.trim() || "ALL";
  return <ArticlesPageInner key={urlSport} initialSport={urlSport} />;
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={null}>
      <ArticlesPageWithSearch />
    </Suspense>
  );
}
