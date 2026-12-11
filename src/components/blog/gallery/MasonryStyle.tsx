import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { GalleryStyleProps } from "./types";
import { useLanguage } from "@/lib/LanguageContext";

export function MasonryStyle({ photos, onPhotoClick }: GalleryStyleProps) {
  const { t } = useLanguage();

  return (
    <div className="columns-2 sm:columns-3 lg:columns-5 gap-2 md:gap-4 space-y-2 md:space-y-4">
      {photos.map((photo, index) => {
        const catKey = photo.category?.toLowerCase() as keyof typeof t.gallery.tagCategories | undefined;
        const categoryLabel = catKey && t.gallery?.tagCategories
          ? t.gallery.tagCategories[catKey] || photo.category
          : photo.category;

        return (
          <motion.div
            key={photo.id || index}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            className="relative overflow-hidden rounded-md md:rounded-lg cursor-pointer bg-neutral-900 group break-inside-avoid mb-2 md:mb-4 border border-white/5 hover:border-amber-500/30 transition-colors shadow-md"
            onClick={() => onPhotoClick(index)}
          >
            <SmartImage
              src={photo.url}
              alt={photo.title || ""}
              width={1200}
              priority={index < 3}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-103"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-2.5 sm:p-3 md:p-4 pointer-events-none">
              {categoryLabel && (
                <span className="text-amber-400 text-[9px] sm:text-[10px] md:text-xs font-bold mb-0.5 uppercase tracking-wider">
                  {categoryLabel}
                </span>
              )}
              {photo.title && (
                <h3 className="text-white text-[11px] sm:text-xs md:text-sm font-medium leading-snug">
                  {photo.title}
                </h3>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
