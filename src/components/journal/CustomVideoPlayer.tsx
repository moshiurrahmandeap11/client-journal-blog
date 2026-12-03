"use client";

import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { VideoDispatchItem } from "@/types/journal";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  setPlaybackRate: (rate: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT) resolve(window.YT);
    };

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2, 0.75] as const;

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CustomVideoPlayer({
  video,
  autoPlay = false,
}: {
  video: VideoDispatchItem;
  autoPlay?: boolean;
}) {
  const isYouTube =
    video.sourceType === "YOUTUBE" && Boolean(video.youtubeId);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);
  const ytMountRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  const [hasStarted, setHasStarted] = useState(autoPlay);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ytReady, setYtReady] = useState(false);

  const ytId = video.youtubeId ?? "";

  useEffect(() => {
    if (!isYouTube || !ytId) return;
    let cancelled = false;
    let pollId: ReturnType<typeof setInterval> | null = null;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytMountRef.current) return;

        ytMountRef.current.innerHTML = "";
        const mountTarget = document.createElement("div");
        mountTarget.className = "h-full w-full";
        ytMountRef.current.appendChild(mountTarget);

        const player = new YT.Player(mountTarget, {
          videoId: ytId,
          host: "https://www.youtube-nocookie.com",
          playerVars: {
            autoplay: autoPlay ? 1 : 0,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            fs: 0,
            iv_load_policy: 3,
            disablekb: 1,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytPlayerRef.current = event.target;
              setYtReady(true);
              const d = event.target.getDuration();
              if (d > 0) setDuration(d);
              if (autoPlay) {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                setHasStarted(true);
                setHasEnded(false);
                setIsPlaying(true);
                const d = event.target.getDuration();
                if (d > 0) setDuration(d);
              } else if (event.data === YT.PlayerState.PAUSED) {
                setIsPlaying(false);
              } else if (event.data === YT.PlayerState.ENDED) {
                setIsPlaying(false);
                setHasEnded(true);
              }
            },
          },
        });

        ytPlayerRef.current = player;
        pollId = setInterval(() => {
          const active = ytPlayerRef.current;
          if (!active) return;
          try {
            const cur = active.getCurrentTime();
            const dur = active.getDuration();
            if (Number.isFinite(cur)) setCurrentTime(cur);
            if (Number.isFinite(dur) && dur > 0) setDuration(dur);
          } catch {
            // Player might still be initializing
          }
        }, 250);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      if (pollId) clearInterval(pollId);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        ytPlayerRef.current = null;
      }
    };
  }, [isYouTube, ytId, autoPlay]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === stageRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    if (isYouTube) {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (hasEnded) {
        player.seekTo(0, true);
        player.playVideo();
        setHasEnded(false);
        setHasStarted(true);
        return;
      }
      if (isPlaying) {
        player.pauseVideo();
      } else {
        player.playVideo();
        setHasStarted(true);
      }
      return;
    }

    const el = htmlVideoRef.current;
    if (!el) return;
    if (el.paused || el.ended) {
      void el.play().catch(() => undefined);
      setHasStarted(true);
      setHasEnded(false);
    } else {
      el.pause();
    }
  }, [isYouTube, isPlaying, hasEnded]);

  const seekTo = useCallback(
    (targetSeconds: number) => {
      const maxDur = duration > 0 ? duration : 0;
      const clamped = Math.min(Math.max(0, targetSeconds), maxDur || targetSeconds);
      setCurrentTime(clamped);
      setHasEnded(false);

      if (isYouTube) {
        ytPlayerRef.current?.seekTo(clamped, true);
      } else if (htmlVideoRef.current) {
        htmlVideoRef.current.currentTime = clamped;
      }
    },
    [duration, isYouTube]
  );

  const skipBy = useCallback(
    (delta: number) => {
      seekTo(currentTime + delta);
    },
    [currentTime, seekTo]
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);

    if (isYouTube) {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (nextMuted) player.mute();
      else {
        player.unMute();
        player.setVolume(Math.round(volume * 100));
      }
    } else if (htmlVideoRef.current) {
      htmlVideoRef.current.muted = nextMuted;
    }
  }, [isYouTube, muted, volume]);

  const handleVolumeChange = (nextVal: number) => {
    setVolume(nextVal);
    const shouldMute = nextVal <= 0;
    setMuted(shouldMute);

    if (isYouTube) {
      const player = ytPlayerRef.current;
      if (!player) return;
      if (shouldMute) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(Math.round(nextVal * 100));
      }
    } else if (htmlVideoRef.current) {
      htmlVideoRef.current.volume = nextVal;
      htmlVideoRef.current.muted = shouldMute;
    }
  };

  const cyclePlaybackRate = () => {
    const currentIdx = SPEED_OPTIONS.indexOf(
      playbackRate as (typeof SPEED_OPTIONS)[number]
    );
    const nextRate = SPEED_OPTIONS[(currentIdx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(nextRate);

    if (isYouTube) {
      ytPlayerRef.current?.setPlaybackRate(nextRate);
    } else if (htmlVideoRef.current) {
      htmlVideoRef.current.playbackRate = nextRate;
    }
  };

  const toggleFullscreen = async () => {
    const stage = stageRef.current;
    if (!stage) return;
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen().catch(() => undefined);
    } else {
      await stage.requestFullscreen().catch(() => undefined);
    }
  };

  const handleScrub = (clientX: number) => {
    const bar = scrubberRef.current;
    if (!bar || duration <= 0) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    seekTo(ratio * duration);
  };

  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const showPosterCover =
    !hasStarted || hasEnded || (isYouTube && !ytReady);

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === " " || e.key.toLowerCase() === "k") {
          e.preventDefault();
          togglePlay();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          skipBy(-5);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          skipBy(5);
        } else if (e.key.toLowerCase() === "m") {
          e.preventDefault();
          toggleMute();
        } else if (e.key.toLowerCase() === "f") {
          e.preventDefault();
          void toggleFullscreen();
        }
      }}
      className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-[#0B0B0B] outline-none select-none"
    >
      {isYouTube ? (
        <div
          ref={ytMountRef}
          className="pointer-events-none absolute -top-[10%] -bottom-[10%] right-0 left-0 h-[120%] w-full [&_iframe]:h-full [&_iframe]:w-full"
        />
      ) : (
        <video
          ref={htmlVideoRef}
          src={video.videoUrl}
          poster={video.thumbnailUrl ?? undefined}
          autoPlay={autoPlay}
          playsInline
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) setDuration(dur);
          }}
          onPlay={() => {
            setHasStarted(true);
            setHasEnded(false);
            setIsPlaying(true);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            setHasEnded(true);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          className="h-full w-full object-contain"
        />
      )}

      {showPosterCover && video.thumbnailUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="pointer-events-none absolute inset-0 z-10 h-full w-full object-cover"
        />
      )}

      <div
        onClick={togglePlay}
        onDoubleClick={() => void toggleFullscreen()}
        className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer"
      >
        {(!isPlaying || showPosterCover) && (
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#F6F3EC]/25 bg-accent text-accent-foreground shadow-md transition-transform duration-150 hover:scale-105">
            {isPlaying ? (
              <Pause className="h-5 w-5" strokeWidth={1.6} />
            ) : (
              <Play className="ml-0.5 h-5 w-5" strokeWidth={1.6} />
            )}
          </span>
        )}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute right-0 bottom-0 left-0 z-30 border-t border-[#2C2A26] bg-[#111111]/92 px-3 py-2.5 text-[#F6F3EC] backdrop-blur-md transition-opacity duration-200 ${
          isPlaying ? "opacity-100 sm:opacity-0 sm:group-hover:opacity-100" : "opacity-100"
        }`}
      >
        <div
          ref={scrubberRef}
          onClick={(e) => handleScrub(e.clientX)}
          className="mb-2 flex h-3 w-full items-center cursor-pointer"
        >
          <div className="relative h-1 w-full overflow-hidden bg-[#2C2A26]">
            <div
              className="h-full bg-accent transition-[width] duration-100 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#2C2A26] bg-[#1A1917] text-[#F6F3EC] transition-colors hover:border-accent cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5" strokeWidth={1.6} />
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5" strokeWidth={1.6} />
              )}
            </button>

            <button
              type="button"
              onClick={() => skipBy(-10)}
              aria-label="Back 10s"
              className="hidden h-7 w-7 items-center justify-center rounded-full text-[#A6A196] transition-colors hover:text-[#F6F3EC] sm:inline-flex cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => skipBy(10)}
              aria-label="Forward 10s"
              className="hidden h-7 w-7 items-center justify-center rounded-full text-[#A6A196] transition-colors hover:text-[#F6F3EC] sm:inline-flex cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>

            <span className="text-[11px] text-[#A6A196] tabular-nums">
              {formatClock(currentTime)} /{" "}
              {duration > 0 ? formatClock(duration) : video.duration}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={cyclePlaybackRate}
              aria-label="Playback speed"
              className="rounded-full border border-[#2C2A26] bg-[#1A1917] px-2.5 py-0.5 text-[11px] text-[#F6F3EC] transition-colors hover:border-accent cursor-pointer"
            >
              {playbackRate}x
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className="inline-flex h-7 w-7 items-center justify-center text-[#A6A196] transition-colors hover:text-[#F6F3EC] cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="hidden h-1 w-14 accent-accent sm:block cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="inline-flex h-7 w-7 items-center justify-center text-[#A6A196] transition-colors hover:text-[#F6F3EC] cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize className="h-3.5 w-3.5" strokeWidth={1.6} />
              ) : (
                <Maximize className="h-3.5 w-3.5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
