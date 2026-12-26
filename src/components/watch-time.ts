"use client";

import { useEffect, type RefObject } from "react";
import { useSavedValue } from "./lesson-progress";

type WatchDays = Record<string, number>;
const keyFor = (userId: string) => `si-tutor:user:${userId}:watch-time`;

export function watchDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function parseDays(raw: string): WatchDays {
  try {
    const value = JSON.parse(raw || "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([key, seconds]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(key) && typeof seconds === "number" && Number.isFinite(seconds) && seconds >= 0)) as WatchDays;
  } catch { return {}; }
}

export function useWatchDays(userId: string) {
  const [raw] = useSavedValue(keyFor(userId));
  return parseDays(raw);
}

/** Accumulate visible playback time, excluding paused, buffering and seeking time. */
export function useWatchTracking(userId: string, ref: RefObject<HTMLVideoElement | null>) {
  const [, save] = useSavedValue(keyFor(userId));
  useEffect(() => {
    const video = ref.current;
    if (!video || !userId) return;
    let running = false;
    let last = performance.now();
    let pending: WatchDays = {};
    const storageKey = keyFor(userId);
    let cached = "";
    function flush() {
      if (!Object.keys(pending).length) return;
      let raw = cached;
      try { raw = localStorage.getItem(storageKey) ?? cached; } catch { /* In-memory fallback. */ }
      const days = parseDays(raw);
      for (const [day, seconds] of Object.entries(pending)) days[day] = (days[day] ?? 0) + seconds;
      cached = JSON.stringify(days);
      save(cached);
      pending = {};
    }
    function tick() {
      const next = performance.now();
      if (running && !video!.paused && !video!.ended && !video!.seeking && document.visibilityState === "visible") {
        const seconds = Math.min((next - last) / 1000, 2);
        const key = watchDateKey(new Date());
        pending[key] = (pending[key] ?? 0) + Math.max(0, seconds);
      }
      last = next;
    }
    const start = () => { last = performance.now(); running = true; };
    const stop = () => { tick(); running = false; flush(); };
    const visibility = () => {
      if (document.visibilityState !== "visible") stop();
      else if (!video.paused && !video.ended && video.readyState >= 3) start();
    };
    video.addEventListener("playing", start);
    video.addEventListener("pause", stop);
    video.addEventListener("ended", stop);
    video.addEventListener("waiting", stop);
    video.addEventListener("seeking", stop);
    video.addEventListener("seeked", visibility);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", stop);
    const timer = window.setInterval(() => { tick(); flush(); }, 1000);
    return () => {
      stop();
      window.clearInterval(timer);
      video.removeEventListener("playing", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("ended", stop);
      video.removeEventListener("waiting", stop);
      video.removeEventListener("seeking", stop);
      video.removeEventListener("seeked", visibility);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", stop);
    };
  // Subscription save writes to this user key and does not depend on render state.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, ref]);
}
