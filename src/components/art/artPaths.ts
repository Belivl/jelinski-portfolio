// Lightweight /art route helpers, with no gallery imports, so App.tsx can use them
// without pulling the galleries into the main bundle.
import { ART_SECTION_IDS, ART_SECTION_SLUGS, type ArtSectionId } from "../../../convex/artBanners";

/** Navigation state that tells ScrollToTop to leave the scroll position alone. */
export const KEEP_SCROLL = { keepScroll: true } as const;

export const artSectionPath = (id: ArtSectionId) => `/art/${ART_SECTION_SLUGS[id]}`;

/** Route paths for the four sections, e.g. "/art/illustration". */
export const ART_SECTION_PATHS = ART_SECTION_IDS.map(artSectionPath);

export function sectionFromSlug(slug: string | undefined): ArtSectionId | undefined {
  return ART_SECTION_IDS.find((id) => ART_SECTION_SLUGS[id] === slug);
}

/** True for /art/<section> paths, which all share one mounted page. */
export function isArtSectionPath(pathname: string) {
  const match = pathname.match(/^\/art\/([^/]+)\/?$/);
  return !!match && sectionFromSlug(match[1]) !== undefined;
}

/** Old `?tab=` values (they match section ids) → section. */
export function sectionFromTab(tab: string | null): ArtSectionId | undefined {
  return ART_SECTION_IDS.find((id) => id === tab);
}
