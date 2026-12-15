"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiFetch, PaginationMeta } from "@/lib/api";
import {
  ArticleItem,
  CategoryItem,
  CategoryType,
  CommentItem,
  JournalistBioItem,
  PhotoEssayItem,
  SiteSettingsItem,
  TeamApplicationItem,
  TeamMemberItem,
  VideoDispatchItem,
} from "@/types/journal";

export type HeroMediaType = "IMAGE" | "VIDEO";
export type HeroSlotKey = "left" | "topRight" | "bottomLeft" | "bottomRight";

export interface HeroSlotMediaItem {
  id: string;
  slot?: HeroSlotKey;
  mediaType?: HeroMediaType;
  imageUrl: string;
  alt: string;
  order?: number;
}

export interface HeroSlotsMap {
  left: HeroSlotMediaItem[];
  topRight: HeroSlotMediaItem[];
  bottomLeft: HeroSlotMediaItem[];
  bottomRight: HeroSlotMediaItem[];
}

export const queryKeys = {
  hero: ["hero"] as const,
  settings: ["settings"] as const,
  articles: ["articles"] as const,
  articlesInfinite: (sport: string) => ["articles", "infinite", sport] as const,
  article: (slug: string) => ["article", slug] as const,
  photos: ["photos"] as const,
  photosInfinite: (sport: string) => ["photos", "infinite", sport] as const,
  videos: ["videos"] as const,
  videosInfinite: (sport: string) => ["videos", "infinite", sport] as const,
  bio: ["bio"] as const,
  categories: (type?: CategoryType) =>
    type ? (["categories", type] as const) : (["categories"] as const),
  comments: (targetType: "ARTICLE" | "PHOTO" | "VIDEO", targetId: string) =>
    ["comments", targetType, targetId] as const,
  subscribers: ["newsletter-subscribers"] as const,
  teamMembers: ["team-members"] as const,
  myTeamApplications: ["team-my-applications"] as const,
  teamApplications: (status = "ALL") => ["team-applications", status] as const,
};

export function useHeroQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.hero,
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await apiFetch<{ slots: HeroSlotsMap }>("/hero", { method: "GET" }, false);
      return res.data?.slots ?? null;
    },
  });
}

export function useSettingsQuery() {
  return useQuery({
    queryKey: queryKeys.settings,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await apiFetch<{ settings: SiteSettingsItem }>(
        "/settings",
        { method: "GET" },
        false
      );
      return res.data?.settings ?? null;
    },
  });
}

export function useArticlesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.articles,
    enabled,
    queryFn: async () => {
      const res = await apiFetch<{ articles: ArticleItem[] }>(
        "/articles",
        { method: "GET" },
        false
      );
      return res.data?.articles ?? [];
    },
  });
}

export function useArticleQuery(slug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.article(slug),
    enabled: Boolean(slug) && enabled,
    queryFn: async () => {
      const res = await apiFetch<{ article: ArticleItem }>(
        `/articles/${encodeURIComponent(slug)}`,
        { method: "GET" },
        false
      );
      return res.data?.article ?? null;
    },
  });
}

export function usePhotosQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.photos,
    enabled,
    queryFn: async () => {
      const res = await apiFetch<{ photos: PhotoEssayItem[] }>(
        "/photos",
        { method: "GET" },
        false
      );
      return res.data?.photos ?? [];
    },
  });
}

export function useVideosQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.videos,
    enabled,
    queryFn: async () => {
      const res = await apiFetch<{ videos: VideoDispatchItem[] }>(
        "/videos",
        { method: "GET" },
        false
      );
      return res.data?.videos ?? [];
    },
  });
}

export function useBioQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.bio,
    enabled,
    queryFn: async () => {
      const res = await apiFetch<{ bio: JournalistBioItem | null }>(
        "/bio",
        { method: "GET" },
        false
      );
      return res.data?.bio ?? null;
    },
  });
}

export const DEFAULT_PAGE_SIZE = 10;

function getNextPageNumber(meta?: PaginationMeta): number | undefined {
  if (!meta) return undefined;
  return meta.page < meta.totalPages ? meta.page + 1 : undefined;
}

export function useInfiniteArticlesQuery(sport = "ALL", limit = DEFAULT_PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: queryKeys.articlesInfinite(sport),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        limit: String(limit),
      });
      if (sport !== "ALL") params.set("sport", sport);
      const res = await apiFetch<{ articles: ArticleItem[] }>(
        `/articles?${params.toString()}`,
        { method: "GET" },
        false
      );
      return {
        items: res.data?.articles ?? [],
        meta: res.meta,
      };
    },
    getNextPageParam: (lastPage) => getNextPageNumber(lastPage.meta),
  });
}

export function useInfinitePhotosQuery(sport = "ALL", limit = DEFAULT_PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: queryKeys.photosInfinite(sport),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        limit: String(limit),
      });
      if (sport !== "ALL") params.set("sport", sport);
      const res = await apiFetch<{ photos: PhotoEssayItem[] }>(
        `/photos?${params.toString()}`,
        { method: "GET" },
        false
      );
      return {
        items: res.data?.photos ?? [],
        meta: res.meta,
      };
    },
    getNextPageParam: (lastPage) => getNextPageNumber(lastPage.meta),
  });
}

export function useInfiniteVideosQuery(sport = "ALL", limit = DEFAULT_PAGE_SIZE) {
  return useInfiniteQuery({
    queryKey: queryKeys.videosInfinite(sport),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams({
        page: String(pageParam),
        limit: String(limit),
      });
      if (sport !== "ALL") params.set("sport", sport);
      const res = await apiFetch<{ videos: VideoDispatchItem[] }>(
        `/videos?${params.toString()}`,
        { method: "GET" },
        false
      );
      return {
        items: res.data?.videos ?? [],
        meta: res.meta,
      };
    },
    getNextPageParam: (lastPage) => getNextPageNumber(lastPage.meta),
  });
}

export function useCategoriesQuery(type?: CategoryType, enabled = true) {
  return useQuery({
    queryKey: queryKeys.categories(type),
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const qs = type ? `?type=${encodeURIComponent(type)}` : "";
      const res = await apiFetch<{ categories: CategoryItem[] }>(
        `/categories${qs}`,
        { method: "GET" },
        false
      );
      return res.data?.categories ?? [];
    },
  });
}

export function getCategoryLabel(
  categories: CategoryItem[] | undefined,
  slug: string,
  locale: string
): string {
  const match = categories?.find((item) => item.slug === slug);
  if (match) {
    return locale === "ru" ? match.nameRu || match.name : match.name;
  }
  return slug
    .toLowerCase()
    .split(/[_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function useCommentsQuery(
  targetType: "ARTICLE" | "PHOTO" | "VIDEO",
  targetId: string,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.comments(targetType, targetId),
    enabled: Boolean(targetId) && enabled,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const res = await apiFetch<{ comments: CommentItem[]; totalCount: number }>(
        `/comments?targetType=${targetType}&targetId=${encodeURIComponent(targetId)}`,
        { method: "GET" },
        false
      );
      return {
        comments: res.data?.comments ?? [],
        totalCount: res.data?.totalCount ?? 0,
      };
    },
  });
}

export function useTeamMembersQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.teamMembers,
    enabled,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await apiFetch<{ members: TeamMemberItem[] }>(
        "/team/members",
        { method: "GET" },
        false
      );
      return res.data?.members ?? [];
    },
  });
}

export function useMyTeamApplicationsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.myTeamApplications,
    enabled,
    queryFn: async () => {
      const res = await apiFetch<{ applications: TeamApplicationItem[] }>(
        "/team/my-applications",
        { method: "GET" }
      );
      return res.data?.applications ?? [];
    },
  });
}

export function useTeamApplicationsQuery(statusFilter = "ALL", enabled = true) {
  return useQuery({
    queryKey: queryKeys.teamApplications(statusFilter),
    enabled,
    queryFn: async () => {
      const qs =
        statusFilter !== "ALL"
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
      const res = await apiFetch<{ applications: TeamApplicationItem[] }>(
        `/team/applications${qs}`,
        { method: "GET" }
      );
      return res.data?.applications ?? [];
    },
  });
}
