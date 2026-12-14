import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { CTA_PHOTOS, FEATURED_URLS, type HomePhotoItem } from "@/data/home";
import { Bend } from "@/components/canvasui/Bend";
import ShinyText from "../ShinyText";
import KeyCapButton from "../ui/KeyCapButton";
import { drawFilmstrip, loadFilmItems, type FilmItem } from "./cta/filmstripCanvas";

const ctaPhotosList: HomePhotoItem[] = CTA_PHOTOS && CTA_PHOTOS.length > 0 ? CTA_PHOTOS : FEATURED_URLS;

// Two balanced rows (computed once: the list is static)
const half = Math.max(1, Math.ceil(ctaPhotosList.length / 2));
const ROW1 = ctaPhotosList.slice(0, half);
const ROW2 = ctaPhotosList.slice(half);

// Fold geometry in CSS px. Mobile keeps roughly the desktop proportions (fold ≈ 14% of the width
// on a 1440px screen) instead of letting 200px folds swallow a 390px screen.
const BEND_DESKTOP = { zone: 200, rounding: 140, perspective: 750 };
const BEND_MOBILE = { zone: 64, rounding: 48, perspective: 260 };
const DESKTOP_QUERY = "(min-width: 768px)";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isDesktop;
}

/** Closing call to action over two film strips of photos rolling around a bent 3D surface. */
export function CtaSection() {
  const { t } = useLanguage();
  const row1Ref = useRef<FilmItem[]>([]);
  const row2Ref = useRef<FilmItem[]>([]);
  const bend = useIsDesktop() ? BEND_DESKTOP : BEND_MOBILE;

  // Fetch the strip photos only when the section nears the viewport (it's last on the page)
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        row1Ref.current = loadFilmItems(ROW1, 0);
        row2Ref.current = loadFilmItems(ROW2.length > 0 ? ROW2 : ROW1, half);
      },
      { rootMargin: "800px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Streamed every frame into the WebGL Bend texture. Bend hands over a device-pixel canvas
  // (DPR capped at 2, as in Bend.resize); draw in CSS px so the film looks the same on any screen.
  const renderFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.save();
      ctx.scale(dpr, dpr);
      drawFilmstrip(ctx, width / dpr, height / dpr, time, row1Ref.current, row2Ref.current);
      ctx.restore();
    },
    [],
  );

  return (
    <motion.section
      ref={sectionRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 1.2 }}
      viewport={{ once: true }}
      className="relative bg-background dark:bg-neutral-950 py-24 md:py-36 overflow-hidden text-white cursor-default"
    >
      {/* 
        Canvas UI: Bend (React, WebGL) with Side-Fold Twist:
        The filmstrip rolls on the face of a 3D cube at an angle.
        The left and right sides visibly fold over virtual edges backwards into deep perspective!
      */}
      <div className="z-0 absolute inset-0 flex justify-center items-center overflow-hidden pointer-events-none">
        <Bend
          zone={bend.zone}
          angle={80}
          rounding={bend.rounding}
          perspective={bend.perspective}
          direction="in"
          axis="x"
          left
          right
          autoBend={1.0}
          tilt={0.5}
          renderFrame={renderFrame}
          className="w-full h-full"
        />

        {/* Outer Left & Right Depth Vignettes */}
        <div
          className="left-0 z-3 absolute inset-y-0 w-10 md:w-56 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, var(--cta-veil-95) 0%, var(--cta-veil-50) 60%, transparent 100%)",
          }}
        />
        <div
          className="right-0 z-3 absolute inset-y-0 w-10 md:w-56 pointer-events-none"
          style={{
            background:
              "linear-gradient(to left, var(--cta-veil-95) 0%, var(--cta-veil-50) 60%, transparent 100%)",
          }}
        />

        {/* Top & Bottom Ambient Vignette */}
        <div className="top-0 z-3 absolute inset-x-0 bg-linear-to-b from-background via-background/80 dark:from-neutral-950 dark:via-neutral-950/80 to-transparent h-28 pointer-events-none" />
        <div className="bottom-0 z-3 absolute inset-x-0 bg-linear-to-t from-background via-background/80 dark:from-neutral-950 dark:via-neutral-950/80 to-transparent h-28 pointer-events-none" />
      </div>

      {/* Central Oval Vignette Spotlight for Text Highlighting */}
      <div
        className="z-3 absolute inset-0 flex justify-center items-center pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 58% at 50% 50%, var(--cta-veil-94) 0%, var(--cta-veil-78) 42%, var(--cta-veil-30) 72%, transparent 100%)",
        }}
      />

      {/* Dark Ambient Atmosphere Overlay */}
      <div className="z-2 absolute inset-0 bg-linear-to-b from-background/60 via-background/20 to-background/60 dark:from-neutral-950/80 dark:via-neutral-950/30 dark:to-neutral-950/80 pointer-events-none" />

      {/* Foreground Content with subtle backdrop elevation */}
      <div className="z-10 relative flex flex-col items-center mx-auto px-6 text-center container">
        <div className="relative flex flex-col items-center p-8 md:p-14 rounded-3xl max-w-4xl">
          <h2 className="dark:drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] mb-8 font-bold text-neutral-900 dark:text-neutral-100 text-5xl md:text-7xl leading-tight text-balance">
            {t.cta.title} {t.cta.subtitle}{" "}
            <ShinyText
              variant="gold"
              speed={3}
              className=" font-script1 text-amber-800 lowercase"
            >
              {t.cta.highlight}
            </ShinyText>
          </h2>
          <p className="dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mx-auto mb-10 max-w-2xl font-semimedium text-neutral-700 dark:text-neutral-300 text-xl md:text-2xl tracking-wide text-pretty">
            {t.cta.description}
          </p>
          <KeyCapButton
            variant="gold"
            className="w-full sm:w-auto mx-auto"
            to="/contact"
            size="xl"
            trackEvent="cta-book"
            trackData={{ section: "cta" }}
          >
            <div className="flex items-center gap-2 ">
              <span>{t.cta.button}</span>
              <ArrowRight className="w-5 h-5 text-gray-900  ml-1 stroke-3 transition-transform  group-hover:-rotate-45 duration-300" />
            </div>
          </KeyCapButton>
        </div>
      </div>
    </motion.section>
  );
}

export default CtaSection;
