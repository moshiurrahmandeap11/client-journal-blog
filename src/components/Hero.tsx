"use client";

import React, { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

interface SlideMedia {
  id: string;
  mediaType: "IMAGE" | "VIDEO";
  src: string;
  alt: string;
}

interface HeroSlotItem {
  id: string;
  mediaType?: "IMAGE" | "VIDEO";
  imageUrl: string;
  alt: string;
}

function HeroSlideVideo({
  src,
  isActive,
}: {
  src: string;
  isActive: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isActive) {
      void el.play().catch(() => undefined);
    } else {
      el.pause();
    }
  }, [isActive]);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay={isActive}
      muted
      loop
      playsInline
      preload="metadata"
      className="pointer-events-none block h-full w-full object-cover"
    />
  );
}

interface HeroSlotsResponse {
  slots: {
    left: HeroSlotItem[];
    topRight: HeroSlotItem[];
    bottomLeft: HeroSlotItem[];
    bottomRight: HeroSlotItem[];
  };
}

interface ImageCellSliderProps {
  images: SlideMedia[];
  intervalMs: number;
  initialDelayMs?: number;
  direction?: "horizontal" | "vertical";
}

function ImageCellSlider({
  images,
  intervalMs,
  initialDelayMs = 0,
  direction = "horizontal",
}: ImageCellSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const startCoordRef = useRef<number | null>(null);

  const safeIndex = images.length > 0 ? activeIndex % images.length : 0;

  useEffect(() => {
    if (images.length <= 1 || isHovered || isDragging) return;

    let intervalId: ReturnType<typeof setInterval> | undefined;
    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % images.length);
      }, intervalMs);
    }, initialDelayMs);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [images.length, intervalMs, initialDelayMs, isHovered, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startCoordRef.current = direction === "vertical" ? e.clientY : e.clientX;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || startCoordRef.current === null) return;
    const currentCoord = direction === "vertical" ? e.clientY : e.clientX;
    setDragOffset(currentCoord - startCoordRef.current);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const threshold = 40;
    if (images.length > 1) {
      if (dragOffset < -threshold) {
        setActiveIndex((prev) => (prev + 1) % images.length);
      } else if (dragOffset > threshold) {
        setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
      }
    }

    startCoordRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const baseTranslate = `-${safeIndex * 100}%`;
  const transformStyle =
    direction === "vertical"
      ? `translateY(calc(${baseTranslate} + ${dragOffset}px))`
      : `translateX(calc(${baseTranslate} + ${dragOffset}px))`;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className="relative h-full w-full overflow-hidden bg-surface select-none touch-none cursor-grab active:cursor-grabbing"
    >
      <div
        className={`flex h-full w-full ${
          isDragging
            ? "transition-none"
            : "transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        } ${direction === "vertical" ? "flex-col" : "flex-row"}`}
        style={{ transform: transformStyle }}
      >
        {images.map((item, idx) => (
          <div key={item.id} className="h-full w-full shrink-0">
            {item.mediaType === "VIDEO" ? (
              <HeroSlideVideo src={item.src} isActive={idx === safeIndex} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.src}
                alt={item.alt}
                draggable={false}
                className="pointer-events-none block h-full w-full object-cover"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const mapSlot = (items: HeroSlotItem[] | undefined): SlideMedia[] =>
  (items ?? []).map((item) => ({
    id: item.id,
    mediaType: item.mediaType ?? "IMAGE",
    src: item.imageUrl,
    alt: item.alt || "Sport",
  }));

export function Hero() {
  const [slots, setSlots] = useState<{
    left: SlideMedia[];
    topRight: SlideMedia[];
    bottomLeft: SlideMedia[];
    bottomRight: SlideMedia[];
  }>({
    left: [],
    topRight: [],
    bottomLeft: [],
    bottomRight: [],
  });

  useEffect(() => {
    let active = true;

    apiFetch<HeroSlotsResponse>("/hero", { method: "GET" }, false)
      .then((res) => {
        if (!active || !res.data?.slots) return;
        const remote = res.data.slots;
        setSlots({
          left: mapSlot(remote.left),
          topRight: mapSlot(remote.topRight),
          bottomLeft: mapSlot(remote.bottomLeft),
          bottomRight: mapSlot(remote.bottomRight),
        });
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full bg-background">
      <div className="grid h-[82vh] min-h-[540px] w-full grid-cols-1 grid-rows-2 gap-0 border-b border-border lg:h-[calc(100vh-4.05rem)] lg:grid-cols-12 lg:grid-rows-1">
        <div className="min-h-0 min-w-0 h-full lg:col-span-7">
          <ImageCellSlider
            images={slots.left}
            intervalMs={4400}
            initialDelayMs={0}
            direction="horizontal"
          />
        </div>

        <div className="grid min-h-0 min-w-0 h-full grid-rows-2 gap-0 lg:col-span-5">
          <div className="min-h-0 min-w-0 h-full w-full">
            <ImageCellSlider
              images={slots.topRight}
              intervalMs={3600}
              initialDelayMs={900}
              direction="vertical"
            />
          </div>

          <div className="grid min-h-0 min-w-0 h-full w-full grid-cols-2 gap-0">
            <div className="min-h-0 min-w-0 h-full w-full">
              <ImageCellSlider
                images={slots.bottomLeft}
                intervalMs={4900}
                initialDelayMs={1800}
                direction="horizontal"
              />
            </div>
            <div className="min-h-0 min-w-0 h-full w-full">
              <ImageCellSlider
                images={slots.bottomRight}
                intervalMs={4100}
                initialDelayMs={600}
                direction="vertical"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
