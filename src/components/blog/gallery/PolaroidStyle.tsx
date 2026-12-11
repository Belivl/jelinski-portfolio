import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { GalleryStyleProps } from "./types";

// Slight hover tilt, alternating direction so neighbours don't all lean the same way
const HOVER_ROTATIONS = [-1.5, 1.5];

export function PolaroidStyle({ photos, onPhotoClick }: GalleryStyleProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8 pt-4 pb-8">
      {photos.map((photo, index) => {
        const hoverRotation = HOVER_ROTATIONS[index % HOVER_ROTATIONS.length];
        const dateString = photo.date || "ARCHIVE";

        return (
          <motion.div
            key={photo.id || index}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
            whileHover={{
              rotate: hoverRotation,
              transition: { duration: 0.25, ease: "easeOut" },
            }}
            className="group relative cursor-pointer bg-white p-3 pb-5 rounded-xs shadow-[0_10px_25px_-5px_rgba(0,0,0,0.3),0_4px_10px_-2px_rgba(0,0,0,0.2)] dark:shadow-[0_12px_30px_rgba(0,0,0,0.6)] border border-neutral-200 select-none"
            onClick={() => onPhotoClick(index)}
          >
            {/* Photo Frame */}
            <div className="relative aspect-[4/4] sm:aspect-[4/5] w-full overflow-hidden bg-neutral-900 shadow-inner">
              <SmartImage
                src={photo.url}
                alt={photo.title || ""}
                width={800}
                priority={index < 4}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-amber-900/10 mix-blend-sepia pointer-events-none opacity-40 group-hover:opacity-10 transition-opacity" />
            </div>

            {/* Polaroid bottom chin with caption */}
            <div className="pt-3.5 px-1 flex flex-col items-center text-center">
              <p className="font-sato font-medium text-neutral-800 text-sm md:text-base leading-tight line-clamp-1">
                {photo.title || `Polaroid #${index + 1}`}
              </p>
              <div className="flex items-center gap-2 mt-1 font-sato text-[9px] text-neutral-500 uppercase tracking-widest">
                <span>{photo.place || dateString}</span>
                {photo.camera && <span>• {photo.camera}</span>}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
