import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { GalleryStyleProps } from "./types";

export function EditorialStyle({ photos, onPhotoClick }: GalleryStyleProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
      {photos.map((photo, index) => {
        // Cyclic editorial rhythm (repeats every 7 images)
        const patternIndex = index % 7;
        let colSpan = "md:col-span-4";
        let aspect = "aspect-[4/5]";

        if (patternIndex === 0) {
          // Large featured hero frame
          colSpan = "md:col-span-8";
          aspect = "aspect-[16/10]";
        } else if (patternIndex === 1) {
          // Tall side portrait pairing
          colSpan = "md:col-span-4";
          aspect = "aspect-[3/4] md:aspect-auto md:h-full";
        } else if (patternIndex === 2) {
          // Balanced triplet 1
          colSpan = "md:col-span-4";
          aspect = "aspect-[4/5]";
        } else if (patternIndex === 3) {
          // Balanced triplet 2
          colSpan = "md:col-span-4";
          aspect = "aspect-[4/5]";
        } else if (patternIndex === 4) {
          // Balanced triplet 3
          colSpan = "md:col-span-4";
          aspect = "aspect-[4/5]";
        } else if (patternIndex === 5) {
          // Diptych left
          colSpan = "md:col-span-6";
          aspect = "aspect-[3/2]";
        } else if (patternIndex === 6) {
          // Diptych right
          colSpan = "md:col-span-6";
          aspect = "aspect-[3/2]";
        }

        const plateNumber = String(index + 1).padStart(2, "0");

        return (
          <motion.div
            key={photo.id || index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4, delay: Math.min(patternIndex * 0.05, 0.25) }}
            whileHover={{ y: -3 }}
            className={`group relative overflow-hidden rounded-md bg-neutral-950 border border-white/10 hover:border-amber-500/40 transition-all duration-300 shadow-xl cursor-pointer ${colSpan} flex flex-col justify-between`}
            onClick={() => onPhotoClick(index)}
          >
            {/* Image Container */}
            <div className={`relative w-full ${aspect} overflow-hidden bg-neutral-900`}>
              <SmartImage
                src={photo.url}
                alt={photo.title || ""}
                width={1600}
                priority={index < 2}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-104"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              
            </div>

            {/* Editorial Caption Bar */}
            <div className="p-3 md:p-3.5 bg-neutral-950/80 border-t border-white/5 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-serif italic text-white/90 truncate group-hover:text-amber-300 transition-colors">
                  {photo.title || `Untitled Frame ${plateNumber}`}
                </p>
                {photo.place && (
                  <p className=" text-[10px] text-neutral-400 truncate">
                    {photo.place}
                  </p>
                )}
              </div>
              {photo.camera && (
                <span className="shrink-0  text-[10px] text-neutral-500 uppercase tracking-wider hidden sm:inline">
                  {photo.camera}
                </span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
