import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import GlassSurface from "@/components/GlassSurface";
import { GlowContent } from "./GlowContent";

interface MiniCRTDisplayProps {
  value: string | number;
  className?: string;
  isLoading?: boolean;
}

export function MiniCRTDisplay({
  value,
  className,
  isLoading,
}: MiniCRTDisplayProps) {
  return (
    <div
      className={cn(
        "relative w-full md:h-8 h-7 rounded-md bg-[#050805] text-center overflow-hidden border border-[#1b251b] border-t-neutral-800/80 border-b-black shadow-[0_2px_8px_rgba(0,0,0,0.7),inset_0_2px_4px_rgba(0,0,0,0.9)] flex items-center justify-center select-none",
        className,
      )}
    >
      {/* Phosphor Backlight Glow */}
      <div className="absolute inset-0 z-0 bg-emerald-950/25 pointer-events-none" />

      {/* Screen Effects */}
      <div className="absolute inset-0 z-10 pointer-events-none opacity-25">
        {/* Scanlines & RGB Aperture */}
        <div className="absolute inset-0 bg-size-[100%_2px,3px_100%] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.4)_50%),linear-gradient(90deg,rgba(0,255,100,0.05),rgba(255,255,255,0.02),rgba(0,100,255,0.05))]" />
        {/* Noise/Grain */}
        <div className="absolute inset-0 bg-[url('/noise.svg')] mix-blend-overlay opacity-25" />
      </div>

      {/* Internal Tube Curvature Vignette */}
      <div className="absolute inset-0 z-15 pointer-events-none shadow-[inset_0_0_8px_rgba(0,0,0,0.95)]" />

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center text-center px-1">
        <GlowContent blurAmount="blur-xs" glowOpacity="opacity-40">
          <motion.span
            key={value}
            initial={{ opacity: 0.5, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "md:text-xs text-[11px] font-bold tracking-widest text-emerald-100 drop-shadow-[0_0_5px_rgba(16,185,129,0.7)] text-center",
              isLoading && "animate-pulse",
            )}
          >
            {isLoading ? "..." : value}
          </motion.span>
        </GlowContent>
      </div>

      {/* Physical Glass Lens Highlights & Reflections */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-[inherit]">
        {/* Specular curved gloss on upper half */}
        <div className="absolute top-0 left-0 right-0 h-[48%] bg-linear-to-b from-white/18 via-white/5 to-transparent rounded-t-[5px]" />
        {/* Top edge glass bevel glint */}
        <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent" />
        {/* Bottom edge glass reflection */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-emerald-400/20 to-transparent" />
        {/* Diagonal light sheen */}
        <div className="absolute -inset-1 bg-linear-to-tr from-transparent via-white/5 to-transparent opacity-60" />
      </div>

      {/* GlassSurface on top of the CRT display */}
      <GlassSurface
        width="100%"
        height="100%"
        borderRadius={5}
        borderWidth={0.015}
        brightness={55}
        opacity={1}
        blur={3}
        displace={0.4}
        distortionScale={-16}
        redOffset={1}
        greenOffset={3}
        blueOffset={6}
        backgroundOpacity={0.02}
        saturation={1.12}
        className="absolute inset-0 z-30 pointer-events-none"
        style={{ position: "absolute" }}
      />
    </div>
  );
}
