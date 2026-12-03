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

