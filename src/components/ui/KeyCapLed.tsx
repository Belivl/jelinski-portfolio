import { cn } from "@/lib/utils";

/** The small amber indicator light on a selected keycap. */
export function KeyCapLed({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "size-1.5 shrink-0 rounded-full transition-colors",
        on
          ? "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.9)]"
          : "bg-neutral-700",
      )}
    />
  );
}
