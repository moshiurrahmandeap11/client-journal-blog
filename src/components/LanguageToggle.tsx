"use client";

import { useLocale } from "next-intl";
import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LanguageToggle() {
  const locale = useLocale() as "en" | "ru";
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [visualLocale, setVisualLocale] = useState<"en" | "ru">(locale);

  const activeLocale = isPending ? visualLocale : locale;

  useEffect(() => {
