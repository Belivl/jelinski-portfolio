// PROTOTYPE TOOLING — floating variant switcher for throwaway UI prototypes.
// Not for production pages. Hidden outside `npm run dev`.
import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PrototypeVariant {
  key: string;
  name: string;
}

export function PrototypeSwitcher({
  variants,
  current,
  onChange,
  state,
}: {
  variants: PrototypeVariant[];
  current: string;
  onChange: (key: string) => void;
  /** Live state readout shown under the label. */
  state?: Record<string, string | number | boolean>;
}) {
  const index = Math.max(0, variants.findIndex((v) => v.key === current));
  const step = (dir: 1 | -1) =>
    onChange(variants[(index + dir + variants.length) % variants.length].key);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const el = document.activeElement as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable]")) return;
      // Don't fight lightboxes / dialogs that use arrow keys.
      if (document.querySelector('[role="dialog"], [aria-modal="true"]')) return;
      step(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!import.meta.env.DEV) return null;

  const v = variants[index];
  return (
    <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 font-mono">
      <div className="flex items-center gap-1 rounded-full border-2 border-fuchsia-400 bg-white px-1.5 py-1.5 text-black shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous variant"
          className="grid size-8 place-items-center rounded-full hover:bg-black/10"
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="min-w-56 px-2 text-center leading-tight">
          <div className="text-xs font-bold">
            {v.key} · {v.name}{" "}
            <span className="font-normal text-black/50">
              ({index + 1}/{variants.length}, ←/→)
            </span>
          </div>
          {state && (
            <div className="text-[10px] text-black/60">
              {Object.entries(state)
                .map(([k, val]) => `${k}: ${String(val)}`)
                .join(" · ")}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next variant"
          className="grid size-8 place-items-center rounded-full hover:bg-black/10"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
