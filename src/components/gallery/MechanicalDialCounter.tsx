import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { GlowContent } from "./GlowContent";

interface MechanicalDialCounterProps {
  currentIndex?: number;
  totalPhotos?: number;
  className?: string;
}

/**
 * Mechanical dial counter display that animates the current index number
 * horizontally like an analog odometer / mechanical drum wheel.
 * Slides right-to-left on next (forward) and left-to-right on prev (backward).
 */
export function MechanicalDialCounter({
  currentIndex = 0,
  totalPhotos,
  className,
}: MechanicalDialCounterProps) {
  const prevIndexRef = useRef<number>(currentIndex);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    const prev = prevIndexRef.current;
    if (currentIndex !== prev) {
      if (typeof totalPhotos === "number" && totalPhotos > 1) {
        // Handle wrap-around transitions
        if (prev === totalPhotos - 1 && currentIndex === 0) {
          // Wrapped forward: last -> 0
          setDirection(1);
        } else if (prev === 0 && currentIndex === totalPhotos - 1) {
          // Wrapped backward: 0 -> last
          setDirection(-1);
        } else if (currentIndex > prev) {
          setDirection(1);
        } else {
          setDirection(-1);
        }
      } else {
        setDirection(currentIndex > prev ? 1 : -1);
      }
      prevIndexRef.current = currentIndex;
    }
  }, [currentIndex, totalPhotos]);

  // Motion variants for horizontal mechanical slide
  // direction > 0: entering from right (+100%), exiting to left (-100%)
  // direction < 0: entering from left (-100%), exiting to right (+100%)
  const variants: Variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? "110%" : "-110%",
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: "0%",
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: "spring", stiffness: 420, damping: 28, mass: 0.75 },
        opacity: { duration: 0.16 },
        scale: { duration: 0.16 },
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? "-110%" : "110%",
      opacity: 0,
      scale: 0.9,
      transition: {
        x: { type: "spring", stiffness: 420, damping: 28, mass: 0.75 },
        opacity: { duration: 0.14 },
        scale: { duration: 0.14 },
      },
    }),
  };

  const displayNumber = currentIndex + 1;

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center  rounded-xl select-none transition-all duration-300",
        "bg-(--key-socket-bg) border border-(--key-socket-border) border-b-(--key-socket-border-b)",
        "shadow-(--key-socket-shadow)",
        className,
      )}
      aria-label={`Photo ${displayNumber}${totalPhotos ? ` of ${totalPhotos}` : ""}`}
      role="status"
    >
      {/* Recessed Mechanical Aperture Slot */}
      <div className="relative flex items-center justify-center h-11 min-w-[3.75rem]  px-3.5 overflow-hidden rounded-[10px] bg-[#111114] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(0,0,0,0.8)]">
        {/* Lateral curved shadow masks simulating looking into a mechanical dial aperture */}
        <div className="absolute inset-y-0 left-0 w-3.5 z-20 pointer-events-none bg-linear-to-r from-[#111114] via-[#111114]/85 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-3.5 z-20 pointer-events-none bg-linear-to-l from-[#111114] via-[#111114]/85 to-transparent" />

        {/* Top & bottom subtle cavity depth */}
        <div className="absolute inset-x-0 top-0 h-1.5 z-20 pointer-events-none bg-linear-to-b from-black/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1.5 z-20 pointer-events-none bg-linear-to-t from-black/70 to-transparent" />

        {/* Sliding Mechanical Numerals */}
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.span
            key={displayNumber}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className=" tabular-nums border-x-2 border-white/5 font-bold px-2 text-base text-neutral-100 tracking-wider inline-flex items-center justify-center text-center  drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
          >
            <GlowContent blurAmount="blur-lg" glowOpacity="opacity-80">
              {displayNumber}
            </GlowContent>
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default MechanicalDialCounter;
