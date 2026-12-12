import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { getTestimonials } from "@/lib/contentful";
import { ThreeDGoldFrame } from "@/components/ui/ThreeDGoldFrame";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { type ArchivalCardData, FALLBACK_TESTIMONIALS } from "./testimonials/data";
import { type ZoomOrigin, measureCardOrigin } from "./testimonials/zoomOrigin";
import { ArchivalCard } from "./testimonials/ArchivalCard";
import { InspectionModal } from "./testimonials/InspectionModal";

export interface TestimonialsProps {
  showAll?: boolean;
  hideExpand?: boolean;
}

export function Testimonials({
  showAll = false,
  hideExpand = false,
}: TestimonialsProps = {}) {
  const { t } = useLanguage();
  const [items, setItems] = useState<ArchivalCardData[]>(FALLBACK_TESTIMONIALS);
  const [inspectItem, setInspectItem] = useState<ArchivalCardData | null>(null);
  const corkboardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getTestimonials();
        const featured = data.filter((item) => item.featured !== false);
        if (featured.length > 0) {
          // Contentful is the primary source — enrich with decorative refCode
          const enriched: ArchivalCardData[] = featured.map((item) => ({
            ...item,
            photoUrl: item.imageUrl,
          }));
          setItems(enriched);
        }
        // If Contentful returns empty, keep FALLBACK_TESTIMONIALS (initial state)
      } catch (e) {
        console.error("Testimonials load error:", e);
        // Keep FALLBACK_TESTIMONIALS on error
      }
    };
    loadData();
  }, []);

  const [zoomOrigin, setZoomOrigin] = useState<ZoomOrigin | null>(null);

  const handleOpenInspect = (card: ArchivalCardData) => {
    setZoomOrigin(measureCardOrigin(card.id));
    setInspectItem(card);
  };

  const handleCloseInspect = () => {
    // Re-measure: the page may have moved since opening, and the note should land back on its card.
    if (inspectItem) setZoomOrigin(measureCardOrigin(inspectItem.id));
    setInspectItem(null);
  };

  // Split into initial 5 client cards + remaining archival cards
  const initialCards = items.slice(0, 5);
  const additionalCards = items.slice(5);

  return (
    <section className="relative py-16 md:py-32 overflow-hidden">
      {/* Mobile: no side padding, so the gold frame runs to the window edges */}
      <div className="z-10 relative mx-auto px-0 sm:px-6 container">
        <ThreeDGoldFrame>
          {/* Corkboard Container */}
          <div
            ref={corkboardRef}
            className="relative bg-white dark:bg-[#141211] px-6 sm:px-8 md:px-14 py-10 sm:py-16 md:py-20 rounded-xs overflow-hidden"
          >
            {/* Porous Dark Cork Texture Overlay (dark mode; light mode is a plain white board) */}
            <div className="absolute inset-0 hidden dark:block bg-[#161413]" />
            <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(#272320_2px,transparent_2px)] opacity-80 bg-size-[14px_14px]" />
            <div className="absolute inset-0 hidden dark:block bg-[radial-gradient(#1e1a18_1.5px,transparent_1.5px)] bg-position-[4px_4px] opacity-55 bg-size-[8px_8px]" />
            <div className="absolute inset-0 hidden dark:block bg-[url('/noise.svg')] opacity-30 brightness-75 contrast-200" />
            <div className="absolute inset-0 hidden dark:block bg-linear-to-b from-black/50 via-transparent to-black/65 pointer-events-none" />

            {/* 1st Iteration: Taped Main Title Paper Scrap */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
              whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="z-10 relative flex justify-center items-center mx-auto mb-8 sm:mb-10 mt-6 md:mt-0 select-none"
            >
              <div className="relative group/title">
                {/* Transparent tape decoration: Top-Left Corner (-rotate-36) */}
                <div className="-top-3.5 -left-4 sm:-left-5 z-20 absolute flex justify-center items-center border-white/20 bg-white/25 shadow-xs backdrop-blur-[2px] border w-14 sm:w-16 h-7 sm:h-8 -rotate-36 pointer-events-none">
                  <div className="bg-black/10 w-full h-px" />
                </div>
                {/* Transparent tape decoration: Top-Right Corner (rotate-12) */}
                <div className="-top-4 -right-4 sm:-right-5 z-20 absolute flex justify-center items-center border-white/20 bg-white/25 shadow-xs backdrop-blur-[2px] border w-14 sm:w-16 h-7 sm:h-8 rotate-12 pointer-events-none">
                  <div className="bg-black/10 w-full h-px" />
                </div>

                {/* Paper Scrap Body (Clipped) */}
                <div
                  className="relative bg-[#f8f7f2] shadow-[0_16px_36px_rgba(0,0,0,0.55)] px-8 sm:px-14 py-5 sm:py-7 border border-[#d2dfd4]/60 rounded-[2px] text-center transition-transform hover:rotate-0 duration-300"
                  style={{
                    clipPath:
                      "polygon(2% 0%, 98% 1%, 100% 97%, 97% 100%, 1% 98%, 0% 3%)",
                  }}
                >
                  {/* Adapted Paper Texture Overlay */}
                  <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <AdaptedPaperTexture
                      variant="postcard"
                      colorPaper="#f8f7f2"
                      className="w-full h-full opacity-60 mix-blend-multiply"
                    />
                  </div>

                  <h2 className="relative z-10 font-bold font-['Caveat',cursive] text-neutral-900 text-4xl sm:text-5xl md:text-7xl tracking-tighter">
                    {t.testimonials.title}
                  </h2>
                </div>
              </div>
            </motion.div>

            {/* 1st Iteration: Pinned Subtitle Paper Scrap */}
            <motion.div
              initial={{ opacity: 0, x: -15, rotate: 1 }}
              whileInView={{ opacity: 1, x: 0, rotate: 0.8 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.15, ease: "easeOut" }}
              className="z-10 relative mx-auto mb-14 sm:mb-20 max-w-xl px-6 group/subtitle select-none"
            >
              {/* Authentic Pin anchoring the subtitle paper scrap */}
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
                <img
                  src="/pin.avif"
                  alt="Push pin"
                  className="w-10 sm:w-11 h-auto object-contain select-none -rotate-6"
                  draggable={false}
                />
                <div className="w-10 h-10 bg-radial from-black to-transparent to-10% rounded-full -translate-y-7 translate-x-1" />
              </div>

              {/* Paper Scrap Body (Clipped) */}
              <div
                className="relative bg-[#fffef0] shadow-[0_12px_28px_rgba(0,0,0,0.5)] px-6 sm:px-10 py-5 sm:py-6 border-b border-[#e5dfce] rounded-[2px] transition-transform hover:-rotate-1 duration-300"
                style={{
                  clipPath: "polygon(0% 2%, 100% 0%, 98% 98%, 1% 100%, 4% 2%)",
                }}
              >
                {/* Adapted Paper Texture Overlay */}
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                  <AdaptedPaperTexture
                    variant="testimonial"
                    colorPaper="#fffef0"
                    className="w-full h-full opacity-65 mix-blend-multiply"
                  />
                </div>

                <p className="relative z-10 font-['Caveat',cursive] text-neutral-800 text-xl sm:text-2xl md:text-3xl text-center tracking-normal text-balance leading-tight">
                  {t.testimonials.description}
                </p>
              </div>
            </motion.div>

            {/* Editorial Grid: First 6 slots*/}
            <div className="z-20 relative gap-8 md:gap-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 px-3">
              {initialCards.map((card, idx) => (
                <ArchivalCard
                  key={card.id}
                  card={card}
                  stackOrder={initialCards.length - idx}
                  onSelect={() => handleOpenInspect(card)}
                />
              ))}
            </div>

            {/* Additional 19+ Cards: Smoothly expanded via AnimatePresence or shown directly in showAll mode */}
            <AnimatePresence initial={false}>
              {showAll && (
                <motion.div
                  initial={
                    showAll ? false : { opacity: 0, height: 0, marginTop: 0 }
                  }
                  animate={{ opacity: 1, height: "auto", marginTop: 32 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{
                    height: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                    marginTop: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.35, ease: "easeOut" },
                  }}
                  className="z-10 relative gap-8 md:gap-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                >
                  {additionalCards.map((card, idx) => (
                    <motion.div
                      key={card.id}
                      initial={showAll ? false : { opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      transition={{
                        duration: 0.3,
                        delay: showAll ? 0 : Math.min(idx * 0.03, 0.35),
                        ease: "easeOut",
                      }}
                      style={{ "--stack": additionalCards.length - idx } as React.CSSProperties}
                      className="relative z-(--stack) hover:z-1000"
                    >
                      <ArchivalCard
                        card={card}
                        onSelect={() => handleOpenInspect(card)}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Home page: don't show expand console, guide visitors to full archive on Oferta i Cennik page */}
            {hideExpand && !showAll && (
              <div className="z-10 relative flex justify-center mt-12 md:mt-16 pt-6 border-t border-black/10 dark:border-white/10 ">
                <KeyCapButton
                  to="/services#opinie"
                  size="md"
                  // Long label: grow and wrap on narrow screens instead of overflowing the fixed h-9 key
                  className="h-auto min-h-9 max-w-full"
                  socketClassName="max-w-full"
                  innerClassName="py-2"
                  trackEvent="reviews-view-all"
                  trackData={{ section: "home" }}
                >
                  <div className="flex items-center gap-2 px-2 sm:px-4 text-sm">
                    <span className="text-center text-balance">{t.testimonials.viewAllReviewsServices}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </KeyCapButton>
              </div>
            )}
          </div>
        </ThreeDGoldFrame>
      </div>

      {/* Inspection Modal */}
      <AnimatePresence custom={zoomOrigin}>
        {inspectItem && (
          <InspectionModal
            key={inspectItem.id}
            item={inspectItem}
            origin={zoomOrigin}
            onClose={handleCloseInspect}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
