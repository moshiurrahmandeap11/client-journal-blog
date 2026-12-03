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

  const title = isRu && article.titleRu ? article.titleRu : article.title;
  const summary = isRu && article.summaryRu ? article.summaryRu : article.summary;
  const rawContent = isRu && article.contentRu ? article.contentRu : article.content;
  const isHtmlContent = /<[a-z][\s\S]*>/i.test(rawContent);
  const sanitizedHtml = isHtmlContent ? DOMPurify.sanitize(rawContent) : "";

  return (
    <>
      <article className="py-10 sm:py-16">
        <div className="mx-auto w-11/12 md:w-9/12">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs text-foreground transition-opacity hover:opacity-80"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{t("backHome")}</span>
          </Link>

          <p className="mt-8 font-mono text-xs tracking-wider text-accent">
            {article.dateline} • {t(`sports.${article.sport}`)} • {article.readMinutes}{" "}
            {t("minRead")}
          </p>

          <h1 className="mt-3 font-serif text-3xl leading-[1.15] tracking-tight text-foreground sm:text-5xl">
            {title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
            {summary}
          </p>

          <div className="mt-5 border-y border-border py-3 font-mono text-xs text-muted">
            {t("byline")} {article.author.name} (@{article.author.username})
          </div>

          {article.coverImage && (
            <div className="mt-6 overflow-hidden border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.coverImage}
                alt={title}
                className="aspect-[16/9] max-h-[560px] w-full object-cover"
              />
            </div>
          )}

          {isHtmlContent ? (
            <div
              className="article-prose mt-8 max-w-4xl text-base text-foreground"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className="mt-8 flex max-w-4xl flex-col gap-5 text-base leading-8 text-foreground">
              {rawContent.split(/\n\n+/).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          )}

          {article.extraImages && article.extraImages.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <p className="font-mono text-xs text-accent">{t("extraGallery")}</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {article.extraImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() =>
                      setZoomPhoto({
                        id: `${article.id}-${idx}`,
                        title,
                        titleRu: article.titleRu,
                        caption: "",
                        captionRu: null,
                        imageUrl: imgUrl,
                        sport: article.sport,
                        venue: article.dateline,
                        takenAt: "",
                        credit: article.author.name,
                      })
                    }
                    className="overflow-hidden border border-border bg-surface transition-opacity hover:opacity-90 cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={`${title} ${idx + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <CommentSection targetType="ARTICLE" targetId={article.id} />
        </div>
      </article>

      <PhotoLightboxModal
        photo={zoomPhoto}
        disableComments
        onClose={() => setZoomPhoto(null)}
      />
    </>
  );
}
