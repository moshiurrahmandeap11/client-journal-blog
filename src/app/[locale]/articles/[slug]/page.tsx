import { setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ArticleReader } from "@/components/journal/ArticleReader";

async function ArticleContent({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  return <ArticleReader slug={slug} />;
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ArticleContent params={params} />
    </Suspense>
  );
}
