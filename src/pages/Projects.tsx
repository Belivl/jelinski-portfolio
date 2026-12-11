import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { ProjectList } from "@/components/sections/ProjectList";
import { DesignGallery } from "@/components/galleries/DesignGallery";
import { ArtGallery } from "@/components/galleries/ArtGallery";
import { ThreeDGallery } from "@/components/galleries/ThreeDGallery";
import { AboutBelial } from "@/components/sections/AboutBelial";
import { ArtBanners } from "@/components/art/ArtBanners";
import { ArtStickyBar } from "@/components/art/ArtStickyBar";
import {
  KEEP_SCROLL,
  artSectionPath,
  sectionFromSlug,
  useArtSections,
  useHeaderHeight,
  useIsDesktop,
  useTimelineYears,
  type ArtSectionId,
} from "@/components/art/artSections";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";

/** /art/<section>: banner navigation, a sticky section/year bar, and the section's content. */
export function Projects() {
  const { t } = useLanguage();
  const { isSectionVisible } = useSiteSettings();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = useArtSections();
  const desktop = useIsDesktop();
  const headerH = useHeaderHeight();

  const requested = sectionFromSlug(pathname.split("/")[2]);
  const current = items.find((i) => i.id === requested);

  const bannersRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [barVisible, setBarVisible] = useState(false);

  // Sticky bar height: one row on desktop; on phones the year row (every section but
  // Projects is a timeline) wraps below the section keys.
  const hasTimeline = requested !== undefined && requested !== "projects";
  const barH = hasTimeline && !desktop ? 112 : 64;
  const timelineOffset = Math.round(headerH + barH + 16);
  const { years, activeYear } = useTimelineYears(content, timelineOffset);

  // Show the sticky bar once the banners have scrolled up under the navbar.
  useEffect(() => {
    const el = bannersRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setBarVisible(!entry.isIntersecting && entry.boundingClientRect.top < headerH),
      { rootMargin: `-${Math.round(headerH)}px 0px 0px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [headerH, current?.id]);

  if (!current) {
    // Unknown slug or a section hidden in site settings → first visible section.
    return items.length > 0 ? <Navigate to={items[0].path} replace /> : null;
  }

  const selectFromBar = (id: ArtSectionId) => {
    navigate(artSectionPath(id), { state: KEEP_SCROLL });
    if (content) {
      const top = content.getBoundingClientRect().top + window.scrollY - timelineOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const jumpToYear = (year: string) =>
    document.getElementById(`year-${year}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="pt-10 md:pt-14 pb-20 min-h-screen"
    >
      <SEO title={`${current.label} · ${t.projects.title}`} description={t.projects.description} />

      <header className="mx-auto container px-4 text-center my-16">
        <h1 className="mb-4 font-sato font-bold text-foreground text-4xl md:text-6xl">
          {t.projects.title}
        </h1>
        <p className="mx-auto max-w-2xl text-lg font-medium text-gray-600 dark:text-gray-400" style={{ textWrap: "balance" }}>
          {t.projects.description}
        </p>
      </header>

      <div ref={bannersRef}>
        <ArtBanners items={items} active={current.id} />
      </div>

      <ArtStickyBar
        visible={barVisible}
        top={headerH}
        items={items}
        active={current.id}
        onSelect={selectFromBar}
        years={years}
        activeYear={activeYear}
        onYear={jumpToYear}
      />

      <div
        ref={setContent}
        className="mt-14 overflow-x-clip"
        style={{ "--timeline-offset": `${timelineOffset}px` } as CSSProperties}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {current.id === "projects" && (
              <>
                <ProjectList />
                {isSectionVisible("about-belial") && <AboutBelial />}
              </>
            )}
            {current.id === "design" && <DesignGallery />}
            {current.id === "art" && <ArtGallery />}
            {current.id === "3d" && <ThreeDGallery />}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
