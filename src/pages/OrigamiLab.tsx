import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  OrigamiEnvelope,
  type OrigamiTheme,
  type OrigamiCutStyle,
} from "@/components/ui/OrigamiEnvelope";
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Sliders,
  Copy,
  Check,
  Compass,
  Code2,
  Shapes,
} from "lucide-react";
import { toast } from "sonner";

export function OrigamiLab() {
  // Fold State
  const [isFolded, setIsFolded] = useState<boolean>(false);
  const [scrubProgress, setScrubProgress] = useState<number | undefined>(undefined);

  // Studio Settings
  const [theme, setTheme] = useState<OrigamiTheme>("cream");
  const [cutStyle, setCutStyle] = useState<OrigamiCutStyle>("diamond");
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.0);
  const [enableSound, setEnableSound] = useState<boolean>(false);

  // 3D Orbit & Camera
  const [tiltX, setTiltX] = useState<number>(20);
  const [tiltY, setTiltY] = useState<number>(-12);
  const [isDraggingOrbit, setIsDraggingOrbit] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Code copy feedback
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // Effective progress for readout
  const activeProgress = scrubProgress !== undefined ? scrubProgress : isFolded ? 1.0 : 0.0;

  // Manual step jump
  const handleJumpToStep = (targetP: number) => {
    setScrubProgress(undefined);
    setIsFolded(targetP >= 0.5);
    setScrubProgress(targetP);
  };

  const handleToggleFold = () => {
    setScrubProgress(undefined);
    setIsFolded((prev) => !prev);
  };

  // 3D Orbit drag interaction on the background canvas
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDraggingOrbit(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingOrbit) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setTiltY((prev) => Math.min(Math.max(prev + dx * 0.35, -60), 60));
    setTiltX((prev) => Math.min(Math.max(prev - dy * 0.35, -45), 60));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = () => {
    setIsDraggingOrbit(false);
  };

  const handleResetOrbit = () => {
    setTiltX(20);
    setTiltY(-12);
  };

  const handleCopyCode = () => {
    const code = `<OrigamiEnvelope\n  theme="${theme}"\n  cutStyle="${cutStyle}"\n  speed={${speed}}\n  enableSound={${enableSound}}\n/>`;
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    toast.success("OrigamiEnvelope JSX snippet copied!");
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative min-h-screen bg-[#0a0a0c] text-neutral-100 flex flex-col justify-between overflow-hidden select-none font-sans"
    >
      {/* Background Studio Grid & Ambient Lighting */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 45%, #f59e0b 0%, transparent 60%), linear-gradient(to right, #262626 1px, transparent 1px), linear-gradient(to bottom, #262626 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      />

      {/* TOP HEADER / NAVIGATION BAR */}
      <header className="relative z-30 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-neutral-950/70 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <Link
            to="/dev/sandbox"
            className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 hover:text-amber-400 transition-colors cursor-pointer"
            title="Back to the sandbox"
            aria-label="Back to the sandbox"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base sm:text-lg font-bold font-editorial tracking-tight text-white">
              Origami lab
            </h1>
          </div>
        </div>

        {/* Top Right Quick Controls */}
        <div className="flex items-center gap-3">
          {/* Wireframe / Clip-Path Inspector Toggle */}
          <button
            type="button"
            onClick={() => setShowWireframe((w) => !w)}
            className={`px-3 py-1.5 rounded-full text-xs font-sato flex items-center gap-1.5 border transition-all cursor-pointer ${
              showWireframe
                ? "bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                : "bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10 hover:text-white"
            }`}
            title="Toggle clip-path wireframe boundaries"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clip-path wireframe</span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => setEnableSound((s) => !s)}
            className={`px-3 py-1.5 rounded-full text-xs font-sato flex items-center gap-1.5 border transition-all cursor-pointer ${
              enableSound
                ? "bg-amber-400/20 text-amber-300 border-amber-400/40"
                : "bg-white/5 text-neutral-400 border-white/10 hover:bg-white/10 hover:text-white"
            }`}
            title="Sound effects muted by default"
          >
            {enableSound ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{enableSound ? "Sound ON" : "Muted"}</span>
          </button>

          {/* Copy JSX snippet */}
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3 py-1.5 rounded-full text-xs font-sato bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 hover:text-amber-400 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isCopied ? "Copied" : "Copy JSX"}</span>
          </button>
        </div>
      </header>

      {/* CENTER 3D STAGE */}
      <main
        onPointerDown={handlePointerDown}
        className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 cursor-grab active:cursor-grabbing overflow-hidden"
      >
        {/* Subtle Orbit Hint */}
        <div className="absolute top-4 left-6 flex items-center gap-2 text-neutral-500 font-sato text-[11px] pointer-events-none">
          <Compass className="w-3.5 h-3.5 text-amber-500/70" />
          <span>Click & drag canvas to orbit 3D camera ({tiltX.toFixed(0)}°, {tiltY.toFixed(0)}°)</span>
        </div>

        {/* The Origami Envelope Component */}
        <OrigamiEnvelope
          progress={scrubProgress}
          isFolded={isFolded}
          onToggleFold={handleToggleFold}
          theme={theme}
          cutStyle={cutStyle}
          showWireframe={showWireframe}
          speed={speed}
          enableSound={enableSound}
          tiltX={tiltX}
          tiltY={tiltY}
          scale={0.95}
        />
      </main>

      {/* BOTTOM GLASSMORPHIC CONTROL DASHBOARD */}
      <footer className="relative z-30 p-4 sm:p-6 max-w-5xl mx-auto w-full">
        <div className="p-4 sm:p-5 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-2xl shadow-2xl space-y-4">
          {/* Row 1: Primary Toggle + 5 Step Buttons + Orbit Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Auto Fold / Undo Button */}
            <button
              type="button"
              onClick={handleToggleFold}
              className={`py-2.5 px-6 rounded-full font-bold text-xs font-sato flex items-center gap-2.5 shadow-lg transition-all active:scale-95 cursor-pointer ${
                isFolded
                  ? "bg-neutral-800 text-amber-400 border border-amber-400/40 hover:bg-neutral-700"
                  : "bg-amber-400 hover:bg-amber-300 text-neutral-950 shadow-amber-400/20"
              }`}
            >
              {isFolded ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Unfold</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Fold</span>
                </>
              )}
            </button>

            {/* Step Milestones */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10 text-xs font-sato">
              <button
                type="button"
                onClick={() => handleJumpToStep(0.0)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeProgress <= 0.05 ? "bg-amber-400 text-neutral-950 font-bold" : "text-neutral-400 hover:text-white"
                }`}
              >
                0: Flat
              </button>
              <button
                type="button"
                onClick={() => handleJumpToStep(0.28)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeProgress > 0.05 && activeProgress <= 0.38
                    ? "bg-amber-400 text-neutral-950 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                1: Left
              </button>
              <button
                type="button"
                onClick={() => handleJumpToStep(0.52)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeProgress > 0.38 && activeProgress <= 0.62
                    ? "bg-amber-400 text-neutral-950 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                2: Right
              </button>
              <button
                type="button"
                onClick={() => handleJumpToStep(0.76)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeProgress > 0.62 && activeProgress <= 0.88
                    ? "bg-amber-400 text-neutral-950 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                3: Bottom
              </button>
              <button
                type="button"
                onClick={() => handleJumpToStep(1.0)}
                className={`px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                  activeProgress > 0.88 ? "bg-amber-400 text-neutral-950 font-bold" : "text-neutral-400 hover:text-white"
                }`}
              >
                4: Sealed
              </button>
            </div>

            {/* Reset Camera Orbit */}
            <button
              type="button"
              onClick={handleResetOrbit}
              className="px-3 py-1.5 rounded-full text-xs font-sato text-neutral-400 hover:text-white border border-white/10 bg-white/5 hover:bg-white/10 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset view</span>
            </button>
          </div>

          {/* Row 2: Real-time Scrub Slider */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/40 px-4 py-3 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 shrink-0 text-xs font-sato text-neutral-400">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-semibold text-neutral-300">Fold:</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.005"
              value={activeProgress}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setScrubProgress(val);
                setIsFolded(val >= 0.5);
              }}
              className="flex-1 w-full accent-amber-400 h-2 rounded-lg bg-neutral-800 cursor-pointer"
            />
            <div className="font-sato text-xs text-amber-400 font-bold min-w-[3.5rem] text-right">
              {Math.round(activeProgress * 100)}%
            </div>
          </div>

          {/* Row 3: Styling, Origami Cut & Speed Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs font-sato text-neutral-400">
            {/* Cut Style Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                <Shapes className="w-3 h-3 text-amber-400" />
                <span>Clip-path cut:</span>
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-full bg-black/40 border border-white/10">
                {(["diamond", "chamfer", "baronial"] as OrigamiCutStyle[]).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setCutStyle(style)}
                    className={`px-2.5 py-1 rounded-full text-xs capitalize transition-colors cursor-pointer ${
                      cutStyle === style
                        ? "bg-amber-400 text-neutral-950 font-bold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Toggle */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-500">Washi:</span>
              <div className="flex items-center gap-1 p-0.5 rounded-full bg-black/40 border border-white/10">
                <button
                  type="button"
                  onClick={() => setTheme("cream")}
                  className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                    theme === "cream"
                      ? "bg-amber-100 text-neutral-900 font-bold shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Ivory
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("charcoal")}
                  className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                    theme === "charcoal"
                      ? "bg-neutral-800 text-amber-300 font-bold shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  Charcoal
                </button>
              </div>
            </div>

            {/* Speed Multiplier */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-neutral-500">Speed:</span>
              <div className="flex items-center gap-1 p-0.5 rounded-full bg-black/40 border border-white/10">
                {[0.25, 0.5, 1.0, 2.0].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpeed(s)}
                    className={`px-2.5 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                      speed === s
                        ? "bg-amber-400 text-neutral-950 font-bold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
