import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/Hero";
import { PhotoAlbumMagazineSection } from "@/components/journal/PhotoAlbumMagazineSection";
import { VideosAndAboutSection } from "@/components/journal/VideosAndAboutSection";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <PhotoAlbumMagazineSection />
      <VideosAndAboutSection />
    </>
  );
}
