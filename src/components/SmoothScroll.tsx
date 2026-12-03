"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";

const THUMB_HEIGHT = 36;

export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      allowNestedScroll: true,
      anchors: true,
    });
    lenisRef.current = lenis;

    const unsubscribe = lenis.on("scroll", ({ scroll, limit }) => {
      setScrollable(limit > 8);
      setProgress(limit > 0 ? Math.min(1, Math.max(0, scroll / limit)) : 0);
    });

    return () => {
      unsubscribe();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      lenisRef.current?.resize();
    });
    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  if (!scrollable) {
    return null;
  }

  return (
    <div aria-hidden="true" className="fixed top-2 right-1 bottom-2 z-50 w-2.5 select-none">
      <div
        style={{
          height: `${THUMB_HEIGHT}px`,
          top: `calc(${progress} * (100% - ${THUMB_HEIGHT}px))`,
        }}
        className="absolute right-0.5 w-[3px] rounded-full bg-muted/65"
      />
    </div>
  );
}
