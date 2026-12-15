import { setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/Hero";
import { OurTeamSection } from "@/components/journal/OurTeamSection";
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
      <OurTeamSection />
    </>
  );
}
