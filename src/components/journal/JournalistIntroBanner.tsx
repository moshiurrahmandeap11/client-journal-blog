"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useNearViewport } from "@/hooks/useNearViewport";

export function JournalistIntroBanner({ src }: { src: string }) {
  const t = useTranslations("journal");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLButtonElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const targetPosRef = useRef({ x: 0, y: 0 });
  const currentPosRef = useRef({ x: 0, y: 0 });
  const isHoveredRef = useRef(false);
  const userPausedRef = useRef(false);

  const { ref: sectionRef, isNear: shouldAttachVideo } =
    useNearViewport<HTMLElement>({ rootMargin: "320px 0px", once: true });
  const { ref: activeTrackRef, isNear: isSectionVisible } =
    useNearViewport<HTMLDivElement>({ rootMargin: "120px 0px", once: false });

  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !shouldAttachVideo) return;

    if (isSectionVisible && !userPausedRef.current) {
      void el.play().catch(() => {
        setIsPlaying(false);
      });
    } else if (!isSectionVisible && !el.paused) {
      el.pause();
    }
  }, [src, shouldAttachVideo, isSectionVisible]);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      if (labelRef.current && containerRef.current) {
        const cur = currentPosRef.current;
        const tgt = targetPosRef.current;
        cur.x += (tgt.x - cur.x) * 0.18;
        cur.y += (tgt.y - cur.y) * 0.18;
        labelRef.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%)`;
      }
      if (isHoveredRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isHovered) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isHovered]);

  const getClampedPoint = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    const rawX = clientX - rect.left;
    const rawY = clientY - rect.top;
    return {
      x: Math.min(Math.max(52, rawX), Math.max(52, rect.width - 52)),
      y: Math.min(Math.max(28, rawY), Math.max(28, rect.height - 28)),
    };
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    const pt = getClampedPoint(e.clientX, e.clientY);
    targetPosRef.current = pt;
    currentPosRef.current = { ...pt };
    if (labelRef.current) {
      labelRef.current.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%)`;
    }
    isHoveredRef.current = true;
    setIsHovered(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    targetPosRef.current = getClampedPoint(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
  };

  const togglePlayback = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPausedRef.current = false;
      void el.play().catch(() => undefined);
    } else {
      userPausedRef.current = true;
      el.pause();
    }
  };

  const label = isPlaying ? t("introVideoPause") : t("introVideoPlay");
  const labelClass =
    "pointer-events-none z-10 text-2xl font-semibold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)] sm:text-4xl";

  return (
    <section
      ref={sectionRef}
      aria-label="Journalist intro video"
      className="border-b border-border bg-background py-12 sm:py-16"
    >
      <div ref={activeTrackRef} className="mx-auto w-11/12 md:w-9/12">
        <button
          ref={containerRef}
          type="button"
          onClick={togglePlayback}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-pressed={!isPlaying}
          aria-label={label}
          className="group relative block h-[380px] w-full overflow-hidden rounded-2xl bg-surface cursor-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:h-[520px] lg:h-[640px]"
        >
          <video
            ref={videoRef}
            src={shouldAttachVideo ? src : undefined}
            autoPlay={shouldAttachVideo}
            muted
            loop
            playsInline
            preload={shouldAttachVideo ? "auto" : "none"}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="pointer-events-none block h-full w-full object-cover"
          />

          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              isPlaying
                ? "bg-black/10 opacity-0 group-hover:opacity-100"
                : "bg-black/25 opacity-100"
            }`}
          />

          <span
            ref={labelRef}
            aria-hidden="true"
            className={`absolute top-0 left-0 transition-opacity duration-150 ${labelClass} ${
              isHovered ? "opacity-100" : "opacity-0"
            }`}
          >
            {label}
          </span>

          {!isHovered && !isPlaying && (
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center ${labelClass}`}
            >
              {label}
            </span>
          )}
        </button>
      </div>
    </section>
  );
}
