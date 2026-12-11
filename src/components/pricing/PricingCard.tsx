import type { CSSProperties } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { ClientShowcaseCategory } from "@/data/home";
import { useLanguage } from "@/lib/LanguageContext";
import { ShinyText } from "@/components/ShinyText";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { useShowcaseCategory } from "@/components/sections/featured/useShowcaseCategory";
import { cn } from "@/lib/utils";

const POLAROID_WIDTH = 160;
const POLAROID_HEIGHT = 215;
const POLAROID_INSET = 16;
// How much of each polaroid clears the card edge on hover
const SIDE_PEEK = 0.5;
const END_PEEK = 0.55;
// One slot per photo, spread around the card so they don't pile onto each other.
// `along` is the position along that edge, from 0 (top/left) to 1.
const POLAROID_SLOTS = [
  { side: "left", along: 0.08 },
  { side: "right", along: 0.18 },
  { side: "top", along: 0.5 },
  { side: "left", along: 0.52 },
  { side: "right", along: 0.6 },
  { side: "bottom", along: 0.5 },
] as const;

// Small seeded PRNG so every package gets its own scatter, identical on each render
function seededRandom(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  };
}

type Pose = {
  top?: string;
  bottom?: number;
  left?: string | number;
  right?: number;
  x: number;
  y: number;
  rotate: number;
  restRotate: number;
  delay: number;
};

function polaroidPoses(seed: string, count: number): Pose[] {
  const r = seededRandom(seed);
  const jitter = (range: number) => (r() - 0.5) * range;
  return POLAROID_SLOTS.slice(0, count).map(({ side, along }) => {
    const tilt = 4 + r() * 9;
    const shared = { restRotate: jitter(6), delay: Math.round(r() * 200) };

    if (side === "left" || side === "right") {
      const out = POLAROID_INSET + SIDE_PEEK * POLAROID_WIDTH + r() * 12;
      const sign = side === "left" ? -1 : 1;
      return {
        ...shared,
        top: `${(along + jitter(0.06)) * 100}%`,
        ...(side === "left"
          ? { left: POLAROID_INSET }
          : { right: POLAROID_INSET }),
        x: sign * out,
        y: jitter(30),
        rotate: sign * tilt,
      };
    }

    const out = POLAROID_INSET + END_PEEK * POLAROID_HEIGHT + r() * 12;
    return {
      ...shared,
      left: `calc(${along * 100}% - ${POLAROID_WIDTH / 2}px)`,
      ...(side === "top"
        ? { top: `${POLAROID_INSET}px` }
        : { bottom: POLAROID_INSET }),
      x: jitter(50),
      y: side === "top" ? -out : out,
      rotate: jitter(16),
    };
  });
}

function thumbUrl(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}tr=w-400,q-70`;
}

interface PricingCardProps {
  category: ClientShowcaseCategory;
  currency: "PLN" | "EUR";
  index?: number;
}

export function PricingCard({
  category,
  currency,
  index = 0,
}: PricingCardProps) {
  const { t } = useLanguage();
  const { title, description, highlights, pricePLN, priceEUR } =
    useShowcaseCategory(category);

  const price = currency === "PLN" ? pricePLN : priceEUR;
  const symbol = currency === "PLN" ? "zł" : "€";

  const polaroids = category.photos.slice(0, POLAROID_SLOTS.length);
  const poses = polaroidPoses(category.id, polaroids.length);

  return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.4, delay: index * 0.08 }}
        data-package={category.id}
        className="group/package relative z-0 h-full hover:z-20 focus-within:z-20"
      >
        {polaroids.map((photo, i) => {
          const pose = poses[i];
          return (
            <div
              key={photo.url}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute w-40 rounded-[3px] bg-neutral-100 p-1.5 pb-6 shadow-[0_18px_40px_rgba(0,0,0,0.6),0_4px_10px_rgba(0,0,0,0.45)]",
                "opacity-0 transition-[translate,rotate,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                "group-hover/package:opacity-100 group-focus-within/package:opacity-100",
                "[rotate:var(--rest-rotate)]",
                "group-hover/package:[translate:var(--peek-x)_var(--peek-y)] group-hover/package:[rotate:var(--peek-rotate)]",
                "group-focus-within/package:[translate:var(--peek-x)_var(--peek-y)] group-focus-within/package:[rotate:var(--peek-rotate)]",
              )}
              style={
                {
                  top: pose.top,
                  bottom: pose.bottom,
                  left: pose.left,
                  right: pose.right,
                  transitionDelay: `${pose.delay}ms`,
                  "--rest-rotate": `${pose.restRotate}deg`,
                  "--peek-x": `${pose.x}px`,
                  "--peek-y": `${pose.y}px`,
                  "--peek-rotate": `${pose.rotate}deg`,
                } as CSSProperties
              }
            >
              <img
                src={thumbUrl(photo.url)}
                alt=""
                loading="lazy"
                decoding="async"
                className="aspect-4/5 w-full object-cover"
                style={{ objectPosition: photo.objectPosition }}
              />
            </div>
          );
        })}

        <article
          className={cn(
            "relative z-10 flex h-full flex-col justify-between gap-6 rounded-2xl border border-neutral-500/20 bg-card shadow-[0_8px_24px_-12px_rgba(60,45,30,0.25)] dark:shadow-none dark:bg-[color-mix(in_oklab,var(--card)_40%,var(--color-neutral-950))] p-5 sm:p-6",
            "transition-[translate,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none",
            // The lifted card throws a long, soft shadow across its neighbours
            "group-hover/package:-translate-y-1.5 group-hover/package:border-neutral-500/35 group-hover/package:shadow-[0_30px_60px_-16px_rgba(60,45,30,0.35)] dark:group-hover/package:shadow-[0_30px_70px_-10px_rgba(0,0,0,0.9),0_12px_28px_rgba(0,0,0,0.6)]",
            "group-focus-within/package:-translate-y-1.5 group-focus-within/package:border-neutral-500/35 group-focus-within/package:shadow-[0_30px_60px_-16px_rgba(60,45,30,0.35)] dark:group-focus-within/package:shadow-[0_30px_70px_-10px_rgba(0,0,0,0.9),0_12px_28px_rgba(0,0,0,0.6)]",
          )}
        >
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold leading-tight tracking-tight text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground/80 sm:text-sm">
                {description}
              </p>
            </div>

            {highlights.length > 0 && (
              <ul className="space-y-2">
                {highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-center gap-2 text-xs text-foreground/85 sm:text-sm"
                  >
                    <Check
                      className="size-4 shrink-0 text-neutral-600 dark:text-neutral-400"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl    p-4 ">
            <div className="flex items-baseline justify-between gap-2 border-b border-border/60 pb-3">
              <span className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
                {t.featured.startingFrom}
              </span>
              <ShinyText
                variant="gold"
                speed={3}
                delay={index * 0.35}
                className="text-xl font-bold sm:text-2xl"
              >
                {price} {symbol}
              </ShinyText>
            </div>

            <KeyCapSocket className="mt-3.5 flex w-full">
              <KeyCapButton
                variant="gold"
                withSocket={false}
                className="w-full"
                to={`/contact?offer=${category.id}`}
                trackEvent="offer-choose"
                trackData={{ offer: category.id, section: "services" }}
              >
                <span>{t.featured.choosePackage}</span>
              </KeyCapButton>
            </KeyCapSocket>
          </div>
        </article>
      </motion.div>
  );
}
