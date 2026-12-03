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
  faviconUrl: null,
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

  useEffect(() => {
    if (typeof document === "undefined") return;
    const customHref = settings.faviconUrl;
    const existingIcons = document.head.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');

    existingIcons.forEach((linkEl) => {
      if (!linkEl.dataset.defaultHref) {
        linkEl.dataset.defaultHref = linkEl.getAttribute("href") || "/favicon.ico";
      }
      const nextHref = customHref || linkEl.dataset.defaultHref;
      if (linkEl.getAttribute("href") !== nextHref) {
        linkEl.setAttribute("href", nextHref);
      }
      if (customHref) {
        linkEl.setAttribute("type", "image/x-icon");
      }
    });

    if (customHref && existingIcons.length === 0) {
      let dynamicLink = document.head.querySelector<HTMLLinkElement>(
        'link[data-dynamic-favicon="true"]'
      );
      if (!dynamicLink) {
        dynamicLink = document.createElement("link");
        dynamicLink.rel = "icon";
        dynamicLink.type = "image/x-icon";
        dynamicLink.dataset.dynamicFavicon = "true";
        document.head.appendChild(dynamicLink);
      }
      dynamicLink.href = customHref;
    }
  }, [settings.faviconUrl]);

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
