import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Inter, JetBrains_Mono, Oswald, Playfair_Display } from "next/font/google";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/context/AuthContext";
import { routing } from "@/i18n/routing";
import "../globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-editorial-serif",
  subsets: ["latin", "cyrillic"],
  weight: "400",
});

const oswald = Oswald({
  variable: "--font-editorial-masthead",
  subsets: ["latin", "cyrillic"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-editorial-sans",
  subsets: ["latin", "cyrillic"],
  weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-editorial-mono",
  subsets: ["latin", "cyrillic"],
  weight: "400",
});
