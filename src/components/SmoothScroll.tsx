"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";

const THUMB_HEIGHT = 36;

export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const isDisabled =
    pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  useEffect(() => {
    if (isDisabled) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      allowNestedScroll: true,
      anchors: true,
    });
    lenisRef.current = lenis;

    const getLiveLimit = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const syncMetrics = () => {
      lenis.resize();
      const limit = getLiveLimit();
      setScrollable(limit > 8);
      if (limit > 0) {
        setProgress(Math.min(1, Math.max(0, window.scrollY / limit)));
      } else {
        setProgress(0);
      }
    };

    const unsubscribe = lenis.on("scroll", ({ scroll }) => {
      const limit = getLiveLimit();
      setScrollable(limit > 8);
      setProgress(limit > 0 ? Math.min(1, Math.max(0, scroll / limit)) : 0);
    });

    const observer = new ResizeObserver(syncMetrics);
    observer.observe(document.body);
    observer.observe(document.documentElement);
    window.addEventListener("resize", syncMetrics);
    requestAnimationFrame(syncMetrics);

    return () => {
      unsubscribe();
      observer.disconnect();
      window.removeEventListener("resize", syncMetrics);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isDisabled]);

  useEffect(() => {
    if (isDisabled) return;
    const rafId = requestAnimationFrame(() => {
      lenisRef.current?.resize();
    });
    return () => cancelAnimationFrame(rafId);
  }, [pathname, isDisabled]);

  const scrollToTrackClientY = (clientY: number, immediate = false) => {
    const track = trackRef.current;
    const lenis = lenisRef.current;
    if (!track || !lenis) return;

    const rect = track.getBoundingClientRect();
    const usable = Math.max(1, rect.height - THUMB_HEIGHT);
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top - THUMB_HEIGHT / 2) / usable));
    lenis.resize();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    lenis.scrollTo(ratio * maxScroll, { immediate });
  };

  if (isDisabled || !scrollable) {
    return null;
  }

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={(e) => {
        draggingRef.current = true;
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        scrollToTrackClientY(e.clientY, true);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        scrollToTrackClientY(e.clientY, true);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        draggingRef.current = false;
        setIsDragging(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={(e) => {
        draggingRef.current = false;
        setIsDragging(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      className="group fixed top-2 right-1 bottom-2 z-50 w-2.5 cursor-pointer select-none"
    >
      <div
        style={{
          height: `${THUMB_HEIGHT}px`,
          top: `calc(${progress} * (100% - ${THUMB_HEIGHT}px))`,
        }}
        className={`absolute right-0.5 rounded-full transition-[width,background-color] duration-150 ${
          isDragging
            ? "w-[4px] bg-accent"
            : "w-[3px] bg-muted/65 group-hover:w-[4px] group-hover:bg-accent"
        }`}
      />
    </div>
  );
}
