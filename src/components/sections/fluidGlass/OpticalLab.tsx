import { useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Check, Compass, Copy, Eye, Layers, Maximize2, Palette, Sliders } from "lucide-react";
import { FluidGlass } from "@/components/ui/FluidGlass";
import { Button } from "@/components/ui/button";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import { MaterialControls } from "./MaterialControls";
import { DEFAULT_NAV_ITEMS, PRESETS, buildFluidGlassJsx, type GlassMaterial, type GlassMode, type GlassPreset } from "./presets";

/** The 3D FluidGlass playground: shape, presets, live material controls and a copyable JSX snippet. */
export function OpticalLab() {
  const [mode, setMode] = useState<GlassMode>("bar");
  const [activePreset, setActivePreset] = useState("apple-vision");
  const [material, setMaterial] = useState<GlassMaterial>(PRESETS[0].props);
  const [showControls, setShowControls] = useState(true);
  const [copied, copy] = useCopyFeedback();

  const applyPreset = (preset: GlassPreset) => {
    setActivePreset(preset.id);
    setMaterial(preset.props);
    toast.success(`Applied "${preset.name}" preset`);
  };
  const copyJsx = () => {
    copy(buildFluidGlassJsx(mode, material));
    toast.success("React Bits configuration copied to clipboard!");
  };
  const currentModeProps = { ...material, navItems: DEFAULT_NAV_ITEMS };

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-8">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-2 bg-[#090a0f] border border-white/10 rounded-2xl">
        {/* Mode Switcher */}
        <div className="flex items-center bg-black/60 p-1 rounded-xl border border-white/10 gap-1">
          {[
            { id: "bar" as const, label: "Bottom Bar Dock", icon: Layers },
            { id: "lens" as const, label: "Prismatic Lens", icon: Compass },
            { id: "cube" as const, label: "Refractive Cube", icon: Maximize2 },
          ].map((m) => {
            const Icon = m.icon;
            const isActive = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                      onClick={() => setMode(m.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-amber-500 text-black font-bold shadow-md"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Optical Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 custom-scrollbar">
          <span className="text-[11px] text-neutral-500 px-2 flex items-center gap-1 shrink-0">
            <Palette className="w-3.5 h-3.5 text-neutral-400" /> Presets:
          </span>
          {PRESETS.map((preset) => {
            const isSelected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                      onClick={() => applyPreset(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all border ${
                  isSelected
                    ? "bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold"
                    : "bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10"
                }`}
                title={preset.desc}
              >
                {preset.name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowControls((prev) => !prev)}
            className="border-white/10 bg-white/5 hover:bg-white/10 text-neutral-300 text-xs h-9"
          >
            <Sliders className="w-3.5 h-3.5 mr-1.5 text-amber-400" />
            {showControls ? "Hide Controls" : "Show Controls"}
          </Button>
          <Button
            size="sm"
            onClick={copyJsx}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-9 px-4 shadow-md"
          >
            {copied ? <Check className="w-3.5 h-3.5 mr-1.5" /> : <Copy className="w-3.5 h-3.5 mr-1.5" />}
            Copy JSX
          </Button>
        </div>
      </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 3D Canvas Stage Container */}
      <div className={`${showControls ? "lg:col-span-8" : "lg:col-span-12"} transition-all duration-300`}>
        <div className="relative h-[650px] w-full bg-[#08090d] border border-white/15 rounded-3xl overflow-hidden shadow-2xl group">
          {/* Top Canvas Status Bar */}
          <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-[11px] text-neutral-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Mode: <strong className="text-white uppercase">{mode}</strong></span>
              <span className="text-neutral-600">|</span>
              <span>IOR: <strong className="text-amber-400">{material.ior.toFixed(2)}</strong></span>
            </div>

            <div className="hidden sm:flex items-center gap-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15 text-[11px] text-neutral-400">
              <Eye className="w-3 h-3 text-amber-400" />
              <span>Scroll canvas down to inspect refraction depth</span>
            </div>
          </div>

          {/* FluidGlass 3D Component */}
          <FluidGlass
            mode={mode}
            lensProps={mode === "lens" ? currentModeProps : {}}
            barProps={mode === "bar" ? currentModeProps : {}}
            cubeProps={mode === "cube" ? currentModeProps : {}}
          />
        </div>
      </div>

        {showControls && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-4 space-y-5">
            <MaterialControls
              material={material}
              onChange={(patch) => setMaterial((prev) => ({ ...prev, ...patch }))}
              onReset={() => applyPreset(PRESETS[0])}
            />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
