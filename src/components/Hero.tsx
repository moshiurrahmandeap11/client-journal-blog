"use client";

import React, { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

interface SlideImage {
  id: string;
  src: string;
  alt: string;
}

interface HeroSlotItem {
  id: string;
  imageUrl: string;
  alt: string;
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
  images: SlideImage[];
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
