import { forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Porous dark cork panel (plain white in light mode), meant to sit inside ThreeDGoldFrame. Brings only the texture:
 * padding and layout come from `className`, content is stacked above the texture layers.
 */
export const Corkboard = forwardRef<
  HTMLDivElement,
  { className?: string; children: React.ReactNode }
>(function Corkboard({ className, children }, ref) {
  return (
    <div
      ref={ref}
      className={cn("relative rounded-xs bg-white dark:bg-[#141211]", className)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden dark:block">
        <div className="absolute inset-0 bg-[#161413]" />
        <div className="absolute inset-0 bg-[radial-gradient(#272320_2px,transparent_2px)] bg-size-[14px_14px] opacity-80" />
        <div className="absolute inset-0 bg-[radial-gradient(#1e1a18_1.5px,transparent_1.5px)] bg-size-[8px_8px] bg-position-[4px_4px] opacity-55" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-30 brightness-75 contrast-200" />
        <div className="absolute inset-0 bg-linear-to-b from-black/50 via-transparent to-black/65" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
});
