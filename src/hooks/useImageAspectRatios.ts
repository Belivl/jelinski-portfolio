import { useEffect, useReducer, useState } from "react";

/**
 * Learns width/height ratios for a list of image URLs by loading a tiny
 * (32px wide) ImageKit thumbnail of each. Photos carry no stored dimensions,
 * and a masonry layout needs them *before* the full images load.
 *
 * Ratios are cached for the whole session, so revisiting a page or filter is instant.
 */

const ratioCache = new Map<string, number>();
const pending = new Map<string, Promise<void>>();
const failed = new Set<string>();

const IMAGEKIT_ENDPOINT = "https://ik.imagekit.io/j3l1n5k1";
const PROBE_TRANSFORM = "w-32,q-20";

function probeUrl(url: string): string {
  if (url.includes("ik.imagekit.io")) {
    try {
      const u = new URL(url);
      u.searchParams.set("tr", PROBE_TRANSFORM);
      return u.toString();
    } catch {
      return url;
    }
  }
  // Bare ImageKit paths (e.g. "photography/2021/x.avif"), as SmartImage treats them.
  if (!url.startsWith("http") && !url.startsWith("/")) {
    return `${IMAGEKIT_ENDPOINT}/${url.replace(/^\/+/, "")}?tr=${PROBE_TRANSFORM}`;
  }
  return url;
}

function probe(url: string): Promise<void> {
  const existing = pending.get(url);
  if (existing) return existing;
  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        ratioCache.set(url, img.naturalWidth / img.naturalHeight);
      } else {
        failed.add(url);
      }
      resolve();
    };
    // On failure the layout falls back to an estimated ratio for this photo.
    img.onerror = () => {
      failed.add(url);
      resolve();
    };
    img.src = probeUrl(url);
  });
  pending.set(url, p);
  return p;
}

/**
 * @param urls      image URLs to measure
 * @param maxWaitMs after this, report `ready` even if some probes are still in flight
 * @returns `ratios` (url → width/height) and `ready`: all measured, or the wait expired.
 *          Probes that finish late still trigger a re-render with the better ratio.
 */
export function useImageAspectRatios(urls: string[], maxWaitMs = 1200) {
  const key = urls.join("\n");
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const [timedOutKey, setTimedOutKey] = useState<string | null>(null);

  useEffect(() => {
    const missing = (key ? key.split("\n") : []).filter(
      (u) => !ratioCache.has(u) && !failed.has(u),
    );
    if (missing.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => setTimedOutKey(key), maxWaitMs);
    for (const url of missing) {
      probe(url).then(() => {
        if (!cancelled) bump();
      });
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [key, maxWaitMs]);

  // Read straight from the session cache on every render.
  const ratios = new Map<string, number>();
  for (const u of urls) {
    const r = ratioCache.get(u);
    if (r) ratios.set(u, r);
  }
  const allKnown = urls.every((u) => ratioCache.has(u) || failed.has(u));
  return { ratios, ready: allKnown || timedOutKey === key };
}
