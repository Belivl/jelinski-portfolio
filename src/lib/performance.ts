/**
 * Lite mode for weak devices.
 *
 * When `<html>` has the `perf-lite` class, the site drops its most expensive
 * effects (see the `html.perf-lite` rules in index.css and `usePerfLite()` users):
 * the full-screen blended grain overlay, backdrop-filter blurs, the gold keycaps'
 * WebGL glow loop, the polaroid stack autoplay and the hero's zoom-in.
 *
 * How it gets turned on:
 * 1. Before first paint, an inline script in index.html applies the same rules as
 *    `staticLiteGuess()` (keep the two in sync).
 * 2. After load, `startPerfMonitor()` measures frame times while the user scrolls.
 *    If too many frames are dropped it switches lite on and remembers that for the
 *    next visit (localStorage `perf-auto`).
 *
 * Manual override for testing: add `?perf=lite` or `?perf=full` to any URL. The
 * choice is saved in localStorage `perf`; `?perf=auto` clears it.
 */
import { useSyncExternalStore } from "react";

const CLASS = "perf-lite";
const OVERRIDE_KEY = "perf";
const AUTO_KEY = "perf-auto";

type Override = "lite" | "full" | null;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* private mode: ignore */
  }
}

function getOverride(): Override {
  const v = readStorage(OVERRIDE_KEY);
  return v === "lite" || v === "full" ? v : null;
}

/** Hardware hints. Mirrors the inline script in index.html. */
export function staticLiteGuess(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  // Chrome reports deviceMemory rounded down to a power of two and capped at 8,
  // so 4 means "under 8 GB": typical of mid and low range phones.
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 4) return true;
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 4) return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  return readStorage(AUTO_KEY) === "lite";
}

// ---- tiny store so components re-render when lite mode flips ----

const listeners = new Set<() => void>();

export function isPerfLite(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains(CLASS);
}

function setPerfLite(on: boolean) {
  if (isPerfLite() === on) return;
  document.documentElement.classList.toggle(CLASS, on);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** True when the device runs in lite mode. Re-renders when the monitor switches it on. */
export function usePerfLite(): boolean {
  return useSyncExternalStore(subscribe, isPerfLite, () => false);
}

// ---- runtime monitor ----

/** Frames slower than this count as dropped (~2 frames at 60 Hz). */
const SLOW_FRAME_MS = 34;
/** Scroll frames to collect before deciding. */
const SAMPLE_FRAMES = 120;
/** Share of dropped frames that switches lite on. */
const SLOW_SHARE = 0.25;

let started = false;

/**
 * Applies the URL/localStorage override, then (unless overridden or already lite)
 * watches frame times during scrolling and switches lite on if the device can't keep up.
 * Call once at startup.
 */
export function startPerfMonitor() {
  if (started || typeof window === "undefined") return;
  started = true;

  const param = new URLSearchParams(window.location.search).get("perf");
  if (param === "lite" || param === "full") writeStorage(OVERRIDE_KEY, param);
  if (param === "auto") {
    writeStorage(OVERRIDE_KEY, null);
    writeStorage(AUTO_KEY, null);
  }

  const override = getOverride();
  if (override) {
    setPerfLite(override === "lite");
    return;
  }
  setPerfLite(staticLiteGuess());
  if (isPerfLite()) return;

  let lastScroll = 0;
  let last = 0;
  let raf = 0;
  let frames = 0;
  let slow = 0;

  const onScroll = () => {
    lastScroll = performance.now();
    if (!raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const stop = () => {
    window.removeEventListener("scroll", onScroll);
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const tick = (now: number) => {
    // Only sample while the user is actively scrolling and the tab is visible.
    if (now - lastScroll > 150 || document.hidden) {
      raf = 0;
      return;
    }
    if (last) {
      const dt = now - last;
      // Ignore huge gaps (tab switch, GC pause right after navigation).
      if (dt < 500) {
        frames++;
        if (dt > SLOW_FRAME_MS) slow++;
      }
    }
    last = now;

    if (frames >= SAMPLE_FRAMES) {
      if (slow / frames >= SLOW_SHARE) {
        setPerfLite(true);
        writeStorage(AUTO_KEY, "lite");
        stop();
        return;
      }
      // Healthy window: start a fresh one (pages differ; keep watching).
      frames = 0;
      slow = 0;
    }
    raf = requestAnimationFrame(tick);
  };

  // Let the initial load (hydration, image decode) settle before judging.
  const begin = () =>
    window.setTimeout(() => window.addEventListener("scroll", onScroll, { passive: true }), 1500);
  if (document.readyState === "complete") begin();
  else window.addEventListener("load", begin, { once: true });
}
