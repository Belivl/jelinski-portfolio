import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { cn } from "@/lib/utils";
import {
  DEFAULT_ZEN_GARDEN,
  SEASON_TREE,
  seasonForDate,
} from "../../../convex/zenGarden";
import { PixelPlayTree } from "./sakura/PixelPlayTree";
import { useZenShuffle } from "./sakura/useZenShuffle";

/**
 * Side falloff: the stage fades into the page on an eased curve (not a straight ramp), so blown
 * leaves dissolve into the darkness instead of crossing a visible line.
 */
const EDGE_FADE = `linear-gradient(to right, ${[
  [0, 0],
  [3, 0.04],
  [6, 0.13],
  [9, 0.28],
  [12, 0.47],
  [15, 0.67],
  [18, 0.84],
  [21, 0.95],
  [24, 1],
  [76, 1],
  [79, 0.95],
  [82, 0.84],
  [85, 0.67],
  [88, 0.47],
  [91, 0.28],
  [94, 0.13],
  [97, 0.04],
  [100, 0],
]
  .map(([at, a]) => `rgba(0,0,0,${a}) ${at}%`)
  .join(", ")})`;
/** Tree width at the sakura's scale; the wider maple scales up so both draw at the same pixel size. */
const TREE_WIDTH = 600;

const SEASON_STYLE = {
  sakura: { kanji: "桜", ink: "text-[#c26981]/40 dark:text-[#f5d1d0]/30" },
  autumn: { kanji: "紅葉", ink: "text-[#b76135]/40 dark:text-[#f0c57a]/30" },
} as const;

export function BonsaiZenSection() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const garden = settings.zenGarden ?? DEFAULT_ZEN_GARDEN;
  const [today] = useState(() => new Date());
  const season = seasonForDate(garden.season, today);
  const { config } = useZenShuffle(garden[season]);
  const reducedMotion = useReducedMotion() ?? false;
  const copy = t.bonsai[season];
  const style = SEASON_STYLE[season];
  const width = Math.round(TREE_WIDTH * SEASON_TREE[season].aspect);

  return (
    <section
      aria-labelledby="zen-garden-title"
      className="relative mx-auto my-32 sm:my-48 w-full px-4 sm:px-6"
    >
      {/* Stage spans the full max-w-4xl (cancels the section padding) so leaves can travel. */}
      <div
        className="-mx-4 sm:-mx-6 overflow-x-clip"
        style={{ maskImage: EDGE_FADE, WebkitMaskImage: EDGE_FADE }}
      >
        <PixelPlayTree
          season={season}
          config={config}
          reducedMotion={reducedMotion}
          label={copy.label}
          maxWidth={width}
        />
      </div>

      <div className="mx-auto max-w-[600px] text-center mt-16">
        <div className="relative">
          <h2
            id="zen-garden-title"
            className="font-script1 absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 text-3xl sm:text-4xl font-normal text-neutral-800 dark:text-neutral-200"
          >
            {copy.title}
          </h2>
          <p
            aria-hidden="true"
            className={cn(
              " select-none  font-['Mochiy_Pop_One',sans-serif] font-normal text-3xl sm:text-8xl leading-none tracking-[0.3em] pl-[0.3em]",
              style.ink,
            )}
          >
            {style.kanji}
          </p>
        </div>
        <p className="mt-10 text-pretty text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
          {t.bonsai.description}
        </p>
        <p className="mt-3 text-sm text-neutral-500">{t.bonsai.hint}</p>
      </div>
    </section>
  );
}
