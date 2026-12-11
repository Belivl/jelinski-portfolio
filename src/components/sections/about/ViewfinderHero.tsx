import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { useLanguage } from "@/lib/LanguageContext";
import { playKeyPress } from "@/lib/mechanicalAudio";

export interface PortraitPhoto {
  src: string;
  /** Focal point for the crop, e.g. "50% 20%". */
  position?: string;
}

/** Viewfinder corner brackets, the same as on the contact page's map monitor. */
function Reticle() {
  const corner = "absolute w-5 h-5 border-white/40 pointer-events-none z-20";
  return (
    <>
      <span className={`${corner} top-3 left-3 border-t-2 border-l-2 rounded-tl-sm`} />
      <span className={`${corner} top-3 right-3 border-t-2 border-r-2 rounded-tr-sm`} />
      <span className={`${corner} bottom-3 left-3 border-b-2 border-l-2 rounded-bl-sm`} />
      <span className={`${corner} bottom-3 right-3 border-b-2 border-r-2 rounded-br-sm`} />
    </>
  );
}

/**
 * About page hero as a camera: the portrait sits in a viewfinder seated in the console bezel,
 * and the other portraits are keys below it. Pressing a key puts that photo in the viewfinder.
 */
export function ViewfinderHero({ photos }: { photos: PortraitPhoto[] }) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const photo = photos[index];
  const a = t.about.hero;

  const select = (i: number) => {
    if (i === index) return;
    playKeyPress();
    setIndex(i);
  };

  return (
    <section
      aria-labelledby="about-title"
      className="relative w-full rounded-3xl border border-neutral-700/60 bg-linear-to-b from-[#26282e] via-[#16181b] to-[#0c0d10] p-1.5 sm:p-2.5"
    >
      <div className="grid gap-2.5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <KeyCapSocket className="flex w-full">
          <div className="relative aspect-4/5 w-full overflow-hidden rounded-lg bg-black md:aspect-auto md:h-[540px]">
            <Reticle />
            {/* Inner shadow so the photo reads as sunk into the slot */}
            <div className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] shadow-[inset_0_3px_10px_rgba(0,0,0,0.9),inset_0_0_24px_rgba(0,0,0,0.6)]" />
            <AnimatePresence initial={false}>
              <motion.div
                key={photo.src}
                className="absolute inset-0"
                initial={reduced ? false : { opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <SmartImage
                  src={photo.src}
                  alt={a.photoAlt}
                  priority={index === 0}
                  objectPosition={photo.position ?? "50% 25%"}
                  showAltOnHover={false}
                  className="absolute inset-0 size-full object-cover"
                />
              </motion.div>
            </AnimatePresence>
            {/* Frame counter, like the remaining-shots count on a camera display */}
            <span className="absolute right-5 bottom-4 z-20 font-sato text-sm font-semibold tabular-nums text-white/80 drop-shadow">
              {index + 1}/{photos.length}
            </span>
          </div>
        </KeyCapSocket>

        <div className="flex flex-col justify-end gap-4 px-4 pt-4 pb-5 sm:px-6 md:py-8">
          <h1 id="about-title" className="font-sato text-5xl font-bold tracking-tight text-white md:text-6xl">
            {t.about.title}
          </h1>
          <p className="max-w-[34ch] text-pretty text-lg leading-relaxed text-neutral-300">{a.line}</p>
        </div>
      </div>

      <KeyCapSocket
        role="group"
        aria-label={a.photosLabel}
        className="mt-2.5 grid w-full grid-cols-5 gap-1.5 p-1.5"
      >
        {photos.map((p, i) => {
          const active = i === index;
          return (
            <KeyCapButton
              key={p.src}
              withSocket={false}
              size="auto"
              active={active}
              aria-pressed={active}
              aria-label={a.showPhoto.replace("{n}", String(i + 1))}
              onClick={() => select(i)}
              className="h-auto w-full"
              innerClassName="p-1"
            >
              <span className="relative block aspect-square w-full overflow-hidden rounded-[6px] sm:aspect-4/3">
                <SmartImage
                  src={p.src}
                  alt=""
                  showAltOnHover={false}
                  transformation={[{ width: 240, quality: 70 }]}
                  objectPosition={p.position ?? "50% 25%"}
                  className="absolute inset-0 size-full object-cover"
                />
                {!active && <span aria-hidden="true" className="absolute inset-0 bg-black/35" />}
              </span>
            </KeyCapButton>
          );
        })}
      </KeyCapSocket>
    </section>
  );
}
