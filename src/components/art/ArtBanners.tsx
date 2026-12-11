import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import { KEEP_SCROLL, useIsDesktop, type ArtSectionId, type ArtSectionItem } from "./artSections";

const MotionLink = motion.create(Link);

const fade = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

/**
 * The /art section switcher: expanding image strips inside a keycap socket.
 * Desktop: the hovered (or else active) strip widens; narrow strips show a rotated title.
 * Mobile: stacked bands, the active one taller with its tagline and count.
 */
export function ArtBanners({ items, active }: { items: ArtSectionItem[]; active: ArtSectionId }) {
  const { t } = useLanguage();
  const desktop = useIsDesktop();
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<ArtSectionId | null>(null);
  const wideId = desktop ? (hovered ?? active) : active;

  return (
    <div className="mx-auto container px-4">
      <nav
        aria-label={t.projects.sectionsLabel}
        onMouseLeave={() => setHovered(null)}
        className={cn(
          "flex gap-1.5 rounded-2xl p-1.5 bg-(--key-socket-bg) border border-(--key-socket-border) border-b-(--key-socket-border-b)",
          "shadow-(--key-socket-shadow)",
          desktop ? "h-[clamp(360px,55vh,560px)] flex-row" : "flex-col",
        )}
      >
        {items.map((item) => {
          const isActive = item.id === active;
          const wide = item.id === wideId;
          const showDetail = desktop ? wide : isActive;
          return (
            <MotionLink
              key={item.id}
              to={item.path}
              state={KEEP_SCROLL}
              aria-current={isActive ? "page" : undefined}
              onMouseEnter={() => desktop && setHovered(item.id)}
              onFocus={() => desktop && setHovered(item.id)}
              onBlur={() => setHovered(null)}
              initial={false}
              animate={desktop ? { flexGrow: wide ? 5 : 1 } : { height: isActive ? 184 : 84 }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 32 }}
              style={desktop ? { flexBasis: 0, minWidth: 0 } : undefined}
              className="group relative overflow-hidden rounded-xl border border-black/80 outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset"
            >
              <SmartImage
                src={item.image}
                alt=""
                priority
                showAltOnHover={false}
                sizes="(min-width: 768px) 70vw, 100vw"
                transformation={[{ width: 1600, quality: 80 }]}
                objectPosition={item.objectPosition}
                className={cn(
                  "absolute object-cover transition-[filter,transform] duration-700 ease-out motion-reduce:transition-none",
                  wide ? "brightness-100 grayscale-0 scale-100" : "brightness-[0.5] grayscale-[70%] scale-105",
                )}
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
              {/* keycap bevel */}
              <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-2px_6px_rgba(0,0,0,0.6)]" />
              {isActive && (
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-amber-400/50" />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-3 right-3 size-2 rounded-full transition-all duration-200",
                  isActive
                    ? "bg-amber-400 shadow-[0_0_8px_2px_rgba(245,158,11,0.7)]"
                    : "bg-neutral-800 border border-white/10 shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)]",
                )}
              />

              <AnimatePresence mode="popLayout" initial={false}>
                {showDetail ? (
                  <motion.span key="detail" {...fade} className="absolute inset-x-0 bottom-0 block p-5 md:p-8">
                    <span className="mb-3 inline-block rounded-md border border-white/10 bg-black/70 px-2 py-1 font-bold font-sato text-[11px] uppercase tabular-nums tracking-wider text-neutral-400 shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
                      {item.count}
                    </span>
                    <span className="block font-cinematic text-5xl md:text-6xl lg:text-7xl font-bold uppercase leading-[0.9] tracking-tight text-white whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className="mt-2 block max-w-sm text-sm text-neutral-300">{item.tagline}</span>
                  </motion.span>
                ) : desktop ? (
                  <motion.span key="rail" {...fade} className="absolute inset-0 flex flex-col items-center justify-end pb-6">
                    <span className="[writing-mode:vertical-rl] rotate-180 font-cinematic text-5xl lg:text-6xl xl:text-7xl font-bold uppercase leading-none tracking-tight text-neutral-100 whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                      {item.label}
                    </span>
                  </motion.span>
                ) : (
                  <motion.span key="band" {...fade} className="absolute inset-0 flex items-center px-5">
                    <span className="font-cinematic text-2xl font-bold uppercase tracking-wide text-neutral-100">
                      {item.label}
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
            </MotionLink>
          );
        })}
      </nav>
    </div>
  );
}
