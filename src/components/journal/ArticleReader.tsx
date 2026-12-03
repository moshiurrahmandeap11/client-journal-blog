"use client";

import DOMPurify from "isomorphic-dompurify";
import { ArrowLeft } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { apiFetch } from "@/lib/api";
import { ArticleItem, PhotoEssayItem } from "@/types/journal";
import { CommentSection } from "./CommentSection";
import { PhotoLightboxModal } from "./MediaModals";

export function ArticleReader({ slug }: { slug: string }) {
  const locale = useLocale();
  const t = useTranslations("journal");
  const tCommon = useTranslations("common");
  const isRu = locale === "ru";

  const [article, setArticle] = useState<ArticleItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoomPhoto, setZoomPhoto] = useState<PhotoEssayItem | null>(null);

  useEffect(() => {
    if (!slug) return;
    apiFetch<{ article: ArticleItem }>(`/articles/${slug}`, { method: "GET" }, false)
      .then((res) => setArticle(res.data?.article ?? null))
      .catch(() => setArticle(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <section className="py-14">
        <div className="mx-auto w-11/12 md:w-9/12 font-mono text-xs text-muted">
          {tCommon("loading")}
        </div>
      </section>
    );
  }

  if (!article) {
    return (
      <section className="py-14">
        <div className="mx-auto w-11/12 md:w-9/12">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 font-mono text-xs text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t("backHome")}</span>
          </Link>
        </div>
      </section>
    );
  }

