import type React from "react";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import GlassSurface from "@/components/GlassSurface";

/**
 * Dark CRT screen behind refractive glass: bezel, noise, scanlines, vignette,
 * a drifting scan line and a GlassSurface layer on top. Shared by the
 * lightbox info display (RetroDisplay) and the blog post header.
 *
 * `softOnMobile`: below the sm breakpoint, use a much weaker refraction. The
 * displacement is in pixels, so on a narrow phone screen the full strength
 * bends the text too much.
 */
export function GlassScreen({
  children,
  className,
  contentClassName,
  softOnMobile = false,
}: {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  softOnMobile?: boolean;
}) {
  const isMobile = useIsMobile(softOnMobile);
  const soft = softOnMobile && isMobile;

  return (
    <div
      className={cn(
        "relative bg-[#0a0f0a] border-4 border-[#1a1f1a] border-b-4 border-t-4 border-t-black/10 border-b-[#2c352c] rounded-lg overflow-hidden shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)] p-2 flex flex-col items-center justify-center w-fit",
        className,
      )}
    >
      {/* Screen effects */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-[url('/noise.svg')] opacity-10 mix-blend-overlay" />
      <div className="absolute inset-0 z-10 pointer-events-none bg-linear-to-b from-transparent via-neutral-500/5 to-transparent bg-size-[100%_4px]" />
      <div className="absolute inset-0 z-20 pointer-events-none shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]" />
      <motion.div
        animate={{ y: ["0px", "100px"] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="border border-emerald-500/20 blur-[2px] z-20"
      />

      <div className={cn("relative z-0", contentClassName)}>{children}</div>

      {/* Refractive glass on top of the screen */}
      <GlassSurface
        width="100%"
        height="100%"
        borderRadius={6}
        borderWidth={0.18}
        brightness={50}
        opacity={1}
        blur={4}
        displace={soft ? 0.2 : 0.5}
        distortionScale={soft ? -8 : -30}
        redOffset={soft ? 1 : 5}
        greenOffset={soft ? 1 : 5}
        blueOffset={soft ? 1 : 5}
        backgroundOpacity={0.02}
        saturation={1.08}
        className="absolute inset-0 z-30 pointer-events-none"
        style={{ position: "absolute" }}
      />
    </div>
  );
}

/** True below Tailwind's sm breakpoint (640px). Only listens when `enabled`. */
function useIsMobile(enabled: boolean) {
  const [isMobile, setIsMobile] = useState(
    () => enabled && typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches,
  );
  useEffect(() => {
    if (!enabled) return;
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [enabled]);
  return isMobile;
}
