import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ZEN_DIRECTION,
  ZEN_WIND,
  type ZenTreeConfig,
  type ZenShuffleKey,
} from "../../../../convex/zenGarden";

type Picks = Pick<ZenTreeConfig, ZenShuffleKey>;

const OPTIONS: { [K in ZenShuffleKey]: readonly Picks[K][] } = {
  wind: ZEN_WIND,
  direction: ZEN_DIRECTION,
};
const KEYS = Object.keys(OPTIONS) as ZenShuffleKey[];

function pickOther<T>(options: readonly T[], current?: T): T {
  const pool = options.length > 1 ? options.filter((o) => o !== current) : options;
  return pool[Math.floor(Math.random() * pool.length)];
}

const randomPicks = (): Picks => ({ wind: pickOther(ZEN_WIND), direction: pickOther(ZEN_DIRECTION) });

/**
 * Resolves the tree settings to show right now. Settings with shuffle enabled take
 * a random value: once per page load ("visit"), or re-rolled every `intervalSec` ("cycle").
 * Each re-roll changes at least one shuffled setting, so every cycle is visible.
 */
export function useZenShuffle(config: ZenTreeConfig) {
  const [picks, setPicks] = useState<Picks>(randomPicks);
  const { mode, intervalSec } = config.shuffle;
  const enabled = useMemo(() => KEYS.filter((k) => config.shuffle[k]), [config.shuffle]);

  const reroll = useCallback(() => {
    if (enabled.length === 0) return;
    setPicks((prev) => {
      const next = { ...prev };
      const forced = enabled[Math.floor(Math.random() * enabled.length)];
      for (const key of enabled) {
        if (key === forced || Math.random() < 0.5) {
          // TS can't correlate key with its option list; the values always match.
          (next as Record<ZenShuffleKey, string>)[key] = pickOther(
            OPTIONS[key] as readonly string[],
            prev[key],
          );
        }
      }
      return next;
    });
  }, [enabled]);

  useEffect(() => {
    if (mode !== "cycle") return;
    const id = window.setInterval(reroll, Math.max(10, intervalSec) * 1000);
    return () => window.clearInterval(id);
  }, [mode, intervalSec, reroll]);

  const resolved = useMemo<ZenTreeConfig>(() => {
    if (mode === "off") return config;
    const out = { ...config };
    for (const key of enabled) (out as Record<ZenShuffleKey, string>)[key] = picks[key];
    return out;
  }, [config, mode, enabled, picks]);

  return { config: resolved, reroll };
}
