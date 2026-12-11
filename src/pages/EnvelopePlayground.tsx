import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  RotateCcw,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FoldingEnvelope } from "@/components/ui/FoldingEnvelope";
import { useFoldTimeline } from "@/hooks/useFoldTimeline";

const STEP_LABELS = [
  "0. Flat Sheet",
  "1. Side Flaps Fold In (Corners Ride Along)",
  "2. Entire Bottom Flap Folds Up",
  "3. Bottom Lip Tucks In",
  "4. Card Squeezes and Curls to Pocket Size",
  "5. Card Slides Into the Pocket",
  "6. Top Flap Closes (Top Corners Ride Along)",
  "7. Gold Wax Seal Stamped",
] as const;

const LAST_STEP = STEP_LABELS.length - 1;

const STEP_MODE_KEY = "envelope-lab:stop-after-each-step";

/* ------------------------------------------------------------------ */
/* Playground page                                                     */
/* ------------------------------------------------------------------ */

export function EnvelopePlayground() {
  const [targetStep, setTargetStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // When on, Play advances exactly one step and stops (persisted across reloads)
  const [stopAfterEachStep, setStopAfterEachStep] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STEP_MODE_KEY) !== "false";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STEP_MODE_KEY, String(stopAfterEachStep));
    } catch {
      // storage unavailable: keep in-memory value
    }
  }, [stopAfterEachStep]);

  const handleSettle = useCallback(() => setIsPlaying(false), []);
  const { pos, restartFrom, getLinear } = useFoldTimeline(targetStep, handleSettle);

  const goTo = (step: number) => {
    setIsPlaying(false);
    setTargetStep(Math.min(LAST_STEP, Math.max(0, step)));
  };

  // Numbered steps are direct seeks; arrows and Play retain animated travel.
  const seekTo = (step: number) => {
    const next = Math.min(LAST_STEP, Math.max(0, step));
    setIsPlaying(false);
    setTargetStep(next);
    restartFrom(next);
  };

  const handlePlayToggle = () => {
    if (isPlaying) {
      // Finish the current step, then stop
      setTargetStep(Math.ceil(getLinear() - 1e-6));
      setIsPlaying(false);
      return;
    }
    let from = getLinear();
    if (from >= LAST_STEP) {
      restartFrom(0);
      from = 0;
    }
    setTargetStep(
      stopAfterEachStep
        ? Math.min(LAST_STEP, Math.floor(from + 1e-6) + 1)
        : LAST_STEP,
    );
    setIsPlaying(true);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTargetStep(0);
    restartFrom(0);
  };

  return (
    <div className="relative min-h-screen bg-[#08080a] text-neutral-100 flex flex-col justify-between overflow-hidden select-none font-sans">
      {/* Background Engineering Grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #27272a 1px, transparent 1px),
            linear-gradient(to bottom, #27272a 1px, transparent 1px)
          `,
          backgroundSize: "32px 32px",
        }}
      />

      {/* TOP HEADER */}
      <header className="relative z-30 px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-neutral-950/90 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <Link
            to="/dev/sandbox"
            className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:text-amber-400 transition-colors cursor-pointer"
            title="Back to the sandbox"
            aria-label="Back to the sandbox"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <h1 className="text-sm sm:text-base font-bold font-editorial tracking-tight text-white">
            Envelope lab
          </h1>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1 rounded-full text-xs font-sato bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 hover:text-amber-400 flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </header>

      {/* TOP CONTROL TOOLBAR */}
      <div className="relative z-20 w-full border-b border-white/10 bg-neutral-950/80 backdrop-blur-2xl px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-sato">
        {/* Left: Quick toggle & playback */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(targetStep === LAST_STEP ? 0 : LAST_STEP)}
            className={cn(
              "px-3.5 py-1 rounded-full font-bold transition-all cursor-pointer shadow-sm text-xs",
              targetStep === LAST_STEP
                ? "bg-sky-400 text-neutral-950 hover:bg-sky-300"
                : "bg-amber-400 text-neutral-950 hover:bg-amber-300",
            )}
          >
            {targetStep === LAST_STEP ? "Unfold to flat" : "Fold and seal"}
          </button>

          <button
            type="button"
            onClick={handlePlayToggle}
            className={cn(
              "px-3 py-1 rounded-full font-semibold transition-all cursor-pointer flex items-center gap-1.5 text-xs",
              isPlaying
                ? "bg-emerald-400 text-neutral-950 hover:bg-emerald-300"
                : "bg-white/10 text-white hover:bg-white/20",
            )}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "Pause" : "Play sequence"}</span>
          </button>
        </div>

        {/* Center: Stepper & step name */}
        <div className="flex items-center gap-2 bg-black/50 px-3 py-1 rounded-full border border-white/10">
          <button
            type="button"
            disabled={pos <= 0}
            onClick={() => goTo(Math.ceil(getLinear() - 1e-6) - 1)}
            className="p-1 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white disabled:opacity-30 cursor-pointer"
            title="Previous step"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            {STEP_LABELS.map((label, stepNum) => (
              <button
                key={stepNum}
                type="button"
                onClick={() => seekTo(stepNum)}
                aria-label={`Jump to ${label}`}
                aria-current={pos === stepNum ? "step" : undefined}
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] transition-all cursor-pointer",
                  targetStep === stepNum
                    ? "bg-emerald-400 text-neutral-950 shadow-md ring-1 ring-emerald-300 scale-110"
                    : targetStep > stepNum
                      ? "bg-emerald-950/70 text-emerald-400 border border-emerald-800/40 hover:bg-emerald-900/60"
                      : "bg-white/5 text-neutral-500 hover:bg-white/10 hover:text-neutral-300",
                )}
                title={`Go to ${label}`}
              >
                {stepNum}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={pos >= LAST_STEP}
            onClick={() => goTo(Math.floor(getLinear() + 1e-6) + 1)}
            className="p-1 rounded-full hover:bg-white/10 text-neutral-300 hover:text-white disabled:opacity-30 cursor-pointer"
            title="Next step"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="text-neutral-600">|</span>

          <span className="text-emerald-300 font-semibold text-[11px] max-w-[280px] sm:max-w-none truncate">
            {STEP_LABELS[Math.min(LAST_STEP, Math.round(pos))]}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={stopAfterEachStep}
            onClick={() => setStopAfterEachStep((v) => !v)}
            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            title="When on, Play advances one step at a time"
          >
            <span
              className={cn(
                "relative w-7 h-4 rounded-full transition-colors",
                stopAfterEachStep ? "bg-emerald-400" : "bg-white/15",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-neutral-950 transition-transform duration-200",
                  stopAfterEachStep && "translate-x-3",
                )}
              />
            </span>
            <span>Stop after each step</span>
          </button>

          <div className="text-[11px] text-neutral-500 tabular-nums">
            t = {pos.toFixed(2)} / {LAST_STEP}
          </div>
        </div>
      </div>

      {/* CENTER WORKSPACE CANVAS */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 overflow-hidden cursor-default">
        <FoldingEnvelope pos={pos} />
      </main>

      {/* MINIMAL BOTTOM STATUS BAR */}
      <footer className="relative z-20 px-6 py-2 border-t border-white/5 bg-neutral-950/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 text-[11px] font-sato text-neutral-400">

        <div className="flex items-center gap-3 text-neutral-500">
          <span>Sides: x = 80 / 260</span>
          <span>•</span>
          <span>Bottom: y = 248</span>
          <span>•</span>
          <span>Tongue: y = 338</span>
          <span>•</span>
          <span>Top: y = 112</span>
        </div>
      </footer>
    </div>
  );
}
