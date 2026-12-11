import { useState } from "react";
import { Layers, Radio, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { RecorderView } from "./fluidGlass/RecorderView";
import { OpticalLab } from "./fluidGlass/OpticalLab";

/** Sandbox showcase: the tactile field recorder and the 3D FluidGlass optics lab. */
export function FluidGlassBarSection() {
  const [sectionView, setSectionView] = useState<"recorder" | "optical-lab">("recorder");

  return (
    <section className="relative py-16 md:py-24 bg-[#08090c] text-white overflow-hidden border-y border-white/10">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-linear-to-tr from-amber-500/10 via-cyan-500/10 to-red-500/10 blur-[150px] pointer-events-none rounded-full" />

      <div className="container mx-auto px-4 sm:px-6 max-w-7xl relative z-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="gold" className="gap-1.5 px-3 py-1 uppercase tracking-wider text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Physical Audio & Optics Lab
              </Badge>
              <span className="text-[11px] text-neutral-500 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                TP-7 Field Architecture
              </span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white font-sans">
              Tactile Audio & Fluid Glass Studio
            </h2>
            <p className="text-sm text-neutral-400 max-w-2xl leading-relaxed">
              Precision skeuomorphic audio recorder with physical rotary tape wheel, real-time waveform needle, dual VU meters, mechanical clicks, and optical glass refractions.
            </p>
          </div>

          {/* View Switcher: Recorder vs Optical Lab */}
          <div className="flex items-center gap-2 bg-[#121318] p-1.5 rounded-2xl border border-white/10">
            <button
              type="button"
                aria-pressed={sectionView === "recorder"}
                onClick={() => setSectionView("recorder")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sectionView === "recorder"
                  ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Field Recorder Deck</span>
            </button>
            <button
              type="button"
                aria-pressed={sectionView === "optical-lab"}
                onClick={() => setSectionView("optical-lab")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sectionView === "optical-lab"
                  ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3D Optical Glass Lab</span>
            </button>
          </div>
        </div>

        {sectionView === "recorder" ? <RecorderView /> : <OpticalLab />}
      </div>
    </section>
  );
}

export default FluidGlassBarSection;
