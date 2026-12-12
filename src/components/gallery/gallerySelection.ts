import type { BlogPost } from "@/data/photos";
import type { FilterState } from "@/components/gallery/AdvancedFilterBar";
import { COMMERCIAL_CATEGORIES, normalizeCategory } from "@/components/gallery/categories";

/** The gallery's filters and sort, kept for the tab so they survive opening a postcard and coming back. */
export type GallerySelection = { filters: FilterState; sortOrder: "desc" | "asc" };

const SELECTION_KEY = "gallery-selection";

export function readSavedSelection(): GallerySelection | undefined {
  try {
    const raw = sessionStorage.getItem(SELECTION_KEY);
    const saved = raw ? JSON.parse(raw) : undefined;
    if (!saved?.filters || !Array.isArray(saved.filters.tags)) return undefined;
    return {
      filters: saved.filters,
      sortOrder: saved.sortOrder === "asc" ? "asc" : "desc",
    };
  } catch {
    return undefined;
  }
}

export function saveSelection(selection: GallerySelection) {
  try {
    sessionStorage.setItem(SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // Storage can be unavailable (private mode, quota); the selection just won't persist
  }
}

const postYear = (date: string) => {
  const year = date.split("-")[0];
  return year.length === 2 ? `20${year}` : year;
};

const postTime = (date: string) => {
  const parts = date.split("-");
  return new Date(`${postYear(date)}-${parts[1]}-${parts[2]}`).getTime();
};

const tagsOf = (post: BlogPost): unknown => (post as { tags?: unknown }).tags;

/** Postcards matching the gallery filters, in the gallery's order. Expects normalized categories. */
export function filterPosts<T extends BlogPost>(
  posts: T[],
  filters: FilterState,
  sortOrder: "desc" | "asc",
): T[] {
  return posts
    .filter((post) => {
      if (filters.year !== "all" && post.date && postYear(post.date) !== filters.year) {
        return false;
      }

      if (filters.searchQuery && filters.searchQuery.trim() !== "") {
        const q = filters.searchQuery.toLowerCase();
        const postTags = tagsOf(post);
        const matches =
          (post.title || "").toLowerCase().includes(q) ||
          (post.category || "").toLowerCase().includes(q) ||
          (post.place || "").toLowerCase().includes(q) ||
          (Array.isArray(postTags) &&
            postTags.some((t: string) => t.toLowerCase().includes(q)));
        if (!matches) return false;
      }

      // "all" = commercial and events only; personal work shows when its category is picked
      if (filters.category !== "all") {
        if (post.category !== filters.category) return false;
      } else if (post.category && !COMMERCIAL_CATEGORIES.includes(post.category)) {
        return false;
      }

      if (filters.tags.length > 0) {
        const postTags = tagsOf(post);
        if (!Array.isArray(postTags) || !filters.tags.every((tag) => postTags.includes(tag))) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) =>
      sortOrder === "desc" ? postTime(b.date) - postTime(a.date) : postTime(a.date) - postTime(b.date),
    );
}

/** Same category ids the gallery uses (e.g. old "session" posts count as "portrait"). */
export const withNormalizedCategory = <T extends BlogPost>(post: T): T => ({
  ...post,
  category: normalizeCategory(post.category),
});
