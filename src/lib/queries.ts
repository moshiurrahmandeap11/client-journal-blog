"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import {
  ArticleItem,
  CommentItem,
  JournalistBioItem,
  PhotoEssayItem,
  SiteSettingsItem,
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
  article: (slug: string) => ["article", slug] as const,
  photos: ["photos"] as const,
  videos: ["videos"] as const,
  bio: ["bio"] as const,
  comments: (targetType: "ARTICLE" | "PHOTO" | "VIDEO", targetId: string) =>
    ["comments", targetType, targetId] as const,
  subscribers: ["newsletter-subscribers"] as const,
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
