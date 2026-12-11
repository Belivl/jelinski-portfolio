import React, { useMemo, useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { playPaperRustleSound, playWaxSealThudSound } from "@/lib/mechanicalAudio";

export type OrigamiTheme = "cream" | "charcoal";
export type OrigamiCutStyle = "diamond" | "chamfer" | "baronial";

export interface OrigamiEnvelopeProps {
  /**
   * Progress of the fold from 0 (completely flat sheet) to 1 (sealed envelope).
   * If provided, overrides internal animated state for manual scrubbing.
   */
  progress?: number;
  /**
   * Boolean state for simple toggle fold.
   */
  isFolded?: boolean;
  /**
   * Callback when the envelope is clicked in interactive mode.
   */
  onToggleFold?: () => void;
  /**
   * Visual paper theme: 'cream' (ivory washi with gold foil) or 'charcoal' (obsidian washi with brass foil).
   */
  theme?: OrigamiTheme;
  /**
   * Geometric cut style for the origami polygon flaps.
   */
  cutStyle?: OrigamiCutStyle;
  /**
   * Whether to display clip-path crease guides and polygon wireframe outlines.
   */
  showWireframe?: boolean;
  /**
   * Speed duration multiplier (1.0 = standard speed, 0.5 = slow-mo, 2.0 = fast).
   */
  speed?: number;
  /**
   * Whether to play procedural origami fold sounds. Default false (silent by default).
   */
  enableSound?: boolean;
  /**
   * Camera tilt in degrees for 3D inspection.
   */
  tiltX?: number;
  tiltY?: number;
  /**
   * Allow clicking the envelope directly to toggle fold state.
   */
  interactive?: boolean;
  /**
   * Custom content to place inside the center of the origami paper.
   */
  children?: React.ReactNode;
  /**
   * Additional CSS classes for the root container.
   */
  className?: string;
  /**
   * Scale multiplier for overall size. Default 1.0.
   */
  scale?: number;
}

/**
 * Helper to clamp values between min and max
 */
function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/**
 * Maps a sub-range [start, end] of progress [0, 1] to an output range [outMin, outMax]
 */
function mapRange(
  val: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  if (val <= inMin) return outMin;
  if (val >= inMax) return outMax;
  const t = (val - inMin) / (inMax - inMin);
  return outMin + t * (outMax - outMin);
}

export function OrigamiEnvelope({
  progress: controlledProgress,
  isFolded = false,
  onToggleFold,
  theme = "cream",
  cutStyle = "diamond",
  showWireframe = false,
  speed = 1.0,
  enableSound = false,
  tiltX = 20,
  tiltY = -12,
  interactive = true,
  children,
  className,
  scale = 1.0,
}: OrigamiEnvelopeProps) {
  // MotionValue-driven spring animation so that prop changes reliably animate
  const initialP = controlledProgress !== undefined ? controlledProgress : isFolded ? 1 : 0;
  const progressMV = useMotionValue<number>(initialP);

  const springProgress = useSpring(progressMV, {
    stiffness: 110 * speed,
    damping: 18,
    mass: 0.8,
  });

  const [effectiveProgress, setEffectiveProgress] = useState<number>(initialP);

  // Sync MotionValue when props change
  useEffect(() => {
    if (controlledProgress !== undefined) {
      progressMV.set(controlledProgress);
      setEffectiveProgress(controlledProgress);
    } else {
      progressMV.set(isFolded ? 1 : 0);
    }
  }, [controlledProgress, isFolded, progressMV]);

  // Subscribe to spring value
  useEffect(() => {
    const unsub = springProgress.on("change", (latest) => {
      setEffectiveProgress(latest);
    });
    return () => unsub();
  }, [springProgress]);

  // Interactive pull-out letter state
  const [isLetterPulled, setIsLetterPulled] = useState<boolean>(false);

  // When fold begins, automatically tuck the letter back inside
  useEffect(() => {
    if (effectiveProgress > 0.05 && isLetterPulled) {
      setIsLetterPulled(false);
    }
  }, [effectiveProgress, isLetterPulled]);

  // Audio trigger on folding milestones
  const lastStepRef = useRef<number>(0);
  useEffect(() => {
    if (!enableSound) return;
    const currentStep = Math.floor(effectiveProgress * 4);
    if (currentStep !== lastStepRef.current) {
      lastStepRef.current = currentStep;
      if (currentStep === 4) {
        playWaxSealThudSound();
      } else {
        playPaperRustleSound();
      }
    }
  }, [effectiveProgress, enableSound]);

  // ---------------------------------------------------------------------------
  // DIMENSIONS FOR ORIGAMI BASE & FLAPS
  // ---------------------------------------------------------------------------
  const BODY_W = 320;
  const BODY_H = 200;
  const FLAP_W = 168; // 160 + 8px overlap
  const FLAP_H_BOTTOM = 124;
  const FLAP_H_TOP = 130;

  const p = clamp(effectiveProgress, 0, 1);

  // ---------------------------------------------------------------------------
  // KINEMATICS FOR 4-FLAP ORIGAMI FOLD (Unfolded flat -> Folded sealed)
  // ---------------------------------------------------------------------------
  // Flap 1 (Left Wing):   0.00 -> 0.28, rotateY: 0deg -> 180deg
  // Flap 2 (Right Wing):  0.24 -> 0.52, rotateY: 0deg -> -180deg
  // Flap 3 (Bottom Flap): 0.48 -> 0.76, rotateX: 0deg -> 180deg
  // Flap 4 (Top Flap):    0.72 -> 1.00, rotateX: 0deg -> -180deg

  const leftFoldAngle = mapRange(p, 0.0, 0.28, 0, 180);
  const leftShadowOpacity = Math.sin((leftFoldAngle / 180) * Math.PI) * 0.45;

  const rightFoldAngle = mapRange(p, 0.24, 0.52, 0, -180);
  const rightShadowOpacity = Math.sin((Math.abs(rightFoldAngle) / 180) * Math.PI) * 0.5;

  const bottomFoldAngle = mapRange(p, 0.48, 0.76, 0, 180);
  const bottomShadowOpacity = Math.sin((bottomFoldAngle / 180) * Math.PI) * 0.55;

  const topFoldAngle = mapRange(p, 0.72, 1.0, 0, -180);
  const topShadowOpacity = Math.sin((Math.abs(topFoldAngle) / 180) * Math.PI) * 0.6;

  // Gold Diamond Foil Seal
  const sealScale = mapRange(p, 0.88, 1.0, 0, 1);
  const sealOpacity = mapRange(p, 0.86, 0.98, 0, 1);

  // Dynamic Z elevation for realistic physical stacking
  // Base Tray = 0px
  // Inside Letter = 1px
  // Left Flap = 2px (when folded)
  // Right Flap = 4px (when folded)
  // Bottom Flap = 6px (when folded)
  // Top Flap = 8px (when folded)
  // Wax Seal = 10px
  const leftZ = p > 0.14 ? 2 : 1;
  const rightZ = p > 0.38 ? 4 : 1;
  const bottomZ = p > 0.62 ? 6 : 1;
  const topZ = p > 0.86 ? 8 : 1;

  // ---------------------------------------------------------------------------
  // CLIP-PATH POLYGON DEFINITIONS ACCORDING TO CUT STYLE (inspired by origamitest.tsx)
  // ---------------------------------------------------------------------------
  const clipPaths = useMemo(() => {
    switch (cutStyle) {
      case "chamfer":
        return {
          left: "polygon(100% 0%, 15% 35%, 0% 50%, 15% 65%, 100% 100%)",
          right: "polygon(0% 0%, 85% 35%, 100% 50%, 85% 65%, 0% 100%)",
          bottom: "polygon(0% 0%, 35% 85%, 50% 100%, 65% 85%, 100% 0%)",
          top: "polygon(0% 100%, 35% 15%, 50% 0%, 65% 15%, 100% 100%)",
        };
      case "baronial":
        return {
          left: "polygon(100% 0%, 8% 46%, 0% 50%, 8% 54%, 100% 100%)",
          right: "polygon(0% 0%, 92% 46%, 100% 50%, 92% 54%, 0% 100%)",
          bottom: "polygon(0% 0%, 8% 100%, 92% 100%, 100% 0%)",
          top: "polygon(0% 100%, 50% 0%, 100% 100%)",
        };
      case "diamond":
      default:
        return {
          left: "polygon(100% 0%, 0% 50%, 100% 100%)",
          right: "polygon(0% 0%, 100% 50%, 0% 100%)",
          bottom: "polygon(0% 0%, 50% 100%, 100% 0%)",
          top: "polygon(0% 100%, 50% 0%, 100% 100%)",
        };
    }
  }, [cutStyle]);

  // Theme styling palettes
  const isCream = theme === "cream";

  const palette = useMemo(
    () => ({
      // Base Sheet (Interior face when unfolded)
      frontBg: isCream ? "bg-[#faf7f0]" : "bg-[#18181c]",
      frontBorder: isCream ? "border-[#e6decb]" : "border-[#33333d]",
      frontText: isCream ? "text-neutral-800" : "text-neutral-200",
      frontFoil: isCream
        ? "linear-gradient(135deg, rgba(217,119,6,0.18) 0%, rgba(245,158,11,0.35) 50%, rgba(217,119,6,0.18) 100%)"
        : "linear-gradient(135deg, rgba(245,158,11,0.12) 0%, rgba(251,191,36,0.28) 50%, rgba(245,158,11,0.12) 100%)",

      // Paper Back (Exterior face when folded)
      backBg: isCream ? "bg-[#f3edd9]" : "bg-[#141417]",
      backBorder: isCream ? "border-[#ded5c0]" : "border-[#2a2a34]",
      backFoilTrim: isCream ? "border-amber-700/30" : "border-amber-400/30",
      goldAccent: isCream ? "#b45309" : "#fbbf24",
      creaseColor: isCream ? "rgba(180, 83, 9, 0.28)" : "rgba(251, 191, 36, 0.35)",

      // Letter inside styling
      letterBg: isCream ? "bg-[#ffffff]" : "bg-[#202026]",
      letterBorder: isCream ? "border-amber-900/15" : "border-white/10",
      letterShadow: isCream
        ? "0 10px 25px -5px rgba(180, 130, 80, 0.25)"
        : "0 12px 30px -5px rgba(0, 0, 0, 0.6)",

      // Desk drop shadow
      deskShadow: isCream
        ? "0 35px 70px -15px rgba(120, 95, 60, 0.35), 0 15px 30px rgba(0,0,0,0.15)"
        : "0 35px 80px -15px rgba(0, 0, 0, 0.7), 0 15px 30px rgba(0,0,0,0.4)",
    }),
    [isCream]
  );

  return (
    <div
      className={cn(
        "relative flex items-center justify-center select-none",
        className
      )}
      style={{
        perspective: "1400px",
        transform: `scale(${scale})`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* 3D Orbitable Stage Rig */}
      <motion.div
        animate={{
          rotateX: tiltX,
          rotateY: tiltY,
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        style={{
          transformStyle: "preserve-3d",
          width: `${BODY_W}px`,
          height: `${BODY_H}px`,
        }}
        className="relative"
      >
        {/* Soft Ambient Ground Shadow under the Envelope */}
        <motion.div
          style={{
            transform: `translateZ(-60px) translateY(35px) scale(${0.9 + p * 0.1})`,
            boxShadow: palette.deskShadow,
            borderRadius: "2rem",
          }}
          className="absolute inset-0 bg-black/20 blur-xl pointer-events-none transition-shadow"
        />

        {/* ============================================================== */}
        {/* 1. BASE PAPER TRAY (Backing of the envelope, translateZ: 0px)  */}
        {/* Note: NO overflow-hidden, so 3D context is NEVER flattened!   */}
        {/* ============================================================== */}
        <div
          style={{
            width: `${BODY_W}px`,
            height: `${BODY_H}px`,
            transform: "translateZ(0px)",
            transformStyle: "preserve-3d",
          }}
          className={cn(
            "absolute inset-0 rounded-sm border shadow-sm",
            palette.frontBg,
            palette.frontBorder
          )}
        >
          {/* Authentic Washi Texture Fibers */}
          <div
            className="absolute inset-0 opacity-25 mix-blend-multiply pointer-events-none rounded-sm"
            style={{
              backgroundImage: `radial-gradient(#8c8270 0.8px, transparent 0.8px), radial-gradient(#5a5347 0.6px, transparent 0.6px)`,
              backgroundSize: "24px 24px, 36px 36px",
              backgroundPosition: "0 0, 12px 18px",
            }}
          />

          {/* Micro-grain noise */}
          <img
            src="/noise.svg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none mix-blend-multiply rounded-sm"
          />

          {/* Geometric Gold Foil Crease Guides on Interior */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30 rounded-sm"
            style={{
              backgroundImage: `linear-gradient(45deg, transparent 48%, ${palette.creaseColor} 49%, ${palette.creaseColor} 51%, transparent 52%), linear-gradient(-45deg, transparent 48%, ${palette.creaseColor} 49%, ${palette.creaseColor} 51%, transparent 52%)`,
            }}
          />
        </div>

        {/* ============================================================== */}
        {/* 2. INTERACTIVE INSIDE CARD / LETTER (translateZ: 1px)          */}
        {/* Pulls out by -130px on click/drag when unfolded; tucks back   */}
        {/* under the flaps when folded, strictly occluded by 3D flaps.    */}
        {/* ============================================================== */}
        <motion.div
          drag={p < 0.1 ? "y" : false}
          dragConstraints={{ top: -140, bottom: 0 }}
          dragElastic={0.08}
          onDragEnd={(_, info) => {
            if (info.offset.y < -40) {
              setIsLetterPulled(true);
            } else if (info.offset.y > 40) {
              setIsLetterPulled(false);
            }
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (p < 0.1) {
              setIsLetterPulled((prev) => !prev);
            }
          }}
          animate={{
            y: isLetterPulled ? -130 : 0,
            rotateZ: isLetterPulled ? -1.8 : 0,
          }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 22,
          }}
          style={{
            position: "absolute",
            top: "10px",
            left: "14px",
            width: `${BODY_W - 28}px`,
            height: `${BODY_H - 20}px`,
            transform: "translateZ(1px)",
            transformStyle: "preserve-3d",
            cursor: p < 0.1 ? (isLetterPulled ? "pointer" : "grab") : "default",
          }}
          className={cn(
            "rounded-md border p-5 flex flex-col justify-between items-center text-center transition-shadow",
            palette.letterBg,
            palette.letterBorder,
            palette.frontText,
            isLetterPulled && "shadow-2xl ring-1 ring-amber-400/40"
          )}
        >
          {children ? (
            children
          ) : (
            <>
              {/* Header Monogram / Japanese Seal */}
              <div className="flex items-center justify-between w-full opacity-80 pt-0.5">
                <div
                  className="w-6 h-6 rounded-full border border-amber-500/40 flex items-center justify-center text-[9px] font-bold"
                  style={{ color: palette.goldAccent }}
                >
                  折
                </div>
                <span className=" text-[8px] uppercase tracking-[0.25em] text-neutral-500 font-semibold">
                  ORIGAMI ENVELOPE • 01
                </span>
                <span className="text-[8px] text-amber-500/80">AIRMAIL</span>
              </div>

              {/* Center Calligraphic Note */}
              <div className="space-y-1 my-auto">
                <h3 className="font-editorial text-base sm:text-lg tracking-tight font-semibold">
                  Michał Jeliński Studio
                </h3>
                <p className="font-editorial italic text-xs text-neutral-500 max-w-[210px] leading-relaxed">
                  "Light bends, shadows fold, paper preserves."
                </p>
                {p < 0.1 && (
                  <div className="pt-1 text-[9px] text-amber-500/80 flex items-center justify-center gap-1">
                    <span>{isLetterPulled ? "▲ Click to tuck back in" : "▲ Drag or click to pull letter out"}</span>
                  </div>
                )}
              </div>

              {/* Bottom Authenticity Stamp */}
              <div className="flex items-center justify-between w-full text-[8px] text-neutral-400 border-t border-amber-900/10 pt-1.5">
                <span>GDAŃSK • POSTAL</span>
                <span style={{ color: palette.goldAccent }}>4,50 ZŁ</span>
              </div>
            </>
          )}
        </motion.div>

        {/* Seam score lines along the 4 borders (origamitest.tsx technique) */}
        <hr
          style={{ transform: "translateZ(1.2px)" }}
          className="absolute inset-0 border border-amber-500/20 pointer-events-none"
        />

        {/* ============================================================== */}
        {/* 3. FLAP 1: LEFT WING TRIANGLE                                  */}
        {/* Unfolded: At x: -FLAP_W, pointing left.                        */}
        {/* Folded: Rotates 180deg around 'right center' into center body. */}
        {/* ============================================================== */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: `-${FLAP_W}px`,
            width: `${FLAP_W}px`,
            height: `${BODY_H}px`,
            transformOrigin: "right center",
            transformStyle: "preserve-3d",
            transform: `rotateY(${leftFoldAngle}deg) translateZ(${leftZ}px)`,
            zIndex: leftZ,
          }}
          className="pointer-events-none"
        >
          {/* Front Face (Interior washi, visible when UNFOLDED) */}
          <div
            style={{
              clipPath: clipPaths.left,
              backfaceVisibility: "hidden",
              transform: "translateZ(0.5px)",
            }}
            className={cn(
              "absolute inset-0 border-r",
              palette.frontBg,
              palette.frontBorder,
              showWireframe && "border-2 border-dashed border-amber-400/80"
            )}
          >
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ background: palette.frontFoil }}
            />
          </div>

          {/* Back Face (Exterior washi with airmail stripe, visible when FOLDED IN) */}
          <div
            style={{
              clipPath: clipPaths.left,
              transform: "rotateY(180deg) translateZ(0.5px)",
              backfaceVisibility: "hidden",
            }}
            className={cn(
              "absolute inset-0 border shadow-md",
              palette.backBg,
              palette.backBorder,
              showWireframe && "border-2 border-dashed border-sky-400/80"
            )}
          >
            {/* Airmail Piping Stripe along outer edge */}
            <div className="absolute top-0 bottom-0 left-0 w-1.5 bg-gradient-to-b from-amber-600/40 via-amber-500/20 to-amber-600/40" />

            {/* Dynamic crease shadow as flap turns */}
            <div
              style={{ opacity: leftShadowOpacity }}
              className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent pointer-events-none transition-opacity"
            />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 4. FLAP 2: RIGHT WING TRIANGLE                                 */}
        {/* Unfolded: At x: BODY_W, pointing right.                        */}
        {/* Folded: Rotates -180deg around 'left center' into center body. */}
        {/* ============================================================== */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: `${BODY_W}px`,
            width: `${FLAP_W}px`,
            height: `${BODY_H}px`,
            transformOrigin: "left center",
            transformStyle: "preserve-3d",
            transform: `rotateY(${rightFoldAngle}deg) translateZ(${rightZ}px)`,
            zIndex: rightZ,
          }}
          className="pointer-events-none"
        >
          {/* Front Face (Interior washi, visible when UNFOLDED) */}
          <div
            style={{
              clipPath: clipPaths.right,
              backfaceVisibility: "hidden",
              transform: "translateZ(0.5px)",
            }}
            className={cn(
              "absolute inset-0 border-l",
              palette.frontBg,
              palette.frontBorder,
              showWireframe && "border-2 border-dashed border-amber-400/80"
            )}
          >
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ background: palette.frontFoil }}
            />
          </div>

          {/* Back Face (Exterior washi, visible when FOLDED IN) */}
          <div
            style={{
              clipPath: clipPaths.right,
              transform: "rotateY(180deg) translateZ(0.5px)",
              backfaceVisibility: "hidden",
            }}
            className={cn(
              "absolute inset-0 border shadow-md",
              palette.backBg,
              palette.backBorder,
              showWireframe && "border-2 border-dashed border-sky-400/80"
            )}
          >
            {/* Gold foil hairline seam */}
            <div className="absolute top-0 bottom-0 right-0 w-1.5 bg-gradient-to-b from-amber-600/40 via-amber-500/20 to-amber-600/40" />

            {/* Dynamic crease shadow */}
            <div
              style={{ opacity: rightShadowOpacity }}
              className="absolute inset-0 bg-gradient-to-l from-black/40 via-black/10 to-transparent pointer-events-none transition-opacity"
            />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 5. FLAP 3: BOTTOM POCKET TRIANGLE                              */}
        {/* Unfolded: At y: BODY_H, pointing down.                         */}
        {/* Folded: Rotates 180deg around 'top center' upwards over wings. */}
        {/* ============================================================== */}
        <div
          style={{
            position: "absolute",
            top: `${BODY_H}px`,
            left: 0,
            width: `${BODY_W}px`,
            height: `${FLAP_H_BOTTOM}px`,
            transformOrigin: "top center",
            transformStyle: "preserve-3d",
            transform: `rotateX(${bottomFoldAngle}deg) translateZ(${bottomZ}px)`,
            zIndex: bottomZ,
          }}
          className="pointer-events-none"
        >
          {/* Front Face (Interior washi, visible when UNFOLDED) */}
          <div
            style={{
              clipPath: clipPaths.bottom,
              backfaceVisibility: "hidden",
              transform: "translateZ(0.5px)",
            }}
            className={cn(
              "absolute inset-0 border-t",
              palette.frontBg,
              palette.frontBorder,
              showWireframe && "border-2 border-dashed border-amber-400/80"
            )}
          >
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ background: palette.frontFoil }}
            />
          </div>

          {/* Back Face (Exterior pocket, visible when FOLDED UP) */}
          <div
            style={{
              clipPath: clipPaths.bottom,
              transform: "rotateX(180deg) translateZ(0.5px)",
              backfaceVisibility: "hidden",
            }}
            className={cn(
              "absolute inset-0 border shadow-lg",
              palette.backBg,
              palette.backBorder,
              showWireframe && "border-2 border-dashed border-sky-400/80"
            )}
          >
            {/* Authentic origami studio print */}
            <div className="absolute bottom-2.5 inset-x-6 flex items-center justify-between text-[8px] font-sato opacity-50">
              <span>JAPANESE WASHI • HAND-FOLDED</span>
              <span>№ 08/24</span>
            </div>

            {/* Dynamic crease shadow */}
            <div
              style={{ opacity: bottomShadowOpacity }}
              className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent pointer-events-none transition-opacity"
            />
          </div>
        </div>

        {/* ============================================================== */}
        {/* 6. FLAP 4: TOP SEAL FLAP TRIANGLE                              */}
        {/* Unfolded: At y: -FLAP_H_TOP, pointing up.                      */}
        {/* Folded: Rotates -180deg around 'bottom center' downwards.      */}
        {/* ============================================================== */}
        <div
          style={{
            position: "absolute",
            top: `-${FLAP_H_TOP}px`,
            left: 0,
            width: `${BODY_W}px`,
            height: `${FLAP_H_TOP}px`,
            transformOrigin: "bottom center",
            transformStyle: "preserve-3d",
            transform: `rotateX(${topFoldAngle}deg) translateZ(${topZ}px)`,
            zIndex: topZ,
          }}
          className="pointer-events-none"
        >
          {/* Front Face (Interior washi, visible when UNFOLDED) */}
          <div
            style={{
              clipPath: clipPaths.top,
              backfaceVisibility: "hidden",
              transform: "translateZ(0.5px)",
            }}
            className={cn(
              "absolute inset-0 border-b",
              palette.frontBg,
              palette.frontBorder,
              showWireframe && "border-2 border-dashed border-amber-400/80"
            )}
          >
            <div
              className="absolute inset-0 opacity-30 pointer-events-none"
              style={{ background: palette.frontFoil }}
            />
          </div>

          {/* Back Face (Exterior flap, visible when FOLDED DOWN OVER POCKET) */}
          <div
            style={{
              clipPath: clipPaths.top,
              transform: "rotateX(180deg) translateZ(0.5px)",
              backfaceVisibility: "hidden",
            }}
            className={cn(
              "absolute inset-0 border shadow-xl relative",
              palette.backBg,
              palette.backBorder,
              showWireframe && "border-2 border-dashed border-sky-400/80"
            )}
          >
            {/* Top Chevron Piping */}
            <div className="absolute top-2 inset-x-8 text-center font-sato text-[8px] tracking-[0.3em] uppercase text-neutral-500 font-bold opacity-70">
              PAR AVION • AIR MAIL
            </div>

            {/* Dynamic crease shadow under top flap */}
            <div
              style={{ opacity: topShadowOpacity }}
              className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20 pointer-events-none transition-opacity"
            />

            {/* ========================================================== */}
            {/* GOLD FOIL DIAMOND CREST / ORIGAMI SEAL                     */}
            {/* ========================================================== */}
            <div
              style={{
                transform: `scale(${sealScale})`,
                opacity: sealOpacity,
              }}
              className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-40 transition-transform duration-200"
            >
              <div
                className="w-8 h-8 rotate-45 rounded-sm border-2 border-amber-400/90 shadow-[0_0_15px_rgba(245,158,11,0.6)] flex items-center justify-center relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, #d97706 0%, #fbbf24 50%, #b45309 100%)",
                }}
              >
                {/* Shiny glint shimmer */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                <span className="-rotate-45 font-sato text-[10px] font-bold text-neutral-950 select-none">
                  MJ
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Global Click Catcher when folded to unfold by clicking anywhere */}
        {interactive && p >= 0.1 && (
          <div
            onClick={() => onToggleFold?.()}
            className="absolute inset-0 z-50 cursor-pointer"
            title="Click to unfold sheet"
          />
        )}
      </motion.div>
    </div>
  );
}
