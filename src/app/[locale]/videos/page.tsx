"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  SportFilter,
  SportFilterBar,
  VideoPlayerModal,
} from "@/components/journal/MediaModals";
import { VideoPreviewCard } from "@/components/journal/VideoPreviewCard";
import { apiFetch } from "@/lib/api";
import { VideoDispatchItem } from "@/types/journal";

export default function VideosPage() {
  const t = useTranslations("journal");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");

  const [videos, setVideos] = useState<VideoDispatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sportFilter, setSportFilter] = useState<SportFilter>("ALL");
  const [activeVideo, setActiveVideo] = useState<VideoDispatchItem | null>(null);

  useEffect(() => {
    apiFetch<{ videos: VideoDispatchItem[] }>("/videos", { method: "GET" }, false)
      .then((res) => setVideos(res.data?.videos ?? []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered =
    sportFilter === "ALL" ? videos : videos.filter((v) => v.sport === sportFilter);

