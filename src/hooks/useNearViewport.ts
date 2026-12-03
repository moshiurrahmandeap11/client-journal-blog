"use client";

import { useEffect, useRef, useState } from "react";

interface UseNearViewportOptions {
  rootMargin?: string;
  threshold?: number;
  once?: boolean;
}

export function useNearViewport<T extends Element = HTMLDivElement>({
  rootMargin = "250px 0px",
  threshold = 0,
  once = true,
}: UseNearViewportOptions = {}) {
  const ref = useRef<T | null>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setIsNear(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setIsNear(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setIsNear(false);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold, once]);

  return { ref, isNear };
}
