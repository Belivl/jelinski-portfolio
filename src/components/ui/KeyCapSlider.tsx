import { useId, useRef, type ReactNode } from "react";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  type NumberFormat,
} from "@ui-sdk/react/slider";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
} from "@ui-sdk/react/number-input";
import { cn } from "@/lib/utils";
import { playMechanicalSound } from "@/lib/mechanicalAudio";

export interface KeyCapSliderProps {
  label: ReactNode;
  inputLabel: string;
  unit?: string;
  icon?: ReactNode;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: NumberFormat;
  marks?: string[];
  disabled?: boolean;
  disableSound?: boolean;
  className?: string;
}

const TICK_INTERVAL_MS = 40;

export function KeyCapSlider({
  label,
  inputLabel,
  unit,
  icon,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  format,
  marks,
  disabled = false,
  disableSound = false,
  className,
}: KeyCapSliderProps) {
  const lastTick = useRef(0);
  const labelId = useId();

  return (
    <Slider
      value={value}
      onValueChange={(next) => {
        const n = Array.isArray(next) ? next[0] : next;
        onValueChange(n);
        const now = performance.now();
        if (!disableSound && now - lastTick.current > TICK_INTERVAL_MS) {
          lastTick.current = now;
          playMechanicalSound("release");
        }
      }}
      min={min}
      max={max}
      step={step}
      format={format}
      disabled={disabled}
      aria-labelledby={labelId}
      className={cn(
        "group/slider flex flex-col gap-2 data-disabled:opacity-40",
        className,
      )}
    >
      <span
        id={labelId}
        className="flex items-center gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200"
      >
        {icon}
        {label}
      </span>

      <div className="flex items-center gap-3">
        <SliderControl
          className={cn(
            "relative flex h-12 w-full cursor-pointer items-center rounded-xl px-8 select-none",
            "bg-(--key-socket-bg) border border-(--key-socket-border) border-b-(--key-socket-border-b)",
            "shadow-(--key-socket-shadow)",
            "data-disabled:cursor-not-allowed",
          )}
        >
          <SliderTrack className="h-2 w-full rounded-full inset-shadow-[0_-1px_2px_rgba(255,255,255,0.3),0_2px_2px_rgba(0,0,0,0.5)]">
            <SliderIndicator className="rounded-full bg-neutral-100 dark:bg-neutral-800 inset-shadow-[0_-1px_2px_rgba(255,255,255,0.3),0_2px_2px_rgba(0,0,0,0.5)]" />
            <SliderThumb
              aria-labelledby={labelId}
              className={cn(
                "group/thumb z-10 h-9 w-10 rounded-[9px] transition-[margin,box-shadow] duration-100",
                "cursor-grab data-dragging:cursor-grabbing",
                "shadow-[0_6px_10px_rgba(0,0,0,0.75),0_2px_4px_rgba(0,0,0,0.6)]",
                "hover:mt-px hover:shadow-[0_3px_6px_rgba(0,0,0,0.8),0_1px_2px_rgba(0,0,0,0.6)]",
                // The thumb's inline translate centres it, so the pressed-in dip uses margin
                "data-dragging:mt-0.5 data-dragging:shadow-[0_1px_2px_rgba(0,0,0,0.9)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none flex h-full w-full items-center justify-center rounded-lg p-px",
                  "bg-linear-to-b from-(--key-bezel-from) via-(--key-bezel-via) to-(--key-bezel-to) shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]",
                  "group-hover/thumb:from-[#565656] group-hover/thumb:to-[#2c2c2c]",
                  "group-data-dragging/thumb:from-[#222222] group-data-dragging/thumb:to-[#141414] group-data-dragging/thumb:shadow-(--key-bezel-press-shadow)",
                )}
              >
                <span
                  className={cn(
                    "flex h-full w-full items-center justify-center gap-[3px] rounded-[6px]",
                    "bg-linear-to-b from-(--key-face-from) to-(--key-face-to) shadow-(--key-face-shadow)",
                    "group-data-dragging/thumb:from-[#0c0c0c] group-data-dragging/thumb:to-[#1b1b1b] group-data-dragging/thumb:shadow-(--key-face-press-shadow)",
                  )}
                >
                  {["l", "c", "r"].map((grip) => (
                    <span
                      key={grip}
                      className="h-3.5 w-px rounded-full bg-neutral-500 shadow-[1px_0_0_rgba(0,0,0,0.8)] group-has-focus-visible/thumb:bg-neutral-200 group-data-dragging/thumb:bg-neutral-400"
                    />
                  ))}
                </span>
              </span>
            </SliderThumb>
          </SliderTrack>
        </SliderControl>

        <NumberInput
          value={value}
          onValueChange={(next) => {
            if (next !== null) onValueChange(next);
          }}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className="shrink-0"
        >
          <NumberInputGroup
            className={cn(
              "flex h-12 w-24 sm:w-28 items-center gap-1 rounded-xl px-3 transition-colors",
              "bg-(--key-socket-bg) border border-(--key-socket-border) border-b-(--key-socket-border-b)",
              "shadow-(--key-socket-shadow)",
              "focus-within:border-neutral-500",
            )}
          >
            <NumberInputControl
              aria-label={inputLabel}
              className="w-full min-w-0 bg-transparent text-right text-sm font-bold tabular-nums text-neutral-800 dark:text-neutral-200 outline-none"
            />
            {unit && (
              <span
                aria-hidden="true"
                className="text-xs font-semibold text-neutral-500"
              >
                {unit}
              </span>
            )}
          </NumberInputGroup>
        </NumberInput>
      </div>

      {marks && marks.length > 0 && (
        <div
          aria-hidden="true"
          className="flex justify-between px-1 text-[11px] text-neutral-500"
        >
          {marks.map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      )}
    </Slider>
  );
}
