import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Disc, Play } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { siteConfig } from "@/config/site";
import { getExternalDataWithFallback } from "@/lib/googleSheets";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";

interface ObsessionData {
  title: string;
  artist: string;
  album: string;
  url: string;
}

const DEFAULT_OBSESSION: ObsessionData = {
  title: "Bird of Paradise",
  artist: "Graveyard",
  album: "",
  url: "https://open.spotify.com/embed/track/2gF4D4UkMzqLYBoiWG2luc?utm_source=generator&theme=0",
};

type ObsessionSource =
  | { kind: "spotify"; embedUrl: string }
  | { kind: "youtube"; videoId: string }
  | { kind: "link"; url: string };

/** open.spotify.com/(intl-xx/)?{track|album|playlist|episode}/ID → the embeddable player URL. */
function toSpotifyEmbed(url: string): string {
  let embed = url.replace(
    /open\.spotify\.com\/intl-[a-z-]+\//i,
    "open.spotify.com/",
  );
  if (!embed.includes("/embed/"))
    embed = embed.replace("open.spotify.com/", "open.spotify.com/embed/");
  if (!embed.includes("utm_source="))
    embed += (embed.includes("?") ? "&" : "?") + "utm_source=generator&theme=0";
  return embed;
}

/** Video ID from youtube.com/watch?v=, music.youtube.com, youtu.be/, /shorts/, /embed/ or /live/ links. */
function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\.|^music\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v) return v;
      const match = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{6,})/);
      return match?.[1] ?? null;
    }
  } catch {
    // not a URL
  }
  return null;
}

function resolveSource(rawUrl: string): ObsessionSource {
  const url = (rawUrl || DEFAULT_OBSESSION.url).trim();
  if (url.includes("spotify.com/"))
    return { kind: "spotify", embedUrl: toSpotifyEmbed(url) };
  const videoId = getYouTubeId(url);
  if (videoId) return { kind: "youtube", videoId };
  return { kind: "link", url };
}

export function CurrentObsession() {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  // Below sm, Spotify's embed lays out as its compact 80px player
  const [isPhone, setIsPhone] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 639px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsPhone(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const { settings } = useSiteSettings();
  const [sheetObsession, setSheetObsession] = useState<ObsessionData | null>(
    null,
  );

  useEffect(() => {
    if (settings?.obsession) return;

    let isMounted = true;
    const loadObsession = async () => {
      const data = await getExternalDataWithFallback<
        Partial<ObsessionData & { visible?: boolean | string }>
      >(
        siteConfig.externalData.sheetID,
        siteConfig.externalData.obsessionsId,
        [DEFAULT_OBSESSION],
        siteConfig.externalData.useExternal,
      );

      const validRow =
        data.find(
          (row) =>
            row.visible === undefined ||
            row.visible === true ||
            String(row.visible).toUpperCase() === "TRUE",
        ) || data[0];

      if (validRow && isMounted) {
        setSheetObsession({
          title: validRow.title || DEFAULT_OBSESSION.title,
          artist: validRow.artist || DEFAULT_OBSESSION.artist,
          album: validRow.album || DEFAULT_OBSESSION.album || "",
          url: validRow.url || DEFAULT_OBSESSION.url,
        });
      }
    };

    loadObsession();
    return () => {
      isMounted = false;
    };
  }, [settings?.obsession]);

  const obsession: ObsessionData = useMemo(() => {
    if (settings?.obsession) {
      return {
        title: settings.obsession.title || DEFAULT_OBSESSION.title,
        artist: settings.obsession.artist || DEFAULT_OBSESSION.artist,
        album: settings.obsession.album || "",
        url: settings.obsession.url || DEFAULT_OBSESSION.url,
      };
    }
    return sheetObsession || DEFAULT_OBSESSION;
  }, [settings?.obsession, sheetObsession]);

  const source = useMemo(() => resolveSource(obsession.url), [obsession.url]);

  if (settings?.obsession?.isVisible === false) {
    return null;
  }

  return (
    <section className="pt-36 pb-8 max-w-3xl mx-auto">
      <h2 className="pb-12 text-3xl sm:text-5xl font-bold text-neutral-900 dark:text-white text-center mx-auto text-balance">
        {t.about.obsession}
      </h2>
      {/* Recessed key-cap socket: the Spotify player sits in it like a screen, YouTube as a key. */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        {source.kind === "spotify" ? (
          // Spotify's own player straight away: one click on its play button starts the song.
          // No socket around it, and the frame matches the player's height: Spotify's compact
          // 80px player on phones, the 152px one from sm up (a fixed 152 left an empty band on phones).
          <iframe
            title={`${obsession.title} by ${obsession.artist} on Spotify`}
            className="block w-full h-fit rounded-[12px] bg-black"
            data-testid="embed-iframe"
            // Transparent, so any space the player doesn't fill shows the page. Spotify's player is a
            // dark-scheme document; if the iframe's color-scheme differs, the browser paints an opaque
            // white backdrop behind it. Pinned to dark so it matches in both site themes.
            style={{ border: 0, colorScheme: "dark" }}
            src={source.embedUrl}
            width="100%"
            height={isPhone ? 80 : 152}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        ) : (
          <KeyCapSocket className="flex w-full flex-col items-stretch rounded-[18px] p-2">
            <AnimatePresence mode="wait">
              {!isPlaying ? (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <KeyCapButton
                    size="auto"
                    withSocket={false}
                    className="h-[136px] w-full rounded-[13px]"
                    innerClassName="justify-between gap-4 rounded-[11px] px-6 normal-case tracking-normal text-left"
                    aria-label={`${t.about.obsessionPlay}: ${obsession.title}, ${obsession.artist}`}
                    onClick={() => {
                      if (source.kind === "link")
                        window.open(
                          source.url,
                          "_blank",
                          "noopener,noreferrer",
                        );
                      else setIsPlaying(true);
                    }}
                  >
                    <div className="flex items-center gap-6 min-w-0">
                      <div className="w-20 h-20 shrink-0 bg-neutral-200 dark:bg-neutral-800 rounded-[7px] border border-black/20 dark:border-black/70 flex items-center justify-center shadow-2xl relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
                        {source.kind === "youtube" ? (
                          <img
                            src={`https://i.ytimg.com/vi/${source.videoId}/hqdefault.jpg`}
                            alt=""
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : (
                          <Disc className="w-10 h-10 text-neutral-500 group-hover:rotate-12 transition-transform duration-500" />
                        )}
                        {/* Subtle glass effect */}
                        <div className="absolute inset-0 bg-white/5 pointer-events-none" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-primary mb-1">
                          {t.about.obsessionNowPlaying}
                        </span>
                        <h3 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">
                          {obsession.title}
                        </h3>
                        <p className="text-neutral-600 dark:text-neutral-400 font-medium italic">
                          {obsession.artist}
                        </p>
                        {obsession.album && (
                          <p className="text-neutral-500 text-xs mt-1">
                            {obsession.album}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="w-12 h-12 shrink-0 bg-primary rounded-full flex items-center justify-center shadow-[0_3px_8px_rgba(0,0,0,0.6)] transition-transform group-hover:scale-105">
                      <Play className="w-5 h-5 text-primary-foreground fill-current ml-0.5" />
                    </span>
                  </KeyCapButton>
                </motion.div>
              ) : (
                <motion.div
                  key="player"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full aspect-video overflow-hidden rounded-[12px] bg-black"
                >
                  {/* Created by the click, so autoplay with sound is allowed: no second click. */}
                  <iframe
                    title={`${obsession.title} by ${obsession.artist} on YouTube`}
                    className="h-full w-full"
                    style={{ border: 0 }}
                    src={`https://www.youtube-nocookie.com/embed/${source.kind === "youtube" ? source.videoId : ""}?autoplay=1&rel=0&playsinline=1`}
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </KeyCapSocket>
        )}
      </motion.div>
    </section>
  );
}
