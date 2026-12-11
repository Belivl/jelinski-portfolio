import { useRef } from "react";
import {
  RotateCcw,
  Sparkles,
  Copy,
  Crosshair,
  Trash2,
} from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Button } from "@/components/ui/button";
import type { CuratorPhoto } from "./types";

interface PositionEditorProps {
  photo: CuratorPhoto | null;
  photoIndex: number;
  totalCount: number;
  onUpdatePosition: (newPos: string | undefined) => void;
  onUpdateMetadata?: (updates: Partial<CuratorPhoto>) => void;
  isShowcaseCategory?: boolean;
  onSyncPositionToOtherArrays: () => void;
  onDeletePhoto?: (index: number) => void;
}

const PRESETS: Array<{ label: string; value: string; short: string }> = [
  { label: "Center (50% 50%)", value: "50% 50%", short: "Center" },
  { label: "Top (50% 0%)", value: "50% 0%", short: "Top" },
  { label: "Bottom (50% 100%)", value: "50% 100%", short: "Bottom" },
  { label: "Left (0% 50%)", value: "0% 50%", short: "Left" },
  { label: "Right (100% 50%)", value: "100% 50%", short: "Right" },
  { label: "Portrait Head (50% 12%)", value: "50% 12%", short: "Head (12%)" },
  { label: "Portrait Upper (50% 20%)", value: "50% 20%", short: "Upper (20%)" },
  { label: "Rule of Thirds Top (50% 33%)", value: "50% 33%", short: "Third (33%)" },
  { label: "Top-Left (0% 0%)", value: "0% 0%", short: "Top-Left" },
  { label: "Top-Right (100% 0%)", value: "100% 0%", short: "Top-Right" },
  { label: "Bottom-Left (0% 100%)", value: "0% 100%", short: "Btm-Left" },
  { label: "Bottom-Right (100% 100%)", value: "100% 100%", short: "Btm-Right" },
];

export function PositionEditor({
  photo,
  photoIndex,
  totalCount,
  onUpdatePosition,
  onUpdateMetadata,
  isShowcaseCategory = false,
  onSyncPositionToOtherArrays,
  onDeletePhoto,
}: PositionEditorProps) {
  const pickerRef = useRef<HTMLDivElement>(null);

  if (!photo) {
    return (
      <div className="h-full flex items-center justify-center p-6 text-neutral-500 text-xs text-center border-l border-neutral-800">
        Select a photo from the array list to adjust its object-position.
      </div>
    );
  }

  const rawPosition = photo.objectPosition || "50% 50%";
  const parts = rawPosition.split(" ");
  let currentX = 50;
  let currentY = 50;

  if (parts[0] && parts[0].includes("%")) {
    currentX = parseInt(parts[0].replace("%", "")) || 50;
  }
  if (parts[1] && parts[1].includes("%")) {
    currentY = parseInt(parts[1].replace("%", "")) || 50;
  }

  const handleSliderChange = (axis: "x" | "y", val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    if (axis === "x") {
      onUpdatePosition(`${clamped}% ${currentY}%`);
    } else {
      onUpdatePosition(`${currentX}% ${clamped}%`);
    }
  };

  const handlePickerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pickerRef.current) return;
    const rect = pickerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const percentX = Math.round(
      Math.max(0, Math.min(100, (clickX / rect.width) * 100)),
    );
    const percentY = Math.round(
      Math.max(0, Math.min(100, (clickY / rect.height) * 100)),
    );

    onUpdatePosition(`${percentX}% ${percentY}%`);
  };

  const copyUrlToClipboard = () => {
    navigator.clipboard.writeText(photo.url);
  };

  return (
    <div className="flex flex-col h-full bg-neutral-900/90 border-l border-neutral-800 text-neutral-100 overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div>
            <h3 className="text-xs font-bold text-neutral-100 uppercase tracking-wider">
              Position
            </h3>
            <p className="text-[11px] text-neutral-400">
              Photo #{photoIndex} of {totalCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onUpdatePosition(undefined)}
            title="Reset to default position"
            className="px-2 py-1 text-xs text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          {onDeletePhoto && (
            <button
              onClick={() => onDeletePhoto(photoIndex)}
              title="Remove photo from current array"
              className="px-2 py-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/15 rounded-lg border border-red-500/20 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="p-4 space-y-6 flex-1">
        {/* Showcase Polaroid Metadata (only when editing ClientShowcaseCategory) */}
        {isShowcaseCategory && onUpdateMetadata && (
          <div className="space-y-3 p-3.5 rounded-xl bg-neutral-950/90 border border-purple-500/25">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-purple-300 uppercase tracking-wider">
                Polaroid text
              </span>
              <span className="text-[10px] text-neutral-500">
                ShowcasePhoto
              </span>
            </div>

            <div className="space-y-2">
              <div>
                <label className="block text-[10px] font-medium text-neutral-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={photo.title || ""}
                  onChange={(e) =>
                    onUpdateMetadata({ title: e.target.value })
                  }
                  placeholder="e.g. Baltic Sail"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-medium text-neutral-400 mb-1">
                    Place / Location
                  </label>
                  <input
                    type="text"
                    value={photo.place || ""}
                    onChange={(e) =>
                      onUpdateMetadata({
                        place: e.target.value || undefined,
                      })
                    }
                    placeholder="e.g. Gdańsk"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-neutral-400 mb-1">
                    Story / Blog ID
                  </label>
                  <input
                    type="text"
                    value={photo.blogPostId || ""}
                    onChange={(e) =>
                      onUpdateMetadata({
                        blogPostId: e.target.value || undefined,
                      })
                    }
                    placeholder="e.g. kaja25"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-medium text-neutral-400 mb-1">
                  Frame Orientation
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: undefined, label: "Auto" },
                      { id: "portrait", label: "Portrait" },
                      { id: "landscape", label: "Landscape" },
                    ] as const
                  ).map((opt) => {
                    const isSelected = photo.orientation === opt.id;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() =>
                          onUpdateMetadata({ orientation: opt.id })
                        }
                        className={`px-2 py-1 text-xs rounded-lg font-medium transition-all ${
                          isSelected
                            ? "bg-amber-500 text-black font-bold shadow-sm"
                            : "bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2D Interactive Focal Point Picker */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-neutral-300 flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5 text-amber-400" />
              2D Focal Point Pinpoint
            </span>
            <span className="text-[11px] text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              {currentX}% X · {currentY}% Y
            </span>
          </div>

          <div
            ref={pickerRef}
            onClick={handlePickerClick}
            className="relative aspect-4/3 w-full rounded-xl overflow-hidden border-2 border-neutral-700 bg-black cursor-crosshair group shadow-inner select-none"
          >
            <SmartImage
              src={photo.url}
              alt=""
              className="w-full h-full object-cover pointer-events-none opacity-80"
              objectPosition={`${currentX}% ${currentY}%`}
              transformation={[{ width: 300, height: 225, quality: 75 }]}
            />

            {/* Subtle Rule-of-Thirds Grid in Picker */}
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none border border-white/10 opacity-40">
              <div className="border-r border-b border-white/10" />
              <div className="border-r border-b border-white/10" />
              <div className="border-b border-white/10" />
              <div className="border-r border-b border-white/10" />
              <div className="border-r border-b border-white/10" />
              <div className="border-b border-white/10" />
              <div className="border-r border-white/10" />
              <div className="border-r border-white/10" />
              <div />
            </div>

            {/* Glowing Reticle Target */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-75 flex items-center justify-center"
              style={{ left: `${currentX}%`, top: `${currentY}%` }}
            >
              <div className="w-8 h-8 rounded-full border-2 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.8)] bg-amber-400/20 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-amber-400 rounded-full shadow-sm" />
              </div>
              <div className="absolute -top-6 bg-black/90 text-amber-300 text-[9px] px-1.5 py-0.5 rounded border border-amber-500/30 whitespace-nowrap shadow-md">
                {currentX}%, {currentY}%
              </div>
            </div>

            <div className="absolute bottom-2 left-2 bg-black/80 backdrop-blur-xs text-[9px] text-neutral-400 px-2 py-0.5 rounded pointer-events-none">
              Click anywhere to place focal point
            </div>
          </div>
        </div>

        {/* Sliders for Precision */}
        <div className="space-y-4 p-3.5 rounded-xl bg-neutral-950/80 border border-neutral-800">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-neutral-400">Horizontal (X)</span>
              <span className="text-amber-400">{currentX}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={currentX}
              onChange={(e) =>
                handleSliderChange("x", parseInt(e.target.value))
              }
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[9px] text-neutral-600">
              <span>0% (Left)</span>
              <span>50% (Center)</span>
              <span>100% (Right)</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-neutral-400">Vertical (Y)</span>
              <span className="text-amber-400">{currentY}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={currentY}
              onChange={(e) =>
                handleSliderChange("y", parseInt(e.target.value))
              }
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[9px] text-neutral-600">
              <span>0% (Top)</span>
              <span>50% (Center)</span>
              <span>100% (Bottom)</span>
            </div>
          </div>
        </div>

        {/* Quick Position Presets */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider block">
            Quick Presets
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESETS.map((preset) => {
              const isActive = photo.objectPosition === preset.value;
              return (
                <button
                  key={preset.value}
                  onClick={() => onUpdatePosition(preset.value)}
                  className={`px-2 py-1.5 text-xs rounded-lg text-center font-medium transition-all ${
                    isActive
                      ? "bg-amber-500 text-black font-bold shadow-sm"
                      : "bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800 hover:text-white border border-neutral-700/50"
                  }`}
                >
                  {preset.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cross-Array Sync */}
        <div className="pt-2 border-t border-neutral-800">
          <Button
            onClick={onSyncPositionToOtherArrays}
            className="w-full bg-neutral-800 hover:bg-neutral-700 text-amber-300 hover:text-amber-200 text-xs border border-amber-500/30 rounded-xl py-2 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Sync Position to Matching Photos
          </Button>
          <p className="text-[10px] text-neutral-500 text-center mt-1.5 leading-tight">
            Applies this ({currentX}% {currentY}%) position to identical URLs in
            Hero, Client Showcase, CTA, and Story arrays.
          </p>
        </div>

        {/* Photo URL details */}
        <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800/80 space-y-1.5">
          <div className="flex justify-between items-center text-[10px] text-neutral-400">
            <span className="uppercase font-semibold tracking-wider">
              Asset Link
            </span>
            <button
              onClick={copyUrlToClipboard}
              className="text-amber-400 hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" /> Copy URL
            </button>
          </div>
          <p className="text-[10px] text-neutral-400 break-all leading-tight">
            {photo.url}
          </p>
        </div>
      </div>
    </div>
  );
}
