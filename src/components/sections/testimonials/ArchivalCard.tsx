import { motion } from "motion/react";
import { Camera } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { type ArchivalCardData, localizeTestimonial } from "./data";

/**
 * Archival Card with Taped Polaroid Print, Monospace Reference Code,
 * Typewriter Quote, and Handwritten Signature.
 */
export function ArchivalCard({
  card,
  onSelect,
  stackOrder = 0,
}: {
  card: ArchivalCardData;
  onSelect: () => void;
  /** z-index at rest; earlier cards get higher values so their hanging polaroid overlaps the next row */
  stackOrder?: number;
}) {
  const { language } = useLanguage();

  const { name, role, text } = localizeTestimonial(card, language);
  const photoUrl = card.imageUrl || card.photoUrl;

  // Individual accent color per card (from pinColor or fallback palette)
  const accentColor = card.pinColor || "#F49342";
  const noteColor = card.noteColor || "#f4f7f4";

  return (
    <motion.div
      data-testimonial-card={card.id}
      whileHover={{ y: -5 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 28,
      }}
      onClick={onSelect}
      style={{ "--stack": stackOrder } as React.CSSProperties}
      className="group relative z-(--stack) hover:z-1000 flex flex-col justify-between bg-[#f4f7f4] shadow-[0_12px_28px_rgba(0,0,0,0.35)] hover:shadow-[0_20px_45px_rgba(0,0,0,0.5)] p-6 sm:p-7 pt-7 pb-8 border border-[#d2dfd4] rounded-[3px] transition-shadow cursor-pointer select-none overflow-visible"
    >
      {/* Adapted Archival Dossier Paper Texture */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[inherit]">
        <AdaptedPaperTexture
          variant="testimonial"
          colorPaper={noteColor}
          className="w-full h-full opacity-65 mix-blend-multiply"
        />
      </div>

      {/* Middle: Typewriter Monospace Quote Text */}
      <p className="relative z-10 my-4 sm:my-5 h-full font-sato text-pretty font-normal text-[13px] text-neutral-800 sm:text-sm leading-relaxed">
        "{text}"
      </p>

      {/* Bottom Footer: Signature Name + Role on left, Enlarged Overflowing Polaroid Sticker on right */}
      <div className="relative z-10 flex justify-between items-end gap-3 pt-4 border-[#dfe8e0] border-t">
        <div className="flex-1 min-w-0 pr-22 sm:pr-26">
          <motion.span
            className="block font-['Caveat',cursive] font-bold text-neutral-900 text-2xl sm:text-3xl truncate pr-2 leading-tight"
          >
            {name}
          </motion.span>
          <span className="block mt-0.5 text-[10px] text-neutral-500 truncate pr-2 uppercase tracking-wider">
            {role}
          </span>
        </div>

        {/* Enlarged Polaroid Sticker Overflowing the bottom right of the note */}
        <motion.div
          onPointerMove={(ev) => {
            const rect = ev.currentTarget.getBoundingClientRect();
            const nx = Math.max(
              0,
              Math.min(1, (ev.clientX - rect.left) / rect.width),
            );
            const ny = Math.max(
              0,
              Math.min(1, (ev.clientY - rect.top) / rect.height),
            );
            ev.currentTarget.style.setProperty("--x", `${nx * 100}%`);
            ev.currentTarget.style.setProperty("--y", `${ny * 100}%`);
            ev.currentTarget.style.setProperty(
              "--shine-x",
              `${(1 - nx) * 100}%`,
            );
            ev.currentTarget.style.setProperty(
              "--shine-y",
              `${(1 - ny) * 100}%`,
            );
          }}
          className="group/polaroid -right-2 sm:-right-3 -bottom-12 sm:-bottom-18 z-20 absolute transition-all duration-300"
        >
          {/* Semi-translucent colored washi tape sticker */}
          <div
            className="-top-2.5 left-1/2 z-30 absolute opacity-85 shadow-xs backdrop-blur-[1px] border w-10 h-3.5 -rotate-3 -translate-x-1/2 pointer-events-none"
            style={{
              backgroundColor: `${accentColor}cc`,
              borderColor: `${accentColor}`,
            }}
          />

          {/* Polaroid Frame */}
          <div className="bg-white shadow-[0_12px_26px_rgba(0,0,0,0.38)] p-1.5 pb-3 sm:pb-4 border border-neutral-300/90 rounded-[2px] w-20 sm:w-24 rotate-2 transition-transform relative overflow-hidden">
            {/* Adapted Polaroid paper texture on sticker */}
            <div className="absolute inset-0 pointer-events-none z-0">
              <AdaptedPaperTexture
                variant="polaroid"
                className="w-full h-full opacity-60 mix-blend-multiply"
              />
            </div>
            <div className="relative z-10 flex justify-center items-center bg-neutral-900 rounded-[1px] aspect-4/5 overflow-hidden">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={name}
                  className="saturate-110 w-full h-full object-cover transition-all duration-500 contrast-105"
                  loading="lazy"
                />
              ) : (
                <div className="flex justify-center items-center bg-[#0d0f11] w-full h-full">
                  <Camera className="w-4 h-4 text-neutral-500" />
                </div>
              )}

              {/* Base photographic gloss sheen */}
              <div className="absolute inset-0 bg-linear-to-tr from-black/5 via-transparent to-white/20 pointer-events-none z-10" />

              {/* Real-Photo Glossy Shine Reflection Band */}
              <div
                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-50 transition-opacity duration-300 z-20"
                style={{
                  background:
                    "linear-gradient(115deg, transparent 20%, rgba(255, 255, 255, 0.08) 36%, rgba(255, 255, 255, 0.5) 49%, rgba(255, 255, 255, 0.6) 51%, rgba(255, 255, 255, 0.1) 64%, transparent 80%)",
                  backgroundSize: "240% 240%",
                  backgroundPosition: "var(--shine-x, 35%) var(--shine-y, 35%)",
                  mixBlendMode: "screen",
                }}
              />

              {/* Cursor-tracked hover light */}
              <div
                className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-50 transition-opacity duration-300 z-20"
                style={{
                  background:
                    "radial-gradient(circle 90px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.12) 45%, transparent 75%)",
                  mixBlendMode: "soft-light",
                }}
              />
            </div>
            {/* {caption && (
              <div className="mt-1 px-0.5 font-medium text-[7.5px] text-neutral-600 sm:text-[8px] text-center text-pretty truncate text-ellipsis uppercase tracking-wider relative z-10">
                {name}
              </div>
            )} */}

            {/* Whole-Sticker Hover Light Overlay */}
            <div
              className="absolute inset-0 rounded-[2px] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
              style={{
                background:
                  "radial-gradient(circle 110px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.35), rgba(255, 248, 230, 0.1) 45%, transparent 75%)",
              }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
