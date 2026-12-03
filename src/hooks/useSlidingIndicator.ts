"use client";

import { useCallback, useEffect, useState } from "react";

export interface SlidingIndicatorState {
  left: number;
  width: number;
  visible: boolean;
}

/** Tracks the active child element's horizontal bounds for fluid sliding indicators. */
export function useSlidingIndicator<
  K extends string,
  E extends HTMLElement = HTMLElement,
>(
  activeKey: K | null,
  containerRef: React.RefObject<HTMLElement | null>,
  itemRefs: React.RefObject<Record<K, E | null>>,
  deps: unknown[] = []
) {
  const [indicatorStyle, setIndicatorStyle] = useState<SlidingIndicatorState>({
    left: 0,
    width: 0,
    visible: false,
  });

  const updatePosition = useCallback(() => {
    if (!activeKey) {
      setIndicatorStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const activeEl = itemRefs.current[activeKey];
    if (!activeEl) return;
    setIndicatorStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    });
  }, [activeKey, itemRefs]);

  useEffect(() => {
    const rafId = requestAnimationFrame(updatePosition);
    const container = containerRef.current;
    if (!container) return () => cancelAnimationFrame(rafId);

    const observer = new ResizeObserver(updatePosition);
    observer.observe(container);
    Object.values(itemRefs.current).forEach((el) => {
      if (el instanceof Element) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatePosition, containerRef, itemRefs, ...deps]);

  return indicatorStyle;
}
