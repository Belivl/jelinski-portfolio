import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { SmartImage } from "@/components/ui/SmartImage";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { sprockets } from "@/components/sections/process/session";
import { CLIENT_SHOWCASE_CATEGORIES, type ShowcasePhoto } from "@/data/home";
import { useLanguage } from "@/lib/LanguageContext";
import { playKeyPress } from "@/lib/mechanicalAudio";

/**
 * Portrait frames for the strip: the Portraits offer's own photos, upright ones only, one per
 * session (the date folder in the ImageKit path), so the strip shows range and follows
 * whatever the offer currently shows.
 */
const PORTRAITS: ShowcasePhoto[] = (() => {
  const photos = CLIENT_SHOWCASE_CATEGORIES.find((c) => c.id === "portraits")?.photos ?? [];
  const seen = new Set<string>();
  return photos.filter((photo) => {
    if (photo.orientation === "landscape") return false;
    const session = photo.url.match(/photography\/(\d{4}\/[^/]+)\//)?.[1] ?? photo.url;
    if (seen.has(session)) return false;
    seen.add(session);
    return true;
  });
})();

const SIDE = 4;
const LEFT = PORTRAITS.slice(0, SIDE);
const RIGHT = PORTRAITS.slice(SIDE, SIDE * 2);
/** What the missing frame can develop into: sessions not already on the strip. */
const DEVELOP_POOL = PORTRAITS.length > SIDE * 2 ? PORTRAITS.slice(SIDE * 2) : PORTRAITS;

const FRAME_SIZE = "relative aspect-2/3 w-28 shrink-0 overflow-hidden sm:w-36 md:w-44";

function Frame({ photo }: { photo: ShowcasePhoto }) {
  return (
    <div className={`${FRAME_SIZE} bg-neutral-900`}>
      <SmartImage
        src={photo.url}
        alt=""
        priority
        draggable={false}
        objectPosition={photo.objectPosition ?? "50% 30%"}
        sizes="(min-width: 768px) 176px, 112px"
        transformation={[{ quality: 70 }]}
        showAltOnHover={false}
        className="pointer-events-none absolute h-full w-full object-cover"
      />
    </div>
  );
}

/** Overexposed frame with a light leak bleeding in from the top-left edge. */
const FOG =
  "radial-gradient(120% 80% at 0% 0%, rgba(239,68,68,0.85) 0%, rgba(245,158,11,0.75) 35%, transparent 70%), radial-gradient(90% 70% at 100% 100%, rgba(245,158,11,0.45) 0%, transparent 65%), #f3e6cf";

/**
 * The frame that never developed. Clicking it develops a portrait from another session out of
 * the white, like a print in the tray; clicking again fogs it back to 404.
 */
function MissingFrame({ wasDragged }: { wasDragged: () => boolean }) {
  const { t } = useLanguage();
  const reduceMotion = useReducedMotion();
  // -1 = fogged; otherwise the index into DEVELOP_POOL
  const [developed, setDeveloped] = useState(-1);
  const nextIndex = useRef(0);
  const photo = developed >= 0 ? DEVELOP_POOL[developed] : undefined;

  const toggle = () => {
    if (wasDragged()) return;
    playKeyPress();
    if (photo) {
      setDeveloped(-1);
    } else {
      setDeveloped(nextIndex.current);
      nextIndex.current = (nextIndex.current + 1) % DEVELOP_POOL.length;
    }
  };

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={photo ? t.notFound.fogFrame : t.notFound.developFrame}
      initial={reduceMotion ? false : { opacity: 0, filter: "brightness(2.2)" }}
      animate={{ opacity: 1, filter: "brightness(1)" }}
      transition={{ duration: 1.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      className={`${FRAME_SIZE} group grid cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500`}
      style={{ background: FOG }}
    >
      <span className="pointer-events-none absolute inset-0 bg-[url('/noise.svg')] opacity-40 mix-blend-multiply" />
      <span className="pointer-events-none relative font-sato text-5xl font-black tracking-tighter text-neutral-950/25 transition-colors duration-300 group-hover:text-neutral-950/40 sm:text-6xl md:text-7xl">
        404
      </span>

      <AnimatePresence>
        {photo && (
          <motion.span
            key={photo.url}
            className="pointer-events-none absolute inset-0"
            // Developer tray: the print comes up from blank white, warm first, then true colour
            initial={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 0, filter: "brightness(2.6) sepia(0.9) contrast(0.6)" }
            }
            animate={{ opacity: 1, filter: "brightness(1) sepia(0) contrast(1)" }}
            exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 1.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <SmartImage
              src={photo.url}
              alt=""
              priority
              draggable={false}
              objectPosition={photo.objectPosition ?? "50% 30%"}
              sizes="(min-width: 768px) 176px, 112px"
              transformation={[{ quality: 70 }]}
              showAltOnHover={false}
              className="absolute h-full w-full object-cover"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function NotFound() {
  const { t } = useLanguage();
  const nf = t.notFound;
  const viewportRef = useRef<HTMLDivElement>(null);
  // A drag that ends over the missing frame must not count as a click on it
  const dragged = useRef(false);

  return (
    <>
      <SEO title={nf.title} description={nf.description} />

      <section className="flex min-h-[calc(100svh-6rem)] flex-col items-center justify-center gap-14 overflow-x-clip py-16 md:gap-16">
        {/* Flex centring overflows evenly, so the missing frame starts in the middle */}
        <div
          ref={viewportRef}
          className="relative flex w-full justify-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]"
        >
          <motion.div
            drag="x"
            dragConstraints={viewportRef}
            dragElastic={0.12}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={() => {
              // Let the click that ends this drag pass first, then accept clicks again
              window.setTimeout(() => {
                dragged.current = false;
              }, 0);
            }}
            className="relative w-max shrink-0 cursor-grab touch-pan-y bg-[#0a0a0a] px-2 py-[22px] active:cursor-grabbing"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[18px] bg-repeat-x"
              style={{ backgroundImage: sprockets }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[18px] bg-repeat-x"
              style={{ backgroundImage: sprockets }}
            />
            <div className="flex gap-2">
              {LEFT.map((photo) => (
                <Frame key={photo.url} photo={photo} />
              ))}
              <MissingFrame wasDragged={() => dragged.current} />
              {RIGHT.map((photo) => (
                <Frame key={photo.url} photo={photo} />
              ))}
            </div>
          </motion.div>
        </div>

        <div className="flex max-w-xl flex-col items-center px-6 text-center">
          <h1
            className="font-sato text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl"
            style={{ textWrap: "balance" }}
          >
            {nf.heading}
          </h1>
          <p
            className="mt-4 max-w-md text-lg text-neutral-400"
            style={{ textWrap: "pretty" }}
          >
            {nf.description}
          </p>

          <KeyCapSocket className="mt-10 flex-col gap-1 sm:flex-row">
            <KeyCapButton
              to="/gallery?view=photos"
              withSocket={false}
              size="lg"
              className="w-full sm:w-auto"
              trackEvent="cta-portfolio"
              trackData={{ section: "404" }}
            >
              {nf.viewGallery}
            </KeyCapButton>
            <KeyCapButton
              to="/contact"
              variant="gold"
              withSocket={false}
              size="lg"
              className="w-full sm:w-auto"
              trackEvent="cta-book"
              trackData={{ section: "404" }}
            >
              <span className="flex items-center gap-2">
                {nf.contactUs}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 stroke-3 text-neutral-900 transition-transform duration-150 group-hover:-rotate-45"
                />
              </span>
            </KeyCapButton>
          </KeyCapSocket>

          <Link
            to="/"
            className="mt-6 rounded-sm text-sm text-neutral-500 underline-offset-4 transition-colors hover:text-neutral-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
          >
            {nf.backHome}
          </Link>
        </div>
      </section>
    </>
  );
}
