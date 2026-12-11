import { useEffect, useState } from "react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/lib/LanguageContext";
import { projects } from "@/data/projectData";
import { DESIGN_IMAGES } from "@/components/galleries/DesignGallery";
import { ART_IMAGES } from "@/components/galleries/ArtGallery";
import { THREED_IMAGES } from "@/components/galleries/ThreeDGallery";
import {
  ART_SECTION_VISIBILITY_KEY,
  DEFAULT_ART_BANNERS,
  type ArtSectionId,
} from "../../../convex/artBanners";
import { artSectionPath } from "./artPaths";

export type { ArtSectionId };
export { KEEP_SCROLL, artSectionPath, sectionFromSlug, sectionFromTab } from "./artPaths";

const COUNTS: Record<ArtSectionId, number> = {
  projects: projects.length,
  design: DESIGN_IMAGES.length,
  art: ART_IMAGES.length,
  "3d": THREED_IMAGES.length,
};

export interface ArtSectionItem {
  id: ArtSectionId;
  path: string;
  label: string;
  tagline: string;
  count: string;
  image: string;
  objectPosition: string;
}

/** Visible art sections in the admin's order, with their banner, copy and work count. */
export function useArtSections(): ArtSectionItem[] {
  const { settings, isSectionVisible } = useSiteSettings();
  const { t, language } = useLanguage();
  const plural = new Intl.PluralRules(language === "pl" ? "pl" : "en");
  const banners = settings.artBanners?.length ? settings.artBanners : DEFAULT_ART_BANNERS;

  return banners
    .filter((b) => isSectionVisible(ART_SECTION_VISIBILITY_KEY[b.id]))
    .map((b) => {
      const n = COUNTS[b.id];
      const forms = t.projects.count[b.id === "projects" ? "projects" : "works"];
      const word = forms[plural.select(n) as keyof typeof forms] ?? forms.other;
      return {
        id: b.id,
        path: artSectionPath(b.id),
        label: t.projects.tabs[b.id],
        tagline: t.projects.taglines[b.id],
        count: `${n} ${word}`,
        image: b.image,
        objectPosition: b.objectPosition,
      };
    });
}

export function useIsDesktop(query = "(min-width: 768px)") {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/** Live height of the sticky site header (navbar + broadcast banner). */
export function useHeaderHeight() {
  const [height, setHeight] = useState(64);
  useEffect(() => {
    const el = document.querySelector("header");
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return height;
}

/**
 * Years rendered inside `root` (GalleryYear sections) and the one currently being read:
 * the last year whose top has passed `offset` px from the top of the viewport.
 */
export function useTimelineYears(root: HTMLElement | null, offset: number) {
  const [years, setYears] = useState<string[]>([]);
  const [activeYear, setActiveYear] = useState<string | null>(null);

  useEffect(() => {
    if (!root) return;
    const read = () => {
      const found = Array.from(root.querySelectorAll<HTMLElement>("[data-timeline-year]")).map(
        (el) => el.dataset.timelineYear!,
      );
      setYears((prev) => (prev.join() === found.join() ? prev : found));
    };
    read();
    // Gallery content mounts after the section transition, so watch for it.
    const mo = new MutationObserver(read);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [root]);

  useEffect(() => {
    if (!root) return;
    const onScroll = () => {
      let current: string | null = null;
      root.querySelectorAll<HTMLElement>("[data-timeline-year]").forEach((el) => {
        if (el.getBoundingClientRect().top <= offset + 8) current = el.dataset.timelineYear!;
      });
      setActiveYear(current ?? years[0] ?? null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [root, offset, years]);

  return { years, activeYear };
}
