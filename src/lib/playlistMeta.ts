import synced from "@/data/playlistMeta.json";

/** Details shown in a playlist's hover card. Every field is optional. */
export interface PlaylistMeta {
  songs?: number;
  description?: string;
  image?: string;
  owner?: string;
  /** First few tracks, for a peek at what's inside. */
  preview?: { title: string; artist?: string }[];
  tags?: string[];
}

/**
 * Stable key for a playlist URL: the platform's playlist ID where there is one, so share
 * links with different `si=` tracking params still match. Mirrors scripts/sync-playlist-meta.mjs.
 */
export function playlistKey(url: string): string {
  try {
    const u = new URL(url);
    const list = u.searchParams.get("list");
    if (list) return `yt:${list}`;
    const spotify = u.pathname.match(/\/playlist\/([A-Za-z0-9]+)/);
    if (u.hostname.includes("spotify.com") && spotify) return `sp:${spotify[1]}`;
    return `url:${u.hostname}${u.pathname}`.replace(/\/$/, "");
  } catch {
    return `url:${url}`;
  }
}

/** Data from `npm run playlists:sync` (YouTube Data API, Spotify/SoundCloud oEmbed). */
export function getSyncedMeta(url: string): PlaylistMeta {
  return (synced as Record<string, PlaylistMeta>)[playlistKey(url)] ?? {};
}

/** Accepts "54", 54 or "54 songs" from a sheet cell. */
export function parseSongCount(value: unknown): number | undefined {
  const n = typeof value === "number" ? value : parseInt(String(value ?? "").replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** "rock, indie;  live" → ["rock", "indie", "live"] */
export function parseTags(value: unknown): string[] | undefined {
  if (typeof value !== "string") return undefined;
  const tags = value
    .split(/[,;]/)
    .map((t) => t.trim())
    .filter(Boolean);
  return tags.length ? tags : undefined;
}
