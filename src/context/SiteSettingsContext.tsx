"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiFetch } from "@/lib/api";
import { SiteSettingsItem } from "@/types/journal";

export const DEFAULT_SITE_SETTINGS: SiteSettingsItem = {
  id: "default",
  logoType: "TEXT",
  logoText: "The Touchline",
  logoTextRu: "The Touchline",
  logoImageUrl: null,
  tagline: "Sports Journal",
  taglineRu: "Спортивный журнал",
  footerDescription: "Field reports, photo essays, and sideline dispatches.",
  footerDescriptionRu: "Репортажи с поля, фотоистории и видео с бровки.",
  copyrightText: "2026 The Touchline | All rights reserved",
  copyrightTextRu: "2026 The Touchline | Все права защищены",
  footerWordmark: "The Touchline",
  newsletterTitle: "Field Dispatch",
  newsletterTitleRu: "Рассылка",
  newsletterSubtitle: "Get new match reports and sideline dispatches.",
  newsletterSubtitleRu: "Получайте новые отчёты о матчах и репортажи.",
  githubUrl: null,
  linkedinUrl: null,
  twitterUrl: null,
  facebookUrl: null,
  instagramUrl: null,
  youtubeUrl: null,
  websiteUrl: null,
};

interface SiteSettingsContextValue {
  settings: SiteSettingsItem;
  setSettings: (next: SiteSettingsItem) => void;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  setSettings: () => undefined,
  refreshSettings: async () => undefined,
});

export function SiteSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettingsItem>(
    DEFAULT_SITE_SETTINGS
  );

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiFetch<{ settings: SiteSettingsItem }>("/settings", {
        method: "GET",
      });
      if (res.data?.settings) {
        setSettings(res.data.settings);
      }
    } catch {
      // Keep default fallback when backend is unreachable
    }
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      void refreshSettings();
    });
    return () => cancelAnimationFrame(id);
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider
      value={{ settings, setSettings, refreshSettings }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
