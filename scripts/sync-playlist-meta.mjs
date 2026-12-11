#!/usr/bin/env node
/**
 * Collects details for the About page music playlists (song count, description, cover,
 * first tracks) and writes them to src/data/playlistMeta.json, which PlaylistGrid merges
 * with the Google Sheet rows. Re-run after adding or changing playlists:
 *
 *   npm run playlists:sync
 *
 * Sources (official APIs only):
 *   - YouTube Data API v3: needs YOUTUBE_API_KEY in .env (server-side only, never VITE_*).
 *     Without it, YouTube playlists are skipped and keep any data already in the file.
 *   - Spotify oEmbed and SoundCloud oEmbed: public, no key. Title, cover, owner.
 *
 * Playlists come from the same public Google Sheet the site reads (sheet ID and tab from
 * src/config/site.ts), plus the local fallback list in that file.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "src/data/playlistMeta.json");
const SITE = path.join(root, "src/config/site.ts");
const PREVIEW_TRACKS = 3;

/** Same keying as src/lib/playlistMeta.ts: platform playlist ID where there is one. */
export function playlistKey(url) {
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

async function readPlaylistUrls() {
  const site = await readFile(SITE, "utf8");
  const sheetId = site.match(/sheetID:\s*'([^']+)'/)?.[1];
  const gid = site.match(/playlistId:\s*'([^']+)'/)?.[1];
  const urls = new Set([...site.matchAll(/url:\s*'(https:\/\/[^']+)'/g)].map((m) => m[1]));

  if (sheetId && gid) {
    try {
      const res = await fetch(
        `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&gid=${gid}&headers=1`,
      );
      const text = await res.text();
      const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
      const cols = json.table.cols.map((c) => c.label);
      const urlCol = cols.indexOf("url");
      for (const row of json.table.rows) {
        const url = row.c?.[urlCol]?.v;
        if (typeof url === "string" && url.startsWith("http")) urls.add(url);
      }
    } catch (err) {
      console.warn(`! Could not read the Google Sheet (${err.message}); using site.ts only.`);
    }
  }
  return [...urls];
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

const bestThumb = (thumbs = {}) =>
  (thumbs.maxres ?? thumbs.standard ?? thumbs.high ?? thumbs.medium ?? thumbs.default)?.url;

async function youtubeMeta(ids, key) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const data = await getJson(
      `https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&maxResults=50&id=${batch.join(",")}&key=${key}`,
    );
    for (const item of data.items ?? []) {
      out[item.id] = {
        songs: item.contentDetails?.itemCount,
        description: item.snippet?.description?.trim() || undefined,
        image: bestThumb(item.snippet?.thumbnails),
        owner: item.snippet?.channelTitle,
      };
    }
  }
  for (const id of Object.keys(out)) {
    try {
      const items = await getJson(
        `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=${PREVIEW_TRACKS + 2}&playlistId=${id}&key=${key}`,
      );
      out[id].preview = (items.items ?? [])
        .map((it) => it.snippet)
        .filter((s) => s && s.title !== "Private video" && s.title !== "Deleted video")
        .slice(0, PREVIEW_TRACKS)
        .map((s) => ({ title: s.title, artist: s.videoOwnerChannelTitle?.replace(/ - Topic$/, "") }));
    } catch (err) {
      console.warn(`! YouTube tracks for ${id}: ${err.message}`);
    }
  }
  return out;
}

async function oembedMeta(url) {
  const endpoint = url.includes("spotify.com")
    ? `https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`
    : url.includes("soundcloud.com")
      ? `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(url)}`
      : null;
  if (!endpoint) return null;
  const data = await getJson(endpoint);
  return {
    // SoundCloud answers with a generic placeholder when a set has no artwork.
    image: /placeholder/i.test(data.thumbnail_url ?? "") ? undefined : data.thumbnail_url,
    owner: data.author_name,
    description: data.description?.trim() || undefined,
  };
}

const prune = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ""));

async function main() {
  const urls = await readPlaylistUrls();
  let existing = {};
  try {
    existing = JSON.parse(await readFile(OUT, "utf8"));
  } catch {
    // first run
  }
  const meta = { ...existing };
  const key = process.env.YOUTUBE_API_KEY;

  const ytIds = [...new Set(urls.map(playlistKey).filter((k) => k.startsWith("yt:")).map((k) => k.slice(3)))];
  if (ytIds.length && !key) {
    console.warn(`! YOUTUBE_API_KEY not set: skipping ${ytIds.length} YouTube playlists.`);
  } else if (ytIds.length) {
    const yt = await youtubeMeta(ytIds, key);
    for (const [id, data] of Object.entries(yt)) meta[`yt:${id}`] = prune(data);
    console.log(`✓ YouTube: ${Object.keys(yt).length}/${ytIds.length} playlists`);
  }

  for (const url of urls) {
    const k = playlistKey(url);
    if (k.startsWith("yt:")) continue;
    try {
      const data = await oembedMeta(url);
      if (data) {
        meta[k] = prune({ ...meta[k], ...data });
        console.log(`✓ ${k}`);
      }
    } catch (err) {
      console.warn(`! ${k}: ${err.message}`);
    }
  }

  const sorted = Object.fromEntries(Object.entries(meta).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(OUT, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`Wrote ${Object.keys(sorted).length} entries to ${path.relative(root, OUT)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
