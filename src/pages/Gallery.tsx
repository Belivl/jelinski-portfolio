import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { motion } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { SEO } from "@/components/SEO";

export function Gallery() {
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen pt-1 md:pt-8 pb-6 md:pb-20 bg-background"
    >
      <SEO title={t.gallery.title} description={t.gallery.description} />
      <div className="container mx-auto px-2 sm:px-6 cursor-default">
        <GalleryGrid />
      </div>
    </motion.div>
  );
}
