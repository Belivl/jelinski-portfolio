import { useState } from "react";
import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Grid2X2, Grid3X3 } from "lucide-react";
import type { GalleryStyleProps } from "./types";
import { playMechanicalSound } from "@/lib/mechanicalAudio";

export function UniformGridStyle({ photos, onPhotoClick }: GalleryStyleProps) {
  const [columns, setColumns] = useState<2 | 3>(3);

  const handleColChange = (cols: 2 | 3) => {
    playMechanicalSound("press");
    setColumns(cols);
  };

  // The toggle holds on every screen size, phones included: tighter gaps on small screens
  const gridClass =
    columns === 2
      ? "grid-cols-2 gap-2 sm:gap-4 md:gap-6"
      : "grid-cols-3 gap-1.5 sm:gap-3 md:gap-5";

  const aspectClass = columns === 2 ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[4/5]";

  return (
    <div className="space-y-4">
      {/* Sub-toggle for Columns */}
      <div className="flex justify-end items-center gap-2 pb-2">
        <span className="text-[11px] text-neutral-400 uppercase tracking-wider mr-1">
          Grid Columns:
        </span>
        <div className="inline-flex rounded-lg bg-neutral-900/90 p-1 border border-white/10">
          <button
            onClick={() => handleColChange(2)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-all cursor-pointer ${
              columns === 2
                ? "bg-amber-500 text-black font-bold shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            <span>2 Col</span>
          </button>
          <button
            onClick={() => handleColChange(3)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-all cursor-pointer ${
              columns === 3
                ? "bg-amber-500 text-black font-bold shadow-sm"
                : "text-neutral-400 hover:text-white"
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>3 Col</span>
          </button>
        </div>
      </div>

      {/* Uniform Grid */}
      <div className={`grid ${gridClass}`}>
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id || index}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.02, 0.25) }}
            whileHover={{ y: -3 }}
            className="group relative overflow-hidden rounded-md md:rounded-lg bg-neutral-950 border border-white/10 hover:border-amber-500/50 transition-all duration-300 shadow-md cursor-pointer flex flex-col"
            onClick={() => onPhotoClick(index)}
          >
            <div className={`relative w-full ${aspectClass} overflow-hidden bg-neutral-900`}>
              <SmartImage
                src={photo.url}
                alt={photo.title || ""}
                width={1200}
                priority={index < 4}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-104"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              
            </div>

            {/* Bottom Caption */}
            <div className="p-2 sm:p-3 bg-neutral-950 border-t border-white/5 flex items-center justify-between text-[11px] sm:text-xs">
              <span className="text-white/90 truncate font-medium group-hover:text-amber-400 transition-colors">
                {photo.title || `Photo ${index + 1}`}
              </span>
              {photo.place && (
                <span className="hidden sm:inline text-[10px] text-neutral-500 truncate ml-2">
                  {photo.place}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
