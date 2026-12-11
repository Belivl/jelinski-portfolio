import { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui/SmartImage";
import GlassSurface from "@/components/GlassSurface";
import { playMechanicalSound } from "@/lib/mechanicalAudio";
import {
  Check,
  LayoutGrid,
  Plane,
  Camera,
  User,
  Tickets,
  BriefcaseBusiness,
  Mountain,
  Contrast,
  PawPrint,
  Building,
  Car,
  Image,
  Smartphone,
  Box,
  BookType,
  Palette,
  Folder,
  Brush,
  Pencil,
  MonitorSmartphone,
  Cake,
  Blend,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { GlowContent } from "./GlowContent";

interface CategoryCardProps {
  category: string;
  isActive: boolean;
  onClick: () => void;
  coverImage?: string;
  className?: string;
}

const categoryIcons: Record<string, LucideIcon> = {
  all: LayoutGrid,
  travel: Plane,
  street: Camera,
  session: User,
  event: Tickets,
  client: BriefcaseBusiness,
  landscape: Mountain,
  portrait: User,
  mobile: Smartphone,
  "black-and-white": Contrast,
  animal: PawPrint,
  architecture: Building,
  cars: Car,
  various: Image,
  "3d": Box,
  "ui/ux": MonitorSmartphone,
  branding: BookType,
  design: Palette,
  projects: Folder,
  art: Brush,
  painting: Brush,
  drawing: Pencil,
  birthday: Cake,
  wedding: Blend,
};

export function CategoryCard({
  category,
  isActive,
  onClick,
  coverImage,
  className,
}: CategoryCardProps) {
  const { t } = useLanguage();
  const Icon = categoryIcons[category.toLowerCase()] || LayoutGrid;

  // Compute deterministic, unsynced animation offsets and durations per category
  const { scanlineDelay, scanlineDuration, beamDelay, beamDuration } =
    useMemo(() => {
      const seed = category
        .split("")
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const sDelay = -((seed % 35) / 10);
      const sDur = 3.2 + (seed % 16) / 10;
      const bDelay = -(((seed * 7) % 45) / 10);
      const bDur = 4.2 + (seed % 20) / 10;
      return {
        scanlineDelay: `${sDelay}s`,
        scanlineDuration: `${sDur}s`,
        beamDelay: `${bDelay}s`,
        beamDuration: `${bDur}s`,
      };
    }, [category]);

  const handleClick = () => {
    playMechanicalSound("press");
    onClick();
  };

  const displayName =
    t.gallery.tagCategories[
      category.toLowerCase() as keyof typeof t.gallery.tagCategories
    ] || category;

  return (
    <div
      className={cn(
        "group relative select-none w-full transition-all duration-300 z-1 hover:z-20 focus-within:z-20",
        isActive && "z-15",
        className,
      )}
    >
      {/* ================= 0. EMITTED DISPLAY PHOSPHOR GLOW (SPILLS OVER ADJACENT TILES) ================= */}
      <div
        className={cn(
          "absolute -inset-2.5 sm:-inset-3.5 rounded-2xl pointer-events-none transition-opacity duration-300 blur-xl z-20 mix-blend-screen",
          isActive
            ? "bg-radial from-amber-500/35 via-amber-600/15 to-transparent opacity-90"
            : "bg-radial from-amber-500/25 via-amber-600/10 to-transparent opacity-0 group-hover:opacity-80",
        )}
      />

      {/* ================= 1. INDUSTRIAL OUTER BEZEL ================= */}
      <div
        className={cn(
          "relative rounded-xl sm:rounded-2xl p-1 bg-linear-to-b from-[#222428] via-[#16181b] to-[#0d0e10] border shadow-[0_6px_20px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.12)] transition-all duration-200",
          isActive
            ? "border-amber-500/60 shadow-[0_8px_24px_rgba(245,158,11,0.25),inset_0_1px_1px_rgba(255,255,255,0.2)]"
            : "border-neutral-700/60 group-hover:border-neutral-500/60",
        )}
      >
        {/* Corner hardware rivets */}
        <div className="absolute top-1 left-1.5 w-1 h-1 rounded-full bg-neutral-600/50 border border-black/80 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.3)]" />
        <div className="absolute top-1 right-1.5 w-1 h-1 rounded-full bg-neutral-600/50 border border-black/80 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.3)]" />
        <div className="absolute bottom-1 left-1.5 w-1 h-1 rounded-full bg-neutral-600/50 border border-black/80 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.3)]" />
        <div className="absolute bottom-1 right-1.5 w-1 h-1 rounded-full bg-neutral-600/50 border border-black/80 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.3)]" />

        {/* Outer Bezel Well (inset drop shadow) */}
        <div className="relative rounded-[9px] sm:rounded-[11px] p-0.5 bg-[#090a0c] border border-black/90 shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]">
          {/* ================= 2. PHYSICAL MECHANICAL KEYCAP CHASSIS ================= */}
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ y: 1.5, scale: 0.99 }}
            onClick={handleClick}
            className={cn(
              "relative w-full rounded-[7px] sm:rounded-[9px] overflow-hidden text-left transition-all duration-150 ease-out min-h-[64px] sm:min-h-[70px] flex items-center justify-between p-2.5 sm:p-3",
              "border shadow-[0_3px_6px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.15)]",
              isActive
                ? "bg-linear-to-b from-[#241a0e] via-[#161108] to-[#0d0903] border-amber-500/60 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)] translate-y-0.5"
                : "bg-linear-to-b from-[#202226] via-[#141518] to-[#0c0d0f] border-white/10 group-hover:border-amber-500/40 group-active:translate-y-0.5",
            )}
          >
            {/* Background Cover Image with CRT Grading (if available) */}
            {coverImage ? (
              <>
                <SmartImage
                  src={coverImage}
                  alt={category}
                  showAltOnHover={false}
                  className={cn(
                    "absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none",
                    isActive
                      ? "scale-105 opacity-40 saturate-125"
                      : "opacity-90 grayscale-[10%]",
                  )}
                />
                <div className="absolute inset-0 bg-linear-to-r from-black/95 via-black/85 to-black/60 pointer-events-none z-1" />
              </>
            ) : (
              <div className="absolute inset-0 camera-leather opacity-40 pointer-events-none" />
            )}

            {/* ================= 3. CRT PHOSPHOR DISPLAY BED ================= */}
            {/* Ambient Phosphor Tube Backlight */}
            <div
              className={cn(
                "absolute inset-0 pointer-events-none transition-opacity duration-300 z-2",
                isActive
                  ? "bg-radial from-amber-500/25 via-amber-950/20 to-transparent opacity-100"
                  : "bg-radial from-white/[0.04] via-transparent to-transparent opacity-60 group-hover:opacity-100 group-hover:from-amber-500/15",
              )}
            />

            {/* CRT Scanlines Layer (Unsynced vertical scrolling) */}
            <div
              className="absolute inset-0 z-3 pointer-events-none opacity-30 animate-crt-scanlines"
              style={{
                animationDelay: scanlineDelay,
                animationDuration: scanlineDuration,
              }}
            >
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0)_50%,rgba(0,0,0,0.75)_50%)] bg-size-[100%_3px]" />
            </div>

            {/* CRT RGB Aperture Grille Overlay */}
            <div className="absolute inset-0 z-3 pointer-events-none opacity-20">
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01),rgba(255,255,255,0.03))] bg-size-[3px_100%]" />
            </div>

            {/* CRT Electron Beam Sweep (Unsynced sweep timing) */}
            <div
              className="absolute -top-12 inset-x-0 h-8 bg-linear-to-b from-transparent via-white/8 to-transparent pointer-events-none z-4 animate-crt-beam"
              style={{
                animationDelay: beamDelay,
                animationDuration: beamDuration,
              }}
            />

            {/* CRT Tube Vignette */}
            <div className="absolute inset-0 z-5 pointer-events-none shadow-[inset_0_0_12px_rgba(0,0,0,0.95)]" />

            {/* ================= ESSENTIAL CONTENT: KEYCAP ICON + LABEL ================= */}
            <div className="relative z-10 flex items-center gap-2.5 sm:gap-3 min-w-0 pr-1">
              {/* Mechanical Keycap Icon Component */}
              <div className="shrink-0 p-0.5 rounded-[9px] bg-[#07080a] border border-black/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]">
                {/* Keycap Beveled Outer Rim */}
                <div
                  className={cn(
                    "p-px rounded-[7px] bg-linear-to-b transition-all duration-150",
                    isActive
                      ? "from-amber-400/40 via-amber-700/40 to-neutral-900"
                      : "from-neutral-400/25 via-neutral-700/50 to-neutral-900 group-hover:from-amber-400/30",
                  )}
                >
                  {/* Keycap Tactile Face */}
                  <div
                    className={cn(
                      "relative w-8 h-8 sm:w-9 sm:h-9 rounded-[6px] flex items-center justify-center overflow-hidden shadow-[0_2px_5px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.2)] transition-all duration-200",
                      isActive
                        ? "bg-linear-to-b from-[#2e1d0c] via-[#1a1006] to-[#0c0702] border border-amber-500/40"
                        : "bg-linear-to-b from-[#222428] via-[#141517] to-[#0b0c0e] border border-white/10 group-hover:border-amber-500/30",
                    )}
                  >
                    {/* Top Specular Curved Highlight */}
                    <div className="absolute top-0 inset-x-0 h-1/2 bg-linear-to-b from-white/20 via-white/5 to-transparent pointer-events-none rounded-t-[5px]" />

                    {/* Internal Center Glow Artifact */}
                    <div
                      className={cn(
                        "absolute rounded-full w-4 h-4 transition-all duration-200 blur-sm pointer-events-none",
                        isActive
                          ? "bg-amber-400/60 opacity-100"
                          : "bg-amber-500/25 opacity-0 group-hover:opacity-80",
                      )}
                    />

                    {/* Category Icon with Phosphor Glow */}
                    <div
                      className={cn(
                        "relative z-10 transition-transform duration-200 group-hover:scale-110",
                        isActive
                          ? "text-amber-300 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]"
                          : "text-neutral-300 group-hover:text-amber-200 drop-shadow-[0_0_4px_rgba(0,0,0,0.6)]",
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Typography / Telemetry */}
              <div className="min-w-0 flex-1">
                <h3
                  className={cn(
                    "text-sm sm:text-base font-bold capitalize tracking-tight transition-all duration-200 truncate leading-snug",
                    isActive
                      ? "text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]"
                      : "text-white group-hover:text-amber-200",
                  )}
                >
                  <GlowContent active={isActive} variant="amber">
                    {displayName}
                  </GlowContent>
                </h3>
              </div>
            </div>

            {/* ================= RIGHT: ACTIVE CHECK / PUSH BUTTON STATUS ================= */}
            <div className="relative z-10 shrink-0 pl-1.5">
              <div className="p-0.5 rounded-[8px] bg-[#07080a] border border-black/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.95)]">
                <AnimatePresence mode="wait">
                  {isActive ? (
                    <motion.div
                      key="active"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-[6px] bg-amber-500 border border-amber-300/60 shadow-[0_0_12px_rgba(245,158,11,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] flex items-center justify-center text-black"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="idle"
                      initial={{ opacity: 0.6 }}
                      animate={{ opacity: 1 }}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-[6px] bg-linear-to-b from-[#16181b] to-[#0e0f11] border border-white/5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.7)] flex items-center justify-center group-hover:border-amber-500/30 transition-colors"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-neutral-600 group-hover:bg-amber-400/80 transition-colors shadow-[0_0_4px_rgba(0,0,0,0.8)]" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* ================= 4. REFRACTIVE GLASS PANEL (OVERLAY) ================= */}
            {/* Convex Lens Specular Reflections */}
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-[inherit]">
              {/* Upper curved reflection arc */}
              <div className="absolute top-0 left-0 right-0 h-[45%] bg-linear-to-b from-white/15 via-white/4 to-transparent" />
              {/* Diagonal light sheen */}
              <div className="absolute -inset-2 bg-linear-to-tr from-transparent via-white/5 to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
              {/* Top specular micro-bevel rim */}
              <div className="absolute top-0 inset-x-0 h-px bg-linear-to-r from-transparent via-white/30 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 h-px bg-linear-to-r from-transparent via-white/10 to-transparent" />
            </div>

            {/* Optical GlassSurface with Real Physical Refraction */}
            <GlassSurface
              width="100%"
              height="100%"
              borderRadius={6}
              borderWidth={0.02}
              brightness={52}
              opacity={1}
              blur={2.5}
              displace={0.3}
              distortionScale={-16}
              redOffset={1}
              greenOffset={3}
              blueOffset={5}
              backgroundOpacity={0.02}
              saturation={1.1}
              className="absolute inset-0 z-25 pointer-events-none"
              style={{ position: "absolute" }}
            />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
