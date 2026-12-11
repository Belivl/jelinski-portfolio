import { useRef, useState } from "react";
import { CalendarRange, Dices, ExternalLink, RotateCcw, Sprout } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { PixelPlayTree, type PixelPlayHandle } from "@/components/sections/sakura/PixelPlayTree";
import { useZenShuffle } from "@/components/sections/sakura/useZenShuffle";
import {
  DEFAULT_ZEN_GARDEN,
  ZEN_DIRECTION,
  ZEN_INTERVAL_MAX,
  ZEN_INTERVAL_MIN,
  ZEN_REGROW_MAX,
  ZEN_SEASONS,
  ZEN_WIND,
  isValidMonthDay,
  seasonForDate,
  type ZenGardenConfig,
  type ZenSeason,
  type ZenShuffleKey,
  type ZenTreeConfig,
} from "../../../convex/zenGarden";

// Wind/direction labels follow the Pixel Play component's own control names.
const LABELS: Record<string, string> = {
  calm: "Calm",
  breezy: "Breezy",
  storm: "Storm",
  left: "Blow left",
  right: "Blow right",
  off: "Off",
  visit: "Once per visit",
  cycle: "Keep changing",
  auto: "By date",
  sakura: "Sakura",
  autumn: "Autumn",
};

const SEASON_INFO: Record<ZenSeason, { name: string; tree: string; accent: string }> = {
  sakura: { name: "Sakura", tree: "cherry tree", accent: "text-pink-300" },
  autumn: { name: "Autumn", tree: "gold maple", accent: "text-amber-300" },
};

const ROWS: { key: ZenShuffleKey; title: string; hint: string; options: readonly string[] }[] = [
  {
    key: "wind",
    title: "Wind",
    hint: "Breezy sways with gusts. Storm bends the tree hard and can blow leaves away.",
    options: ZEN_WIND,
  },
  { key: "direction", title: "Direction", hint: "Which way the wind blows.", options: ZEN_DIRECTION },
];

const SHUFFLE_MODES = ["off", "visit", "cycle"] as const;
const SEASON_MODES = ["auto", "sakura", "autumn"] as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatMonthDay = (md: string) =>
  isValidMonthDay(md) ? `${Number(md.slice(3))} ${MONTHS[Number(md.slice(0, 2)) - 1]}` : md;

function Segmented<T extends string>({
  options,
  value,
  onSelect,
  label,
}: {
  options: readonly T[];
  value: T;
  onSelect: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(opt)}
            className={cn(
              "px-3 h-8 rounded-lg text-xs font-semibold border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400",
              active
                ? "bg-pink-400/15 border-pink-400/50 text-pink-200"
                : "bg-neutral-950/60 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700",
            )}
          >
            {LABELS[opt] ?? opt}
          </button>
        );
      })}
    </div>
  );
}

function NumberField({
  id,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      onBlur={(e) => onChange(Math.min(max, Math.max(min, Math.round(Number(e.target.value)) || 0)))}
      className="w-20 h-8 rounded-lg bg-neutral-950 border border-neutral-800 px-2 text-xs tabular-nums"
    />
  );
}

function MonthDayField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const valid = isValidMonthDay(value);
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-[11px] text-neutral-400 block">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
        placeholder="MM-DD"
        inputMode="numeric"
        aria-invalid={!valid}
        aria-describedby={valid ? undefined : `${id}-error`}
        className={cn(
          "w-24 h-8 rounded-lg bg-neutral-950 border px-2 text-xs tabular-nums",
          valid ? "border-neutral-800" : "border-rose-500/70",
        )}
      />
      {!valid && (
        <p id={`${id}-error`} className="text-[11px] text-rose-400">
          Use MM-DD, e.g. 10-01
        </p>
      )}
    </div>
  );
}

interface Props {
  value: ZenGardenConfig | undefined;
  onChange: (value: ZenGardenConfig) => void;
}

/**
 * /dev/site-settings → Zen Garden: when autumn starts and ends, plus separate wind settings
 * for the sakura (cherry) and autumn (gold maple) trees, with a live preview of each.
 */
export function ZenGardenSettings({ value, onChange }: Props) {
  const cfg = value ?? DEFAULT_ZEN_GARDEN;
  const [today] = useState(() => new Date());
  const activeToday = seasonForDate(cfg.season, today);
  const [editing, setEditing] = useState<ZenSeason>(activeToday);
  const tree = cfg[editing];
  const { config: live, reroll } = useZenShuffle(tree);
  const treeRef = useRef<PixelPlayHandle>(null);
  const shuffleOn = tree.shuffle.mode !== "off";
  const info = SEASON_INFO[editing];

  const setSeason = (patch: Partial<ZenGardenConfig["season"]>) =>
    onChange({ ...cfg, season: { ...cfg.season, ...patch } });
  const setTree = (next: ZenTreeConfig) => onChange({ ...cfg, [editing]: next });
  const set = <K extends keyof ZenTreeConfig>(key: K, v: ZenTreeConfig[K]) => setTree({ ...tree, [key]: v });
  const setShuffle = <K extends keyof ZenTreeConfig["shuffle"]>(key: K, v: ZenTreeConfig["shuffle"][K]) =>
    setTree({ ...tree, shuffle: { ...tree.shuffle, [key]: v } });

  return (
    <div className="space-y-8">
      {/* Season: which tree shows when */}
      <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-neutral-800">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              <CalendarRange className="w-4 h-4 text-amber-400" /> Season
            </h3>
            <p className="text-[11px] text-neutral-500 mt-1">
              The cherry tree shows most of the year; the gold maple takes over in autumn.
            </p>
          </div>
          <p className="text-xs text-neutral-300">
            Showing today:{" "}
            <span className={cn("font-semibold", SEASON_INFO[activeToday].accent)}>
              {SEASON_INFO[activeToday].name} ({SEASON_INFO[activeToday].tree})
            </span>
          </p>
        </div>
        <Segmented
          label="Season mode"
          options={SEASON_MODES}
          value={cfg.season.mode}
          onSelect={(mode) => setSeason({ mode })}
        />
        {cfg.season.mode === "auto" ? (
          <div className="flex flex-wrap items-start gap-4">
            <MonthDayField
              id="zen-autumn-start"
              label="Autumn starts on"
              value={cfg.season.autumnStart}
              onChange={(autumnStart) => setSeason({ autumnStart })}
            />
            <MonthDayField
              id="zen-autumn-end"
              label="Sakura returns on"
              value={cfg.season.autumnEnd}
              onChange={(autumnEnd) => setSeason({ autumnEnd })}
            />
            <p className="text-[11px] text-neutral-500 self-center">
              Autumn: {formatMonthDay(cfg.season.autumnStart)} until {formatMonthDay(cfg.season.autumnEnd)}, by the
              visitor's local date.
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-neutral-500">
            Pinned: every visitor sees the {SEASON_INFO[cfg.season.mode].tree}, whatever the date.
          </p>
        )}
      </div>

      {/* Which season's settings are being edited */}
      <div role="tablist" aria-label="Season settings" className="flex gap-2">
        {ZEN_SEASONS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={editing === s}
            onClick={() => setEditing(s)}
            className={cn(
              "px-4 h-9 rounded-xl text-xs font-semibold border transition-colors",
              editing === s
                ? "bg-neutral-800 border-neutral-700 text-white"
                : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-900/60",
            )}
          >
            <span className={SEASON_INFO[s].accent}>●</span> {SEASON_INFO[s].name} settings
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls for the season being edited */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold">
                {info.name} <span className="font-normal text-neutral-500">({info.tree})</span>
              </h3>
              <button
                type="button"
                onClick={() => setTree(DEFAULT_ZEN_GARDEN[editing])}
                className="flex items-center gap-1.5 text-[11px] text-neutral-400 hover:text-white"
              >
                <RotateCcw className="w-3 h-3" /> Reset {info.name.toLowerCase()} settings
              </button>
            </div>

            <div className="divide-y divide-neutral-800">
              {ROWS.map((row) => {
                const shuffled = shuffleOn && tree.shuffle[row.key];
                return (
                  <div key={row.key} className="py-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-semibold text-white">{row.title}</h4>
                        <p className="text-[11px] text-neutral-500 mt-0.5">{row.hint}</p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={tree.shuffle[row.key]}
                        onClick={() => setShuffle(row.key, !tree.shuffle[row.key])}
                        title={shuffleOn ? undefined : "Shuffle mode is off; this applies once it's on"}
                        className={cn(
                          "shrink-0 flex items-center gap-1.5 px-2.5 h-7 rounded-lg border text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-400",
                          tree.shuffle[row.key]
                            ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
                            : "border-neutral-800 text-neutral-500 hover:text-neutral-300",
                          !shuffleOn && tree.shuffle[row.key] && "opacity-50",
                        )}
                      >
                        <Dices className="w-3.5 h-3.5" /> Shuffle
                      </button>
                    </div>
                    <div className={cn(shuffled && "opacity-50")}>
                      <Segmented
                        label={`${info.name} ${row.title.toLowerCase()}`}
                        options={row.options}
                        value={tree[row.key]}
                        onSelect={(v) => set(row.key, v as never)}
                      />
                      {shuffled && (
                        <p className="text-[11px] text-amber-300/80 mt-2">
                          Shuffled. Visitors get a random {row.title.toLowerCase()}; this choice is the fallback.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="py-4 space-y-2">
                <div className="flex items-center gap-3">
                  <label htmlFor="zen-regrow" className="text-xs font-semibold text-white">
                    Grow leaves back every
                  </label>
                  <NumberField
                    id="zen-regrow"
                    value={tree.regrowSec}
                    min={0}
                    max={ZEN_REGROW_MAX}
                    onChange={(n) => set("regrowSec", n)}
                  />
                  <span className="text-xs text-neutral-500">seconds</span>
                </div>
                <p className="text-[11px] text-neutral-500">
                  Shaken or storm-blown leaves don't return on their own. 0 leaves the tree bare until the
                  next page load.
                </p>
              </div>

              <div className="py-4 flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-white">Skeleton</h4>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Shows the branch rig the physics bends. Mostly for debugging.
                  </p>
                </div>
                <input
                  type="checkbox"
                  aria-label={`Show ${info.name.toLowerCase()} skeleton`}
                  checked={tree.bones}
                  onChange={(e) => set("bones", e.target.checked)}
                  className="w-4 h-4 rounded accent-pink-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
            <div className="pb-3 border-b border-neutral-800">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Dices className="w-4 h-4 text-amber-400" /> {info.name} shuffle
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                Picks random values for every setting marked Shuffle above.
              </p>
            </div>
            <Segmented
              label={`${info.name} shuffle mode`}
              options={SHUFFLE_MODES}
              value={tree.shuffle.mode}
              onSelect={(m) => setShuffle("mode", m)}
            />
            <p className="text-[11px] text-neutral-500">
              {tree.shuffle.mode === "off"
                ? "Everyone sees exactly the settings above."
                : tree.shuffle.mode === "visit"
                  ? "Each page load rolls a new combination, then holds it."
                  : "The wind keeps changing while someone watches."}
            </p>
            {tree.shuffle.mode === "cycle" && (
              <div className="flex items-center gap-3">
                <label htmlFor="zen-interval" className="text-xs text-neutral-300">
                  Change every
                </label>
                <NumberField
                  id="zen-interval"
                  value={tree.shuffle.intervalSec}
                  min={ZEN_INTERVAL_MIN}
                  max={ZEN_INTERVAL_MAX}
                  onChange={(n) => setShuffle("intervalSec", n)}
                />
                <span className="text-xs text-neutral-500">
                  seconds ({ZEN_INTERVAL_MIN}–{ZEN_INTERVAL_MAX})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live preview of the season being edited */}
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-6 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">{info.name} preview</h3>
              <Link
                to="/about"
                target="_blank"
                className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white"
              >
                Open About page <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            <div className="rounded-2xl bg-neutral-950 border border-neutral-800 px-6 pt-6 overflow-x-clip">
              <PixelPlayTree
                ref={treeRef}
                season={editing}
                config={live}
                reducedMotion={false}
                label={`Preview of the ${info.tree}`}
                maxWidth={editing === "autumn" ? 432 : 360}
              />
            </div>

            <div className="flex flex-wrap gap-1.5" aria-live="polite">
              {ROWS.map((row) => (
                <span
                  key={row.key}
                  className={cn(
                    "px-2 py-1 rounded-md text-[11px] border",
                    shuffleOn && tree.shuffle[row.key]
                      ? "border-amber-400/40 text-amber-200"
                      : "border-neutral-800 text-neutral-400",
                  )}
                >
                  {row.title}: {LABELS[live[row.key]]}
                </span>
              ))}
            </div>

            <p className="text-[11px] text-neutral-500">
              Tap the tree to shake it, or drag a branch. Changes go live after Save.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => treeRef.current?.regrow()}
                className="flex items-center gap-1.5 px-3 h-8 rounded-lg border border-neutral-700 text-xs font-semibold text-neutral-200 hover:bg-neutral-800"
              >
                <Sprout className="w-3.5 h-3.5" /> Grow back
              </button>
              <button
                type="button"
                onClick={reroll}
                disabled={!shuffleOn}
                className="flex items-center gap-1.5 px-3 h-8 rounded-lg bg-amber-500 text-black text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed hover:bg-amber-400"
              >
                <Dices className="w-3.5 h-3.5" /> Shuffle now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
