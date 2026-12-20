"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import type { Programme } from "@/lib/schedule";

type Broadcast = {
  active: boolean;
  once?: boolean;
  activeScheduleIndex?: number;
  scheduleDay?: string;
  scheduleUnavailable?: boolean;
  allSchedules?: Programme[];
  type: string;
  title: string;
  artist?: string;
  program_title?: string;
  audio_url?: string;
  youtube_video_id?: string;
  elapsed_seconds?: number;
};
type State =
  | "loading"
  | "ready"
  | "connecting"
  | "playing"
  | "error"
  | "offline";
type Video = {
  playVideo(): void;
  pauseVideo(): void;
  destroy(): void;
  setVolume(level: number): void;
};
type YouTube = {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      playerVars: { playsinline: number };
      events: {
        onReady(): void;
        onError(): void;
        onStateChange(event: { data: number }): void;
      };
    },
  ) => Video;
};
type Player = {
  state: State;
  isPlaying: boolean;
  broadcast: Broadcast | null;
  volume: number;
  setVolume(value: number): void;
  toggleLivePlayback(): void;
  sleepUntil: number;
  setSleepUntil(value: number): void;
};
const AudioContext = createContext<Player | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<Video | null>(null);
  const command = useRef<() => void>(() => {});
  const stop = useRef<() => void>(() => {});
  const [state, setState] = useState<State>("loading");
  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const [volume, setLevel] = useState(0.8);
  const [sleepUntil, setSleepUntil] = useState(0);
  const level = useRef(0.8);

  function setVolume(value: number) {
    level.current = value;
    setLevel(value);
    if (audioRef.current) audioRef.current.volume = value;
    video.current?.setVolume(Math.round(value * 100));
    try {
      localStorage.setItem("radio-volume", String(value));
    } catch {}
  }

  useEffect(() => {
    if (!sleepUntil) return;
    const timer = window.setTimeout(
      () => {
        stop.current();
        setSleepUntil(0);
      },
      Math.max(0, sleepUntil - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [sleepUntil]);

  useEffect(() => {
    const audio = audioRef.current!;
    const mount = container.current!;
    const win = window as Window & {
      YT?: YouTube;
      onYouTubeIframeAPIReady?: () => void;
    };
    let wanted = false;
    let disposed = false;
    let source = "";
    let videoId = "";
    let unavailable = "";
    let retryRefresh = false;
    let generation = 0;
    let boundaryTimer = 0;
    let pending = false;
    let timeout = 0;
    let connectionTimer = 0;
    let embedded: Video | null = null;
    function removeVideo() {
      video.current = null;
      embedded?.destroy();
      embedded = null;
      mount.replaceChildren();
    }
    let controller = new AbortController();
    const session = navigator.mediaSession;
    try {
      const saved = parseFloat(localStorage.getItem("radio-volume") ?? "");
      if (saved >= 0 && saved <= 1)
        queueMicrotask(() => {
          if (!disposed) setVolume(saved);
        });
    } catch {}
    audio.volume = level.current;

    function status(next: State) {
      if (disposed) return;
      clearTimeout(connectionTimer);
      if (next === "connecting")
        connectionTimer = window.setTimeout(fail, 20000);
      setState(next);
      if (session)
        session.playbackState = next === "playing" ? "playing" : "paused";
    }

    function pause() {
      wanted = false;
      generation++;
      audio.pause();
      video.current?.pauseVideo();
      if (source) status("ready");
    }

    function fail() {
      if (videoId) {
        unavailable = videoId;
        videoId = source = "";
        removeVideo();
        status(wanted ? "connecting" : "loading");
        if (pending) retryRefresh = true;
        else void refresh();
        return;
      }
      pause();
      status("error");
    }

    function play() {
      if (wanted || disposed) return;
      wanted = true;
      status("connecting");
      if (!source) {
        void refresh();
        return;
      }
      if (videoId) {
        video.current?.playVideo();
        return;
      }
      if (audio.error) audio.load();
      const token = ++generation;
      audio.play().catch(() => {
        if (token === generation && !disposed) fail();
      });
    }

    function prepareVideo(id: string) {
      const ready = () => {
        if (disposed || videoId !== id || !win.YT?.Player) return;
        const node = document.createElement("div");
        mount.replaceChildren(node);
        const player = new win.YT.Player(node, {
          videoId: id,
          playerVars: { playsinline: 1 },
          events: {
            onReady() {
              if (disposed || embedded !== player) return;
              video.current = player;
              player.setVolume(Math.round(level.current * 100));
              if (wanted) player.playVideo();
            },
            onError() {
              if (!disposed && embedded === player) fail();
            },
            onStateChange({ data }) {
              if (disposed || video.current !== player) return;
              if (data === 1) {
                wanted = true;
                status("playing");
              }
              if (data === 0 || data === 2) {
                wanted = false;
                status("ready");
              }
            },
          },
        });
        embedded = player;
      };
      if (win.YT?.Player) return ready();
      win.onYouTubeIframeAPIReady = ready;
      if (document.getElementById("radio-yt")) return;
      const script = document.createElement("script");
      script.id = "radio-yt";
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = () => {
        script.remove();
        if (!disposed && videoId) {
          source = "";
          fail();
        }
      };
      document.head.append(script);
    }

    function sync(data: Broadcast) {
      const id = data.type === "youtube_live" ? data.youtube_video_id : "";
      const url = id
        ? "yt:" + id
        : data.type !== "youtube_live" && data.audio_url
          ? new URL(data.audio_url, location.href).href
          : "";
      setBroadcast((previous) =>
        data.scheduleUnavailable || !data.allSchedules
          ? {
              ...data,
              allSchedules: previous?.allSchedules,
              scheduleDay: data.scheduleDay ?? previous?.scheduleDay,
              scheduleUnavailable: true,
            }
          : data,
      );
      clearTimeout(boundaryTimer);
      if (data.once && source === url && audio.ended) {
        // The API may still be within the last second of this recording.
        boundaryTimer = window.setTimeout(refresh, 1100);
        return;
      }
      if (!data.active || !url) {
        pause();
        videoId = source = "";
        removeVideo();
        audio.removeAttribute("src");
        audio.load();
        status("offline");
        return;
      }
      const changed = source !== url;
      if (changed) {
        generation++;
        source = url;
        videoId = id || "";
        removeVideo();
        audio.pause();
        audio.removeAttribute("src");
        if (!id) audio.src = url;
        audio.load();
        if (id) prepareVideo(id);
        status("ready");
      }
      const offset = data.elapsed_seconds;
      const elapsed =
        !data.once &&
        typeof offset === "number" &&
        audio.duration > 0 &&
        Number.isFinite(audio.duration)
          ? offset % audio.duration
          : offset;
      if (
        !id &&
        data.type !== "relay_stream" &&
        typeof elapsed === "number" &&
        (changed || Math.abs(audio.currentTime - elapsed) > 5)
      ) {
        audio.currentTime = Math.max(0, elapsed);
      }
      if (
        wanted &&
        (changed || audio.ended || (!id && audio.paused && !audio.error))
      ) {
        wanted = false;
        play();
      }
      if (session && typeof MediaMetadata !== "undefined") {
        session.metadata = new MediaMetadata({
          title: data.title,
          artist: data.artist || "Radio Suara Al Muttaqin",
          artwork: [
            { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          ],
        });
      }
    }

    async function refresh() {
      if (pending || disposed) return;
      pending = true;
      controller = new AbortController();
      timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const query = unavailable
          ? "?unavailable=" + encodeURIComponent(unavailable)
          : "";
        const response = await fetch("/api/get-current-radio" + query, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!disposed && !retryRefresh) {
          if (
            unavailable &&
            data.allSchedules?.length &&
            !data.allSchedules.some(
              (s: { youtubeVideoId?: string }) =>
                s.youtubeVideoId === unavailable,
            )
          )
            unavailable = "";
          sync(data);
        }
      } catch {
        if (!disposed && !source) {
          sync({
            active: true,
            type: "relay_stream",
            title: "Radio Suara Al Muttaqin",
            audio_url: "https://ybmsaum.com/radio/stream.php",
          });
        } else if (!disposed && audio.ended) fail();
      } finally {
        clearTimeout(timeout);
        pending = false;
        if (retryRefresh) {
          retryRefresh = false;
          void refresh();
        }
      }
    }

    command.current = () => (wanted ? pause() : play());
    stop.current = pause;
    audio.onplaying = () => {
      if (wanted) status("playing");
      else audio.pause();
    };
    audio.onwaiting = () => {
      if (wanted) status("connecting");
    };
    audio.onerror = () => {
      if (wanted && !videoId && audio.error) fail();
    };
    audio.onended = () => {
      if (wanted) {
        status("connecting");
        if (pending) retryRefresh = true;
        else void refresh();
      }
    };
    session?.setActionHandler("play", play);
    session?.setActionHandler("pause", pause);
    session?.setActionHandler("stop", pause);
    void refresh();
    const poll = window.setInterval(refresh, 15000);
    return () => {
      disposed = true;
      controller.abort();
      clearTimeout(timeout);
      clearInterval(poll);
      clearTimeout(boundaryTimer);
      audio.onplaying = audio.onwaiting = audio.onerror = audio.onended = null;
      audio.pause();
      clearTimeout(connectionTimer);
      removeVideo();
      session?.setActionHandler("play", null);
      session?.setActionHandler("pause", null);
      session?.setActionHandler("stop", null);
    };
  }, []);

  return (
    <AudioContext.Provider
      value={{
        state,
        broadcast,
        isPlaying: state === "playing",
        volume,
        setVolume,
        toggleLivePlayback: () => command.current(),
        sleepUntil,
        setSleepUntil,
      }}
    >
      <audio ref={audioRef} preload="none" />
      <div
        ref={container}
        hidden={broadcast?.type !== "youtube_live" || !broadcast.active}
        className="fixed z-40 bottom-24 right-3 w-64 aspect-video [&_iframe]:w-full [&_iframe]:h-full"
      />
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const value = useContext(AudioContext);
  if (!value) throw new Error("AudioProvider tidak ditemukan");
  return value;
}
