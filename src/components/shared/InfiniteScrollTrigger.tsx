"use client";

import { useEffect, useRef } from "react";

export function InfiniteScrollTrigger({
  hasMore,
  isLoadingMore,
  onLoadMore,
  loadingLabel,
}: {
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  loadingLabel: string;
}) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMore();
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore]);

  if (!hasMore && !isLoadingMore) return null;

  return (
    <div ref={sentinelRef} className="mt-8 flex justify-center py-4">
      {isLoadingMore && (
        <span className="font-mono text-xs text-muted">{loadingLabel}</span>
      )}
    </div>
  );
}
