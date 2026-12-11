import { useId } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, ExternalLink, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  ART_SECTION_SLUGS,
  ART_SECTION_VISIBILITY_KEY,
  DEFAULT_ART_BANNERS,
  type ArtBanner,
} from "../../../convex/artBanners";

const NAMES: Record<ArtBanner["id"], string> = {
  projects: "Projects",
  design: "Design",
  art: "Art (illustration)",
  "3d": "3D",
};

const POSITION_PRESETS = ["top", "center 30%", "center", "center 70%", "bottom"];

/**
 * Site Settings → Art Banners: image, focal point, order and visibility of the /art banners.
 * Visibility writes the existing sectionsVisibility keys, so it stays in sync with the
 * Sections Visibility tab.
 */
export function ArtBannerSettings({
  value,
  onChange,
  visibility,
  onVisibilityChange,
}: {
  value: ArtBanner[] | undefined;
  onChange: (banners: ArtBanner[]) => void;
  visibility: Record<string, boolean> | undefined;
  onVisibilityChange: (key: string, visible: boolean) => void;
}) {
  const banners = value?.length ? value : DEFAULT_ART_BANNERS;
  const baseId = useId();

  const update = (index: number, patch: Partial<ArtBanner>) =>
    onChange(banners.map((b, i) => (i === index ? { ...b, ...patch } : b)));

  const move = (index: number, dir: -1 | 1) => {
    const next = [...banners];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6">
        <div>
          <h2 className="text-lg font-bold text-white">Art page banners</h2>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            The expanding image strips on <code>/art</code>, top to bottom = left to right. Narrow strips are tall
            and thin, so set a focal point that keeps the subject in frame. Images must be https URLs.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_ART_BANNERS)}
            className="flex items-center gap-1.5 rounded-xl border border-neutral-800 px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800"
          >
            <RotateCcw className="size-3.5" /> Restore defaults
          </button>
          <Link
            to="/art"
            target="_blank"
            className="flex items-center gap-1.5 rounded-xl border border-neutral-800 px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800"
          >
            <ExternalLink className="size-3.5" /> Open /art
          </Link>
        </div>
      </div>

      {banners.map((banner, index) => {
        const visKey = ART_SECTION_VISIBILITY_KEY[banner.id];
        const visible = visibility?.[visKey] ?? true;
        const imageId = `${baseId}-${banner.id}-image`;
        const positionId = `${baseId}-${banner.id}-position`;
        return (
          <div
            key={banner.id}
            className={cn(
              "grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6",
              !visible && "opacity-60",
            )}
          >
            {/* Previews: a narrow strip and a wide panel, like the live page */}
            <div className="flex gap-2">
              <div className="relative h-48 w-14 overflow-hidden rounded-lg border border-black/80 bg-neutral-950">
                <img
                  src={banner.image}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover brightness-75"
                  style={{ objectPosition: banner.objectPosition }}
                />
              </div>
              <div className="relative h-48 w-56 overflow-hidden rounded-lg border border-black/80 bg-neutral-950">
                <img
                  src={banner.image}
                  alt={`${NAMES[banner.id]} banner preview`}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{ objectPosition: banner.objectPosition }}
                />
              </div>
            </div>

            <div className="space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-white">
                    {index + 1}. {NAMES[banner.id]}
                  </h3>
                  <p className="text-xs text-neutral-500">/art/{ART_SECTION_SLUGS[banner.id]}</p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visible}
                      onChange={(e) => onVisibilityChange(visKey, e.target.checked)}
                      className="accent-amber-400"
                    />
                    Visible
                  </label>
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${NAMES[banner.id]} up`}
                    className="grid size-8 place-items-center rounded-lg border border-neutral-800 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === banners.length - 1}
                    aria-label={`Move ${NAMES[banner.id]} down`}
                    className="grid size-8 place-items-center rounded-lg border border-neutral-800 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30"
                  >
                    <ArrowDown className="size-4" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor={imageId} className="text-xs text-neutral-400 block mb-1">
                  Image URL
                </label>
                <Input
                  id={imageId}
                  type="url"
                  value={banner.image}
                  onChange={(e) => update(index, { image: e.target.value })}
                  placeholder="https://ik.imagekit.io/…"
                  className="bg-neutral-950 border-neutral-800 text-sm"
                />
              </div>

              <div>
                <label htmlFor={positionId} className="text-xs text-neutral-400 block mb-1">
                  Focal point (CSS object-position)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <Input
                    id={positionId}
                    value={banner.objectPosition}
                    onChange={(e) => update(index, { objectPosition: e.target.value })}
                    placeholder="center 30%"
                    className="bg-neutral-950 border-neutral-800 text-sm w-40"
                  />
                  {POSITION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => update(index, { objectPosition: preset })}
                      className={cn(
                        "rounded-lg border px-2 py-1 text-[11px]",
                        banner.objectPosition === preset
                          ? "border-amber-400/60 text-amber-300"
                          : "border-neutral-800 text-neutral-400 hover:text-white",
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
