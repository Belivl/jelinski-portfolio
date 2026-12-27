import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import { playKeyPress } from "@/lib/mechanicalAudio";
import { KEYCAP_SOCKET, keycapBezel, keycapFace, keycapTravel } from "@/components/ui/keycap/styles";

export interface KeySegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
}

/**
 * A row of mechanical keys in one socket where exactly one stays pressed (a radio group).
 * Same material as the gallery's view switch; used for sort order and the map's filters.
 * Keys share the row's width, so give the group a width (or flex-1) to stretch it.
 */
export function KeySegment<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  ariaLabelledBy,
  className,
}: {
  options: readonly KeySegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn("flex p-1 rounded-xl gap-[2px] select-none", KEYCAP_SOCKET, className)}
    >
      {options.map(({ value: optionValue, label, icon: Icon }) => {
        const active = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              if (active) return;
              playKeyPress();
              onChange(optionValue);
            }}
            className={cn(
              "flex-1 min-w-0 h-9 rounded-[9px] cursor-pointer transition-all duration-150 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400",
              active && "cursor-default",
              keycapTravel(active),
            )}
          >
            <div className={cn("flex w-full h-full rounded-lg p-px transition-all duration-150", keycapBezel(active))}>
              <div
                className={cn(
                  "flex items-center justify-center gap-1.5 w-full h-full px-1.5 sm:px-2.5 rounded-[6px] text-[11px] sm:text-xs whitespace-nowrap transition-all duration-150",
                  keycapFace(active),
                  active ? "font-bold" : "font-medium group-hover:text-neutral-900 dark:group-hover:text-white",
                )}
              >
                {Icon && <Icon aria-hidden className="size-3.5 shrink-0" />}
                <span className="truncate">{label}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
