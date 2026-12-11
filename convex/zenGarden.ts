import { v, type Infer } from "convex/values";

/**
 * Settings for the About page zen garden, which renders the live `<pixel-play>` tree
 * (public/pixel-play-animated-trees/play/pixel-play.js). The tree options mirror that
 * component's own attributes, so this file is the only place that has to know them:
 *   trees="cherry|maple"  wind="calm|breezy|storm"  direction="left|right"  bones
 * plus `regrowSec` (calls the element's regrow(): storms strip leaves for good) and
 * shuffle, which re-rolls wind/direction at random.
 *
 * Two seasons, each with its own tree settings (autumn is the windier one):
 *   sakura → the cherry tree,  autumn → the gold maple.
 * By default autumn runs from 1 October until 1 March (end date exclusive).
 * Shared by the schema, the update mutation and the frontend.
 */

export const ZEN_WIND = ["calm", "breezy", "storm"] as const;
export const ZEN_DIRECTION = ["left", "right"] as const;
export const ZEN_SEASONS = ["sakura", "autumn"] as const;

export const ZEN_INTERVAL_MIN = 10;
export const ZEN_INTERVAL_MAX = 600;
/** 0 turns automatic regrowth off. */
export const ZEN_REGROW_MAX = 600;

export type ZenSeason = (typeof ZEN_SEASONS)[number];

/** Which Pixel Play tree each season shows, and its scene aspect ratio (both are 224 px tall). */
export const SEASON_TREE: Record<ZenSeason, { tree: "cherry" | "maple"; aspect: number }> = {
  sakura: { tree: "cherry", aspect: 224 / 224 },
  autumn: { tree: "maple", aspect: 269 / 224 },
};

// Keep these unions in sync with the arrays above.
export const zenTreeValidator = v.object({
  wind: v.union(v.literal("calm"), v.literal("breezy"), v.literal("storm")),
  direction: v.union(v.literal("left"), v.literal("right")),
  bones: v.boolean(),
  regrowSec: v.number(),
  shuffle: v.object({
    /** "visit": pick once per page load; "cycle": keep re-picking every `intervalSec`. */
    mode: v.union(v.literal("off"), v.literal("visit"), v.literal("cycle")),
    intervalSec: v.number(),
    wind: v.boolean(),
    direction: v.boolean(),
  }),
});

export const zenGardenValidator = v.object({
  season: v.object({
    /** "auto" follows the calendar; the others pin one season all year. */
    mode: v.union(v.literal("auto"), v.literal("sakura"), v.literal("autumn")),
    /** "MM-DD", inclusive. */
    autumnStart: v.string(),
    /** "MM-DD", exclusive: sakura returns on this day. */
    autumnEnd: v.string(),
  }),
  sakura: zenTreeValidator,
  autumn: zenTreeValidator,
});

export type ZenTreeConfig = Infer<typeof zenTreeValidator>;
export type ZenGardenConfig = Infer<typeof zenGardenValidator>;
export type ZenShuffleKey = "wind" | "direction";

export const DEFAULT_ZEN_GARDEN: ZenGardenConfig = {
  season: { mode: "auto", autumnStart: "10-01", autumnEnd: "03-01" },
  sakura: {
    wind: "breezy",
    direction: "right",
    bones: false,
    regrowSec: 45,
    shuffle: { mode: "off", intervalSec: 45, wind: true, direction: true },
  },
  // Autumn weather is rougher: storms by default, and the wind keeps changing.
  autumn: {
    wind: "storm",
    direction: "right",
    bones: false,
    regrowSec: 30,
    shuffle: { mode: "cycle", intervalSec: 40, wind: true, direction: false },
  },
};

const MMDD = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const isValidMonthDay = (s: string) => MMDD.test(s);

/** Which season a date falls in. Handles ranges that wrap past New Year (e.g. 10-01 → 03-01). */
export function seasonForDate(config: ZenGardenConfig["season"], date: Date): ZenSeason {
  if (config.mode !== "auto") return config.mode;
  const md = `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const { autumnStart: start, autumnEnd: end } = config;
  if (!isValidMonthDay(start) || !isValidMonthDay(end) || start === end) return "sakura";
  const inAutumn = start < end ? md >= start && md < end : md >= start || md < end;
  return inAutumn ? "autumn" : "sakura";
}

function sanitizeTree(config: ZenTreeConfig): ZenTreeConfig {
  const clamp = (n: number, lo: number, hi: number, fallback: number) =>
    Number.isFinite(n) ? Math.round(Math.min(hi, Math.max(lo, n))) : fallback;
  const regrow = clamp(config.regrowSec, 0, ZEN_REGROW_MAX, 45);
  return {
    ...config,
    // Anything between "off" and the minimum interval is treated as the minimum.
    regrowSec: regrow === 0 ? 0 : Math.max(ZEN_INTERVAL_MIN, regrow),
    shuffle: {
      ...config.shuffle,
      intervalSec: clamp(config.shuffle.intervalSec, ZEN_INTERVAL_MIN, ZEN_INTERVAL_MAX, 45),
    },
  };
}

/** Clamp numbers and reject bad dates so a bad write can't break the page. */
export function sanitizeZenGarden(config: ZenGardenConfig): ZenGardenConfig {
  const { autumnStart, autumnEnd } = config.season;
  if (!isValidMonthDay(autumnStart) || !isValidMonthDay(autumnEnd)) {
    throw new Error("Autumn dates must be MM-DD, e.g. 10-01");
  }
  return { season: config.season, sakura: sanitizeTree(config.sakura), autumn: sanitizeTree(config.autumn) };
}
