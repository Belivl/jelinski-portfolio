import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { playMechanicalSound } from "@/lib/mechanicalAudio";

export interface GoldWaxSealProps {
  size?: "sm" | "md" | "lg" | number;
  className?: string;
  glowing?: boolean;
  stamped?: boolean;
  onClick?: () => void;
}

export function GoldWaxSeal({
  size = "md",
  className = "",
  glowing = false,
  stamped = false,
  onClick,
}: GoldWaxSealProps) {
  // Stamp trigger count to allow re-stamping on click
  const [stampKey, setStampKey] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Pixel dimensions
  const pixelSize =
    typeof size === "number"
      ? size
      : size === "sm"
      ? 68
      : size === "lg"
      ? 128
      : 96;

  // Trigger sound on initial stamp if stamped is requested
  useEffect(() => {
    if (stamped) {
      // Slight delay so the stamp slams down right on impact
      const timer = setTimeout(() => {
        playMechanicalSound("press");
      }, 70);
      return () => clearTimeout(timer);
    }
  }, [stamped]);

  const handleSealClick = () => {
    playMechanicalSound("press");
    setStampKey((prev) => prev + 1);
    if (onClick) onClick();
  };

  return (
    <div
      style={{
        width: pixelSize,
        height: pixelSize,
      }}
      className={cn(
        "relative select-none shrink-0 inline-block overflow-visible cursor-pointer",
        className
      )}
      onClick={handleSealClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. Tactile Impact Shockwave Ripple (triggers on mount / re-stamp) */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={`shockwave-${stampKey}`}
          initial={{ scale: 0.6, opacity: 0.7 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(245, 175, 38, 0.4) 0%, rgba(200, 131, 16, 0.15) 50%, transparent 75%)",
          }}
        />
      </AnimatePresence>

      {/* 2. Physical Stamp & Hover Motion Container */}
      <motion.div
        key={`seal-stamp-${stampKey}`}
        initial={
          stamped || stampKey > 0
            ? { scale: 2.3, y: -45, rotate: -22, opacity: 0 }
            : { scale: 1, y: 0, rotate: -4, opacity: 1 }
        }
        animate={{ scale: 1, y: 0, rotate: -4, opacity: 1 }}
        whileHover={{
          scale: 1.08,
          y: -4,
          rotate: -1,
          transition: { type: "spring", stiffness: 380, damping: 18 },
        }}
        whileTap={{
          scale: 0.94,
          y: 2,
          transition: { type: "spring", stiffness: 500, damping: 20 },
        }}
        transition={{
          type: "spring",
          stiffness: 420,
          damping: 22,
          mass: 1.1,
        }}
        className="w-full h-full relative"
      >
        {/* Soft Ambient Shadow + 3D Elevation Drop Shadow */}
        <div
          className={cn(
            "w-full h-full transition-all duration-300 pointer-events-none",
            glowing && "drop-shadow-[0_0_35px_rgba(255,200,60,0.85)]",
            isHovered
              ? "drop-shadow-[0_16px_22px_rgba(35,18,2,0.52)] drop-shadow-[0_4px_8px_rgba(25,10,0,0.4)]"
              : "drop-shadow-[0_8px_14px_rgba(35,18,2,0.42)] drop-shadow-[0_2px_4px_rgba(25,10,0,0.3)]"
          )}
        >
          {/* Main Gold Wax Seal PNG Image */}
          <img
            src="/gfx/wax_seal_gold.webp"
            alt="Gold Wax Seal"
            draggable={false}
            className="w-full h-full object-contain pointer-events-none select-none"
          />
        </div>

        {/* 3. Specular Light Sheen Sweeping Effect on Hover */}
        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none opacity-80 mix-blend-overlay">
          <motion.div
            initial={{ x: "-150%", opacity: 0 }}
            animate={
              isHovered
                ? { x: "150%", opacity: [0, 1, 1, 0] }
                : { x: "-150%", opacity: 0 }
            }
            transition={{
              duration: 0.9,
              ease: "easeInOut",
              repeat: isHovered ? Infinity : 0,
              repeatDelay: 1.5,
            }}
            className="w-full h-full transform -skew-x-25 bg-gradient-to-r from-transparent via-white/50 to-transparent"
          />
        </div>

        {/* 4. Magical Micro-Sparkles on Gold Highlights */}
        {/* Top-Right Starburst */}
        <motion.div
          animate={
            isHovered
              ? { scale: [0, 1.25, 0], opacity: [0, 1, 0], rotate: [0, 90, 180] }
              : { scale: [0, 0.9, 0], opacity: [0, 0.7, 0], rotate: [0, 60, 120] }
          }
          transition={{
            duration: isHovered ? 1.4 : 2.8,
            repeat: Infinity,
            delay: 0.2,
            ease: "easeInOut",
          }}
          className="absolute top-2 right-4 w-3.5 h-3.5 pointer-events-none"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 0L14.2 9.8L24 12L14.2 14.2L12 24L9.8 14.2L0 12L9.8 9.8L12 0Z"
              fill="#fff7d6"
              className="drop-shadow-[0_0_6px_rgba(255,235,160,0.9)]"
            />
          </svg>
        </motion.div>

        {/* Bottom-Left Shimmer Sparkle */}
        <motion.div
          animate={
            isHovered
              ? { scale: [0, 1.15, 0], opacity: [0, 0.95, 0], rotate: [0, -90, -180] }
              : { scale: [0, 0.8, 0], opacity: [0, 0.5, 0], rotate: [0, -45, -90] }
          }
          transition={{
            duration: isHovered ? 1.6 : 3.2,
            repeat: Infinity,
            delay: 0.9,
            ease: "easeInOut",
          }}
          className="absolute bottom-3 left-4 w-3 h-3 pointer-events-none"
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              d="M12 0L13.8 10.2L24 12L13.8 13.8L12 24L10.2 13.8L0 12L10.2 10.2L12 0Z"
              fill="#ffffff"
              className="drop-shadow-[0_0_5px_rgba(255,255,255,0.9)]"
            />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default GoldWaxSeal;
