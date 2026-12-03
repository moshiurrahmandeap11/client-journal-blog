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

