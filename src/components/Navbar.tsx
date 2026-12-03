"use client";

import { LayoutDashboard, LogOut, Menu, Shield, User, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

type NavKey = "home" | "articles" | "photos" | "videos";

export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedNav, setSelectedNav] = useState<NavKey | null>(() =>
    pathname === "/" ? "home" : null
  );
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const navContainerRef = useRef<HTMLElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<NavKey, HTMLAnchorElement | null>>({
    home: null,
    articles: null,
    photos: null,
    videos: null,
  });

  const navItems: Array<{ key: NavKey; label: string; href: string }> = [
    { key: "home", label: t("home"), href: "/" },
    { key: "articles", label: t("articles"), href: "/#articles" },
    { key: "photos", label: t("photos"), href: "/#photos" },
    { key: "videos", label: t("videos"), href: "/#videos" },
  ];

  const activeNavKey: NavKey | null = (() => {
    if (pathname.startsWith("/articles")) return "articles";
    if (pathname.startsWith("/photos")) return "photos";
    if (pathname.startsWith("/videos")) return "videos";
    if (pathname === "/") return selectedNav ?? "home";
    return null;
  })();

  const updatePillPosition = useCallback(() => {
    if (!activeNavKey) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }

    const activeEl = itemRefs.current[activeNavKey];
    const containerEl = navContainerRef.current;
    if (!activeEl || !containerEl) return;

    setPillStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  }, [activeNavKey]);

  useEffect(() => {
    const rafId = requestAnimationFrame(updatePillPosition);
    const container = navContainerRef.current;
    if (!container) return () => cancelAnimationFrame(rafId);

    const observer = new ResizeObserver(updatePillPosition);
    observer.observe(container);
    Object.values(itemRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [updatePillPosition, locale]);

  useEffect(() => {
    if (!profileOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  if (pathname.startsWith("/admin")) {
