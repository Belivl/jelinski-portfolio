import React from "react";
import { playMechanicalSound } from "@/lib/mechanicalAudio";
import { cn } from "@/lib/utils";

interface KeyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  subLegend?: string;
  active?: boolean;
  hasLed?: boolean;
  ledColor?: "amber" | "emerald" | "rose" | "blue";
  disableSound?: boolean;
  colorScheme?: "dark" | "orange" | "gold";
  hasInnerDot?: boolean;
}

const LED_STYLES = {
  amber: "bg-amber-400 shadow-[0_0_8px_2px_rgba(245,158,11,0.7)]",
  emerald: "bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,0.7)]",
  rose: "bg-rose-500 shadow-[0_0_8px_2px_rgba(244,63,94,0.7)]",
  blue: "bg-blue-400 shadow-[0_0_8px_2px_rgba(59,130,246,0.7)]",
};

export const KeyButton = React.forwardRef<HTMLButtonElement, KeyButtonProps>(
  (
    {
      children,
      className,
      subLegend,
      active = false,
      hasLed = false,
      hasInnerDot = false,
      ledColor = "amber",
      disableSound = false,
      colorScheme = "dark",
      onClick,
      onMouseDown,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const handlePressSound = () => {
      if (!disableSound) {
        playMechanicalSound("press");
      }
    };

    const handleReleaseSound = () => {
      if (!disableSound) {
        playMechanicalSound("release");
      }
    };

    return (
      <div className="flex flex-col items-center gap-1">
        <div className="flex overflow-clip p-0.5 group">
          <button
            ref={ref}
            type="button"
            onClick={(e) => {
              onClick?.(e);
            }}
            onMouseDown={(e) => {
              handlePressSound();
              onMouseDown?.(e);
            }}
            onMouseUp={(e) => {
              handleReleaseSound();
              props.onMouseUp?.(e);
            }}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
                handlePressSound();
              }
              onKeyDown?.(e);
            }}
            onKeyUp={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                handleReleaseSound();
              }
              props.onKeyUp?.(e);
            }}
            className={cn(
              "box-content relative border-3 rounded-[14px] w-14 h-14 flex justify-center items-center cursor-pointer select-none",
              "transition-all ease-in-out duration-150 ",
              colorScheme === "orange" || colorScheme === "gold"
                ? "border-[#4a340e] bg-linear-180 from-[#2b1b04] from-1% via-[#8c6520] via-20% to-[#3d2908] group-active:inset-shadow-black inset-shadow-[0px_4px_12px_4px_rgba(0,0,0,0.55)]"
                : "border-black bg-linear-180 from-[#131313] from-1% via-[#4b4b4b] via-20% to-[#1B1B1B] group-active:inset-shadow-black inset-shadow-[0px_4px_12px_4px_rgba(0,0,0,0.45)]",
              className,
            )}
            {...props}
          >
            {/* Bezel inner bezel */}
            <div
              className={cn(
                "flex justify-center items-center rounded-[12px] p-px group-hover:translate-y-[1px] group-active:translate-y-[3px] transition-all ease-in-out duration-150",
                colorScheme === "orange" || colorScheme === "gold"
                  ? "bg-linear-to-b from-[#ebd08d] via-[#b88c3a] to-[#734e12]"
                  : "bg-linear-to-b from-[#464646] to-[#313131]",
              )}
            >
              {/* Inner Keycap Face */}
              <div
                className={cn(
                  "flex justify-center items-center relative box-content rounded-[8px] w-10 h-10 overflow-clip font-bold text-xs",
                  colorScheme === "orange" || colorScheme === "gold"
                    ? "bg-linear-to-b from-[#b3842c] via-[#cf9f3e] to-[#7c5513] text-neutral-950 shadow-[inset_0_1px_1px_rgba(255,248,220,0.4)]"
                    : "bg-linear-to-b from-[#0f0f0f] to-[#292929] text-white/90",
                )}
              >
                {/* Subtle light glow artifact from user design (optional inner dot) */}
                {hasInnerDot && (
                  <div className="absolute bg-white/50 group-hover-blur-xs group-hover:bg-white rounded-full w-4 h-4 transition-all duration-150 ease-in-out blur-md pointer-events-none" />
                )}

                {/* LED Indicator */}
                {hasLed && (
                  <div
                    className={cn(
                      "absolute top-1 right-1 w-1.5 h-1.5 rounded-full transition-all duration-200 pointer-events-none",
                      active
                        ? LED_STYLES[ledColor]
                        : "bg-neutral-800 shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)] border border-white/5",
                    )}
                  />
                )}

                {/* Key Label / Icon */}
                <div className="relative z-10 flex items-center justify-center">
                  {children}
                </div>
              </div>
            </div>
          </button>
        </div>

        {/* Sub-legend if provided */}
        {subLegend && (
          <span className=" text-[9px] tracking-widest uppercase text-neutral-400 select-none">
            {subLegend}
          </span>
        )}
      </div>
    );
  },
);

KeyButton.displayName = "KeyButton";
