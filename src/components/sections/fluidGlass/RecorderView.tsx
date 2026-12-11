import { motion } from "motion/react";
import { TactileFieldRecorder } from "@/components/audio-deck/TactileFieldRecorder";

const SPECS = [
  { label: "FORMAT", value: "96kHz / 24-bit WAV", highlight: false },
  { label: "ROTARY TRANSPORT", value: "Infinite Lathe Jog", highlight: false },
  { label: "REFRACTION OPTICS", value: "Dual Convex Glass Bubbles", highlight: true },
  { label: "ACTUATION", value: "Mechanical Haptics", highlight: false },
]

/** The tactile field recorder with its spec sheet. */
export function RecorderView() {
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <TactileFieldRecorder />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/5 text-xs text-neutral-400">
        {SPECS.map((spec) => (
          <div key={spec.label} className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
            <span className="text-neutral-500 block text-[10px]">{spec.label}</span>
            <span className={spec.highlight ? "text-amber-400 font-semibold" : "text-white font-semibold"}>{spec.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
