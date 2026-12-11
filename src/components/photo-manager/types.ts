import type { Photo } from "@/data/photos";
import { TAG_CATEGORIES } from "@/data/tags";

export type { Photo };

export interface CopiedPhotoAttributesBuffer {
  sourceTitle: string;
  attributes: {
    title?: string;
    camera?: string;
    place?: string;
    date?: string;
    category?: Photo["category"];
    tags?: string[];
    objectTop?: boolean;
    objectPosition?: string;
    titleKey?: string;
    placeKey?: string;
  };
}

export const CATEGORIES: Photo["category"][] = [
  "session",
  "client",
  "event",
  "wedding",
  "birthday",
  "travel",
  "street",
  "architecture",
  "cars",
  "landscape",
  "animal",
  "various",
];

export const DEFAULT_ITEMS_PER_PAGE = 20;

export const ALL_TAGS = Object.values(TAG_CATEGORIES).flat();

export function findMatchingTag(category: string): string | null {
  if (!category) return null;
  const catNorm = category.toLowerCase().replace(/[^a-z0-9]/g, "");

  // 1. Direct exact match
  if (ALL_TAGS.includes(category)) return category;

  // 2. Normalized exact match (e.g. "black-and-white" vs "blackandwhite")
  const exactNorm = ALL_TAGS.find(
    (t) => t.toLowerCase().replace(/[^a-z0-9]/g, "") === catNorm,
  );
  if (exactNorm) return exactNorm;

  // 3. Stem / prefix match (e.g. "cars" vs "car")
  const stemMatch = ALL_TAGS.find((t) => {
    const tagNorm = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    return catNorm.startsWith(tagNorm) || tagNorm.startsWith(catNorm);
  });
  if (stemMatch) return stemMatch;

  return null;
}
