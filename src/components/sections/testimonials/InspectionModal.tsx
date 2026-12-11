import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { X, ArrowDownRight, Camera } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { type ArchivalCardData, localizeTestimonial } from "./data";
import type { ZoomOrigin } from "./zoomOrigin";

/**
 * Inspection Modal with view transitions, authentic paper note styling,
 * curled corner fold, physical push pin, and the polaroid photo on the right
 * secured with its washi tape sticker.
 */
export function InspectionModal({
  item,
  origin,
  onClose,
}: {
  item: ArchivalCardData;
  origin: ZoomOrigin | null;
  onClose: () => void;
}) {
  const { t, language } = useLanguage();
  const reduceMotion = useReducedMotion();

  // The note zooms out of its card with a uniform scale (so text never stretches), then the
  // polaroid swings down from its tape once the note has landed. Closing runs in reverse:
  // the polaroid lifts off first, then the note shrinks back into the card.
  const noteVariants: Variants = {
    closed: (o: ZoomOrigin | null) =>
      reduceMotion || !o
        ? { opacity: 0, scale: 0.98, transition: { duration: 0.18 } }
        : {
            opacity: 0,
            x: o.x,
            y: o.y,
            scale: o.scale,
            transition: {
              when: "afterChildren",
              type: "spring",
              stiffness: 340,
              damping: 36,
              opacity: { duration: 0.16, delay: 0.14 },
            },
          },
    open: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: reduceMotion
        ? { duration: 0.2 }
        : { type: "spring", stiffness: 260, damping: 30, opacity: { duration: 0.15 } },
    },
  };

  const polaroidVariants: Variants = {
    closed: reduceMotion
      ? { opacity: 0, transition: { duration: 0.12 } }
      : { opacity: 0, rotate: -1.5, rotateX: 75, y: -8, transformPerspective: 900, transition: { duration: 0.16, ease: "easeIn" } },
    open: reduceMotion
      ? { opacity: 1, transition: { duration: 0.2, delay: 0.1 } }
      : {
          opacity: 1,
          rotate: -1.5,
          rotateX: 0,
          y: 0,
          transformPerspective: 900,
          transition: {
            delay: 0.22,
            type: "spring",
            stiffness: 210,
            damping: 15,
            opacity: { duration: 0.12, delay: 0.22 },
          },
        },
  };
  const [isPhotoHovered, setIsPhotoHovered] = useState(false);
  const [photoTilt, setPhotoTilt] = useState({ rotateX: 0, rotateY: 0 });
  const polaroidRef = useRef<HTMLDivElement | null>(null);

  const { name, role, text, caption } = localizeTestimonial(item, language);
  const photoUrl = item.imageUrl || item.photoUrl;

  const accentColor = item.pinColor || "#F49342";
  const noteColor = item.noteColor || "#f4f7f4";
  // Keyboard navigation: Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const hasCustomLink = Boolean(item.link && item.link !== "0");
  const isExternalLink =
    hasCustomLink &&
    (item.link?.startsWith("http://") || item.link?.startsWith("https://"));
  const internalTarget = hasCustomLink ? `/blog/${item.link}` : "/gallery";

  const handlePolaroidPointerMove = (
    ev: React.PointerEvent<HTMLDivElement>,
  ) => {
    const el = polaroidRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const nx = Math.max(0, Math.min(1, x / rect.width));
    const ny = Math.max(0, Math.min(1, y / rect.height));

    el.style.setProperty("--x", `${nx * 100}%`);
    el.style.setProperty("--y", `${ny * 100}%`);
    el.style.setProperty("--shine-x", `${(1 - nx) * 100}%`);
    el.style.setProperty("--shine-y", `${(1 - ny) * 100}%`);

    // Top-hinged swing-up ("lifting the bottom of the taped photo off the wall just a bit")
    const swingUpX = 13 + (1 - ny) * 5; // 13deg to 18deg upward swing from top tape
    const subtleYawY = (nx - 0.5) * 7; // subtle side-to-side hand tilt
    setPhotoTilt({ rotateX: swingUpX, rotateY: subtleYawY });
  };

  return (
    <div className="z-50 fixed inset-0 flex justify-center items-center p-3 sm:p-6 select-none overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.25 } }}
        // Stay dark until the polaroid has lifted off, then fade with the note shrinking home
        exit={{ opacity: 0, transition: { delay: 0.16, duration: 0.3 } }}
        className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
        onClick={onClose}
      />

      {/* Main Archival Note Modal Body - Unified with ArchivalCard design */}
      <motion.div
        custom={origin}
        variants={noteVariants}
        initial="closed"
        animate="open"
        exit="closed"
        style={{
          backgroundColor: noteColor,
        }}
        className="relative z-10 w-full max-w-3xl my-auto p-6 sm:p-9 pt-7 sm:pt-9 shadow-[0_25px_60px_rgba(0,0,0,0.65),0_10px_25px_rgba(0,0,0,0.35)] border border-[#d2dfd4] rounded-sm text-neutral-900 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Adapted Live PaperTexture for Archival Inspection Dossier */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[inherit]">
          <AdaptedPaperTexture
            variant="testimonial"
            colorPaper={noteColor}
            className="w-full h-full opacity-70 mix-blend-multiply"
          />
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="top-3.5 right-3.5 z-30 absolute hover:bg-black/10 p-2 rounded-full text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer"
          title={t.testimonials.closeModal}
          aria-label={t.testimonials.closeModal}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Header Metadata Bar */}

        {/* Two-Column Layout: Left Testimonial Details, Right Polaroid with Washi Sticker */}
        <div className="z-10 relative flex sm:flex-row flex-col items-center sm:items-start gap-6 sm:gap-8 md:gap-10 my-2">
          {/* ================= Left SIDE: TESTIMONIAL CONTENT ================= */}
          <div className="flex-1 flex flex-col min-w-0 w-full sm:w-auto h-full">
            {/* Quote Text */}
            <div className="relative mb-6 h-full">
              <p className="font-sato h-full font-normal text-neutral-900 text-base text-balance sm:text-lg md:text-xl leading-relaxed tracking-normal select-text">
                "{text}"
              </p>
            </div>

            {/* Author Footer */}
            <div className="pt-4  flex items-end justify-between gap-4 flex-wrap mt-auto">
              <div>
                <motion.span
                  className="block font-['Caveat',cursive] font-bold text-neutral-950 text-3xl sm:text-4xl leading-tight"
                >
                  {name}
                </motion.span>
                <span className="block mt-0.5 text-[11px] text-neutral-600 uppercase tracking-widest">
                  {role}
                </span>
              </div>
            </div>
          </div>

          {/* ================= Right SIDE: POLAROID WITH TOP-HINGED SWING-UP & SHINE ================= */}
          <motion.div
            variants={polaroidVariants}
            style={{ perspective: "950px", transformOrigin: "50% 0%" }}
            className="relative shrink-0 mt-2 sm:mt-1"
          >
            {/* Colored washi tape sticker anchored across top of Polaroid (acts as physical hinge) */}
            <div
              className="-top-3 left-1/2 z-30 absolute opacity-90 shadow-xs backdrop-blur-[1px] border w-16 sm:w-20 h-4.5 sm:h-5 -rotate-3 -translate-x-1/2 pointer-events-none"
              style={{
                backgroundColor: `${accentColor}d9`,
                borderColor: accentColor,
              }}
            />

            {/* Top-Hinged Swinging Polaroid Frame */}
            <motion.div
              ref={polaroidRef}
              onPointerMove={handlePolaroidPointerMove}
              onPointerEnter={() => {
                setIsPhotoHovered(true);
                setPhotoTilt({ rotateX: 14, rotateY: 0 });
              }}
              onPointerLeave={() => {
                setIsPhotoHovered(false);
                setPhotoTilt({ rotateX: 0, rotateY: 0 });
              }}
              style={{
                transformOrigin: "50% 0%",
                transformStyle: "preserve-3d",
              }}
              animate={{
                rotateX: isPhotoHovered ? photoTilt.rotateX : 0,
                rotateY: isPhotoHovered ? photoTilt.rotateY : 0,
                y: isPhotoHovered ? -2 : 0,
              }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 22,
              }}
              className={`group/modal-polaroid bg-[#faf9f6] p-2 sm:p-2.5 pb-2.5 sm:pb-3 border border-neutral-300/90 rounded-[4px] w-48 sm:w-56 md:w-60 relative overflow-hidden transition-shadow duration-300 ${
                isPhotoHovered
                  ? "shadow-[0_30px_50px_-6px_rgba(0,0,0,0.55),0_14px_24px_-4px_rgba(0,0,0,0.3)]"
                  : "shadow-[0_14px_32px_rgba(0,0,0,0.3),0_2px_8px_rgba(0,0,0,0.12)]"
              }`}
            >
              {/* Adapted Polaroid instant film paper texture */}
              <div className="absolute inset-0 pointer-events-none z-0">
                <AdaptedPaperTexture
                  variant="polaroid"
                  className="w-full h-full opacity-60 mix-blend-multiply"
                />
              </div>

              {/* Photo Aperture Window */}
              <div className="relative z-10 flex justify-center items-center bg-transparent rounded-[4px]  aspect-4/5 overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.2)] border border-black/10">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name}
                    className="saturate-110 w-full h-full object-cover contrast-105"
                    loading="eager"
                  />
                ) : (
                  <div className="flex justify-center items-center bg-[#0d0f11] w-full h-full">
                    <Camera className="w-8 h-8 text-neutral-500" />
                  </div>
                )}

                {/* Ambient subtle paper sheen */}
                <div className="absolute inset-0 bg-linear-to-tr from-black/5 via-transparent to-white/25 pointer-events-none z-10" />

                {/* Real-Photo Glossy Shine Reflection Band (sweeps as photo swings up) */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover/modal-polaroid:opacity-100 transition-opacity duration-300 z-20"
                  style={{
                    background:
                      "linear-gradient(115deg, transparent 18%, rgba(255, 255, 255, 0.08) 35%, rgba(255, 255, 255, 0.52) 49%, rgba(255, 255, 255, 0.64) 51%, rgba(255, 255, 255, 0.1) 65%, transparent 82%)",
                    backgroundSize: "240% 240%",
                    backgroundPosition:
                      "var(--shine-x, 45%) var(--shine-y, 45%)",
                    mixBlendMode: "screen",
                  }}
                />

                {/* Cursor-Tracked Photo Light Spotlight */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-0 group-hover/modal-polaroid:opacity-100 transition-opacity duration-300 z-20"
                  style={{
                    background:
                      "radial-gradient(circle 180px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.14) 45%, transparent 75%)",
                    mixBlendMode: "soft-light",
                  }}
                />
              </div>

              {/* Polaroid Bottom Chin: Caption on Left + Featured Section Arrow Button in Bottom-Right Corner */}
              <div className="relative z-20 pt-2 sm:pt-2.5 px-0.5 flex items-center justify-between gap-2 min-h-9">
                <div className="min-w-0 flex-1">
                  <h4
                    className="font-sans font-semibold text-neutral-900 text-[11px] sm:text-xs tracking-tight truncate"
                    title={caption || name}
                  >
                    {(caption ? caption.split("—")[0].trim() : name) || name}
                  </h4>
                  {caption && caption.includes("—") && (
                    <p className="text-[8.5px] sm:text-[9.5px] font-sans font-medium text-neutral-500 uppercase tracking-wider truncate">
                      {caption.split("—")[1]?.trim()}
                    </p>
                  )}
                </div>

                {/* Featured Section Compact Arrow Icon Button */}
                {isExternalLink ? (
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    title={t.testimonials.viewSession}
                    aria-label={t.testimonials.viewSession}
                    className="shrink-0 w-7 h-7 rounded-md bg-transparent border border-neutral-200/90 text-neutral-700 hover:bg-neutral-200 hover:border-neutral-300 hover:text-neutral-950 transition-colors shadow-2xs active:scale-95 cursor-pointer z-30"
                  >
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    </a>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    title={t.testimonials.viewSession}
                    aria-label={t.testimonials.viewSession}
                    className="shrink-0 w-7 h-7 rounded-md bg-transparent border border-neutral-200/90 text-neutral-700 hover:bg-neutral-200 hover:border-neutral-300 hover:text-neutral-950 transition-colors shadow-2xs active:scale-95 cursor-pointer z-30"
                  >
                    <Link
                      to={internalTarget}
                      onClick={(e) => {
                        e.stopPropagation();
                        onClose();
                      }}
                    >
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                )}
              </div>

              {/* Whole-Card Hover Light Overlay on Polaroid Frame */}
              <div
                className="absolute inset-0 rounded-[4px] pointer-events-none opacity-0 group-hover/modal-polaroid:opacity-100 transition-opacity duration-300 z-20"
                style={{
                  background:
                    "radial-gradient(circle 220px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.35), rgba(255, 248, 230, 0.1) 45%, transparent 75%)",
                }}
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
