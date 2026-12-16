import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { useState, useEffect, useCallback } from "react";
import { debounce } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { HERO_DESKTOP_MIN_WIDTH, HERO_IMAGES, HERO_TRANSFORMATION } from "@/data/home";
import { SmartImage } from "@/components/ui/SmartImage";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { usePerfLite } from "@/lib/performance";

export function Hero() {
  const { t } = useLanguage();

  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const perfLite = usePerfLite();
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= HERO_DESKTOP_MIN_WIDTH,
  );

  // Curate top hero photos for high-impact showcase
  const topHeroPhotos = HERO_IMAGES.slice(0, 16);
  useEffect(() => {
    const checkIsDesktop = () => {
      setIsDesktop(window.innerWidth >= HERO_DESKTOP_MIN_WIDTH);
    };

    checkIsDesktop();
    const debouncedCheck = debounce(checkIsDesktop, 200);
    window.addEventListener("resize", debouncedCheck);

    return () => window.removeEventListener("resize", debouncedCheck);
  }, []);

  // Hold the n+1 prefetch until the page has loaded so it never competes with the LCP image.
  const [canPrefetch, setCanPrefetch] = useState(
    () => typeof document !== "undefined" && document.readyState === "complete",
  );
  useEffect(() => {
    if (canPrefetch) return;
    const onLoad = () => setCanPrefetch(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, [canPrefetch]);

  // Slideshow auto-rotation with pause capability
  const nextPhoto = useCallback(() => {
    setCurrentPhotoIndex((prev) => (prev + 1) % topHeroPhotos.length);
  }, [topHeroPhotos.length]);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      nextPhoto();
    }, 6500);

    return () => clearInterval(interval);
  }, [isPaused, nextPhoto]);

  const currentPhoto = topHeroPhotos[currentPhotoIndex];
  const photoUrl =
    typeof currentPhoto === "string" ? currentPhoto : currentPhoto.url;
  const isObjectTop =
    typeof currentPhoto !== "string" && currentPhoto.objectTop;
  const objectPosition =
    typeof currentPhoto !== "string" ? currentPhoto.objectPosition : undefined;

  // Slide 1 with these transforms is also preloaded from index.html (hero-preload-plugin.ts)
  const heroTransformation = isDesktop ? HERO_TRANSFORMATION.desktop : HERO_TRANSFORMATION.mobile;

  // Warm the next slide during the 6.5s dwell so it doesn't pop in. Same
  // component and props, so the browser picks the same srcset candidate.
  const nextHeroPhoto =
    topHeroPhotos[(currentPhotoIndex + 1) % topHeroPhotos.length];
  const nextPhotoUrl =
    typeof nextHeroPhoto === "string" ? nextHeroPhoto : nextHeroPhoto.url;

  return (
    <section
      className="relative min-h-[76vh] md:min-h-[80vh] flex items-center justify-between overflow-hidden bg-neutral-950  pb-14 md:pb-16 border-b border-neutral-800/80"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 1. Cinematic Background Photo with Ken Burns Smooth Transition */}
      <div className="absolute inset-0 z-0 w-full h-full overflow-hidden bg-neutral-950">
        <AnimatePresence mode="sync">
          <motion.div
            key={`${photoUrl}-${objectPosition || ""}-${isObjectTop ? "top" : ""}`}
            // Lite mode: plain crossfade, no zoom of a full-screen image
            initial={{ opacity: 0, scale: perfLite ? 1 : 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.25, 0.1, 0.25, 1.0] }}
            className="absolute inset-0 w-full h-full"
          >
            <SmartImage
              src={photoUrl}
              // Only slide 1 is the LCP image; later slides load normally.
              priority={currentPhotoIndex === 0}
              alt="Michal Jelinski Photography Highlight"
              objectTop={isObjectTop}
              objectPosition={objectPosition}
              transformation={heroTransformation}
              className="w-full h-full object-cover select-none"
            />
          </motion.div>
        </AnimatePresence>

        {/* Prefetch for slide n+1: invisible, lazy (in viewport, so it loads after the LCP image). */}
        {canPrefetch && nextPhotoUrl !== photoUrl && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-0 pointer-events-none"
          >
            <SmartImage
              key={nextPhotoUrl}
              src={nextPhotoUrl}
              alt=""
              showAltOnHover={false}
              transformation={heroTransformation}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Multi-layer Gradient Scrim for Flawless Text Contrast */}
        {/* Desktop: Left-to-right gradient scrim + radial vignette */}
        <div className="hidden md:block absolute inset-0 z-10 bg-linear-to-r from-neutral-950/90 via-neutral-950/65 to-neutral-950/20 pointer-events-none" />

        {/* Mobile: Bottom-to-top heavy scrim ensuring text readability on portrait viewports */}
        <div className="md:hidden absolute inset-0 z-10 bg-linear-to-t from-neutral-950/95 via-neutral-950/70 to-neutral-950/40 pointer-events-none" />

        {/* Vignette border */}
        <div className="absolute inset-0 z-10 shadow-[inset_0_0_120px_rgba(0,0,0,0.8)] pointer-events-none" />
      </div>
      {/* 2. Main Content Container */}
      <div className="container relative z-20 px-6 mx-auto flex flex-col justify-center min-h-[60vh] md:min-h-auto max-w-7xl">
        <div className="max-w-3xl">
          {/* Overline with Name & Location */}

          {/* Main Cinematic Headline (Interactive Camera Burst) */}
          <div className="relative inline-block">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.8,
                delay: 0.18,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="group relative text-[clamp(2.5rem,12vw,3.75rem)] sm:text-8xl md:text-9xl font-cinematic font-bold tracking-tight mb-4 text-white uppercase drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] leading-[0.92] select-none"
            >
              <span>{t.hero.photographer}</span>
            </motion.h1>
          </div>

          {/* Subtitle / Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-base sm:text-2xl text-neutral-300 font-semibold leading-relaxed max-w-2xl mb-8 drop-shadow-md "
            style={{ textWrap: "balance" }}
          >
            {t.hero.description}
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            {/* Stacked full-width on mobile so neither label overflows; side by side from sm */}
            <KeyCapSocket className="flex w-full flex-col items-stretch sm:inline-flex sm:w-auto sm:flex-row sm:items-center">
              <KeyCapButton
                to="/gallery"
                withSocket={false}
                size="xl"
                trackEvent="cta-portfolio"
                trackData={{ section: "hero" }}
                className="w-full sm:w-auto"
                innerClassName="px-8 py-3 text-base font-semibold"
              >
                <span>{t.hero.portfolio}</span>
              </KeyCapButton>
              <KeyCapButton
                variant="gold"
                className="w-full sm:w-auto"
                to="/contact"
                size="xl"
                withSocket={false}
                trackEvent="cta-book"
                trackData={{ section: "hero" }}
              >
                <div className="flex items-center gap-2 ">
                  <span>{t.hero.bookSession}</span>
                  <ArrowRight className="w-5 h-5 text-gray-900  ml-1 stroke-3 transition-transform group-hover:-rotate-45 duration-150 ease-out" />
                </div>
              </KeyCapButton>
            </KeyCapSocket>
          </motion.div>
        </div>
      </div>

      {/* 3. Fun Holographic Vintage Seal Scroll Cue (Bottom-Right Collector Seal) */}

      {/* 4. Interactive Slideshow Controller & Live Photo Indicators (Bottom-Right Corner with Padding) */}
    </section>
  );
}
