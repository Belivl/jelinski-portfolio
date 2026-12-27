import { createElement, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  AudioWaveform,
  Coffee,
  Drum,
  Flag,
  Globe,
  Guitar,
  Heart,
  House,
  Lightbulb,
  MicVocal,
  Moon,
  Music,
  Piano,
  Radio,
  Speaker,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { getExternalDataWithFallback } from "@/lib/googleSheets";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  getSyncedMeta,
  playlistKey,
  parseSongCount,
  parseTags,
  type PlaylistMeta,
} from "@/lib/playlistMeta";

/** A row of the "Playlists" sheet. description, songs and tags are optional extra columns. */
interface SheetRow {
  id?: string;
  title?: string;
  url?: string;
  thumbnail?: string;
  platform?: string;
  visible?: boolean | string;
  description?: string;
  songs?: number | string;
  tags?: string;
}

interface Playlist extends PlaylistMeta {
  id: string;
  title: string;
  url: string;
  platform: string;
}

const PLATFORM_ACCENT: Record<string, string> = {
  youtube: "#ff4e45",
  spotify: "#1ed760",
  soundcloud: "#ff7700",
};

/**
 * Icon for a playlist without a cover, picked from words in its title (titles come from the
 * sheet, so this matches keywords rather than exact names). First match wins: keep the more
 * specific genres ("International Rap", "PL Rap") above the general ones ("Rap").
 */
const GENRE_ICONS: [RegExp, LucideIcon][] = [
  [/international|world|global/, Globe],
  [/\bpl\b|polsk|polish/, Flag],
  [/\brap|hip.?hop|\btrap\b/, MicVocal],
  [/big room|festival/, Speaker],
  [/house/, House],
  [/drum+ ?(&|and|n) ?bass|\bdnb\b|jungle/, Drum],
  [/dubstep|bass|riddim/, AudioWaveform],
  [/electro|edm|techno|trance/, Zap],
  [/rock|metal|punk|grunge/, Guitar],
  [/indie|\balt(ernative)?\b/, Radio],
  [/shadow|dark|night/, Moon],
  [/oswiec|enlighten/, Lightbulb],
  [/jazz|piano|classical/, Piano],
  [/chill|lo.?fi|ambient|coffee/, Coffee],
  [/love|romance/, Heart],
];

function genreIcon(title: string): LucideIcon {
  // Lower-case and strip diacritics, so "Oświecenie" matches "oswiec"
  const key = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return GENRE_ICONS.find(([re]) => re.test(key))?.[1] ?? Music;
}

function GenreIcon({ title, className }: { title: string; className?: string }) {
  return createElement(genreIcon(title), { className, "aria-hidden": true });
}

const fallbackRows = (): SheetRow[] =>
  siteConfig.playlist.map((p, i) => ({ ...p, id: `local-${i}` }));

/** Sheet values win over synced data, so a playlist can be corrected by hand. */
function toPlaylist(row: SheetRow, index: number): Playlist {
  const url = row.url ?? "";
  const synced = getSyncedMeta(url);
  return {
    id: row.id || `track-${index}`,
    title: row.title || "Playlist",
    url,
    platform: row.platform || "",
    songs: parseSongCount(row.songs) ?? synced.songs,
    description: row.description?.trim() || synced.description,
    image: row.thumbnail || synced.image,
    owner: synced.owner,
    preview: synced.preview,
    tags: parseTags(row.tags) ?? synced.tags,
  };
}

const isVisible = (row: SheetRow) =>
  row.visible === undefined ||
  row.visible === true ||
  String(row.visible).toUpperCase() === "TRUE";

export function PlaylistGrid() {
  const { t } = useLanguage();
  const [rows, setRows] = useState<SheetRow[]>(fallbackRows);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getExternalDataWithFallback<SheetRow>(
      siteConfig.externalData.sheetID,
      siteConfig.externalData.playlistId,
      fallbackRows(),
      siteConfig.externalData.useExternal,
    ).then((data) => {
      if (!alive) return;
      setRows(data);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  // The same playlist shared twice (different `si=` links) shows once: first row wins.
  const playlists = useMemo(() => {
    const seen = new Set<string>();
    return rows
      .filter(isVisible)
      .map(toPlaylist)
      .filter((p) => {
        const key = playlistKey(p.url);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  }, [rows]);

  return (
    <section
      className="max-w-3xl mx-auto mt-24"
      aria-labelledby="playlists-heading"
    >
      <h2
        id="playlists-heading"
        className="pb-12 text-3xl sm:text-5xl font-bold text-neutral-900 dark:text-white text-center mx-auto text-balance"
      >
        {t.about.playlist}
      </h2>

      <ul
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 gap-3 transition-opacity duration-500",
          loading ? "opacity-60" : "opacity-100",
        )}
      >
        {playlists.map((playlist, index) => (
          <PlaylistKey key={playlist.id} playlist={playlist} index={index} />
        ))}
      </ul>
    </section>
  );
}

function useSongLabel() {
  const { t, language } = useLanguage();
  const rules = useMemo(() => new Intl.PluralRules(language), [language]);
  return (n: number) => {
    const forms = t.about.playlistSongs as Record<string, string>;
    return `${n} ${forms[rules.select(n)] ?? forms.other}`;
  };
}

/** One playlist as a key: cover, title, platform and size; details in a card on hover/focus. */
function PlaylistKey({
  playlist,
  index,
}: {
  playlist: Playlist;
  index: number;
}) {
  const { t } = useLanguage();
  const reducedMotion = useReducedMotion();
  const songLabel = useSongLabel();
  const accent = PLATFORM_ACCENT[playlist.platform.toLowerCase()] ?? "#f59e0b";
  const hasDetails = Boolean(
    playlist.songs ||
    playlist.description ||
    playlist.image ||
    playlist.preview?.length ||
    playlist.tags?.length,
  );

  const key = (
    <KeyCapButton
      href={playlist.url}
      target="_blank"
      rel="noopener noreferrer"
      size="auto"
      aria-label={`${playlist.title}${playlist.platform ? `, ${playlist.platform}` : ""}${
        playlist.songs ? `, ${songLabel(playlist.songs)}` : ""
      }`}
      socketClassName="flex w-full rounded-[16px]"
      className="w-full h-[4.5rem] rounded-[11px]"
      innerClassName="justify-start gap-3.5 rounded-[9px] pl-2.5 pr-4 normal-case tracking-normal"
    >
      <span className="relative size-[3.25rem] shrink-0 overflow-hidden rounded-[6px] border border-black/70 bg-white dark:bg-neutral-900 shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
        {playlist.image ? (
          <img
            src={playlist.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover grayscale-[35%] transition-[filter] duration-300 group-hover:grayscale-0"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center">
            <GenreIcon title={playlist.title} className="size-5 text-neutral-500 transition-colors group-hover:text-neutral-700 dark:group-hover:text-neutral-300" />
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-sato text-[0.95rem] font-semibold text-neutral-900 dark:text-neutral-100">
          {playlist.title}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-500">
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ background: accent }}
            aria-hidden="true"
          />
          <span className="truncate">{playlist.platform}</span>
          {playlist.songs ? (
            <span className="shrink-0 tabular-nums">
              {songLabel(playlist.songs)}
            </span>
          ) : null}
        </span>
      </span>

      <ArrowUpRight
        aria-hidden="true"
        className="size-4 shrink-0 text-neutral-500 transition-[transform,color] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-800 dark:group-hover:text-neutral-200"
      />
    </KeyCapButton>
  );

  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: reducedMotion ? 0 : Math.min(index, 8) * 0.04,
        duration: 0.35,
      }}
    >
      {hasDetails ? (
        <Tooltip delayDuration={250}>
          <TooltipTrigger asChild>
            <div>{key}</div>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            sideOffset={8}
            collisionPadding={16}
            className="w-80 max-w-[calc(100vw-2rem)] rounded-xl border-black/10 dark:border-white/10 bg-background dark:bg-neutral-950 p-0 text-left [text-wrap:wrap] shadow-[0_18px_40px_rgba(0,0,0,0.6)]"
          >
            <PlaylistCard
              playlist={playlist}
              accent={accent}
              songLabel={songLabel}
              openOn={t.about.playlistOpenOn}
              startsWith={t.about.playlistStartsWith}
              by={t.about.playlistBy}
            />
          </TooltipContent>
        </Tooltip>
      ) : (
        key
      )}
    </motion.li>
  );
}

function PlaylistCard({
  playlist,
  accent,
  songLabel,
  openOn,
  startsWith,
  by,
}: {
  playlist: Playlist;
  accent: string;
  songLabel: (n: number) => string;
  openOn: string;
  startsWith: string;
  by: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl text-neutral-800 dark:text-neutral-200">
      {playlist.image && (
        <div className="relative aspect-video w-full overflow-hidden bg-white dark:bg-neutral-900">
          <img
            src={playlist.image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/10 to-transparent" />
          {playlist.songs ? (
            <span className="absolute bottom-2.5 right-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm">
              {songLabel(playlist.songs)}
            </span>
          ) : null}
        </div>
      )}

      <div className="space-y-3 p-4">
        <div>
          <p className="font-sato text-base font-semibold leading-tight text-neutral-900 dark:text-white">
            {playlist.title}
          </p>
          {(playlist.owner || (!playlist.image && playlist.songs)) && (
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
              {playlist.owner && `${by} ${playlist.owner}`}
              {playlist.owner && !playlist.image && playlist.songs ? ", " : ""}
              {!playlist.image && playlist.songs
                ? songLabel(playlist.songs)
                : ""}
            </p>
          )}
        </div>

        {playlist.description && (
          <p className="line-clamp-3 text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
            {playlist.description}
          </p>
        )}

        {playlist.preview && playlist.preview.length > 0 && (
          <div>
            <p className="mb-1.5 text-[11px] text-neutral-500">{startsWith}</p>
            <ol className="space-y-1">
              {playlist.preview.map((track, i) => (
                <li key={`${track.title}-${i}`} className="flex gap-2 text-xs">
                  <span className="w-3 shrink-0 tabular-nums text-neutral-600">
                    {i + 1}
                  </span>
                  <span className="min-w-0 truncate">
                    <span className="text-neutral-800 dark:text-neutral-200">
                      {track.title}
                    </span>
                    {track.artist && (
                      <span className="text-neutral-500"> {track.artist}</span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {playlist.tags && playlist.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {playlist.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-black/10 dark:border-white/10 px-2 py-0.5 text-[11px] text-neutral-700 dark:text-neutral-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <p className="flex items-center gap-1.5 border-t border-black/5 dark:border-white/5 pt-3 text-[11px] text-neutral-600 dark:text-neutral-400">
          <span
            className="size-1.5 rounded-full"
            style={{ background: accent }}
            aria-hidden="true"
          />
          {openOn} {playlist.platform || "web"}
          <ArrowUpRight className="size-3" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}
