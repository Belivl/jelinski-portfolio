import {
  type HomePhotoItem,
  type ShowcasePhoto,
  type ClientShowcaseCategory,
} from "@/data/home";

export type ArrayType = "hero" | "featured" | "cta" | "stories";
export type ShowcaseCategoryId = ClientShowcaseCategory["id"];

export interface CuratorPhoto {
  id: string; // unique key for drag and drop & rendering
  url: string;
  title?: string;
  place?: string;
  objectPosition?: string;
  objectTop?: boolean;
  blogPostId?: string;
  orientation?: "portrait" | "landscape";
}

export type PreviewMode = "hero" | "featured" | "cta" | "stories" | "clean";
export type DeviceFrame = "mobile" | "tablet" | "desktop" | "widescreen" | "fill";

export const SHOWCASE_CATEGORY_META: Record<
  ShowcaseCategoryId,
  { label: string; labelPl: string }
> = {
  events: { label: "Events", labelPl: "Wydarzenia" },
  portraits: { label: "Portraits", labelPl: "Portrety" },
  sessions: { label: "Birthdays", labelPl: "Urodziny" },
  weddings: { label: "Weddings", labelPl: "Śluby" },
};

export const ARRAY_METADATA: Record<
  ArrayType,
  {
    name: string;
    description: string;
    badgeColor: string;
    recommendedAspectRatio: string;
  }
> = {
  hero: {
    name: "Hero Section",
    description: "Main full-screen cinematic backdrop on the homepage",
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    recommendedAspectRatio: "16:9 / Fullscreen Cover",
  },
  featured: {
    name: "Client Showcase",
    description: "Polaroid photo stacks for Events, Portraits, Sessions & Weddings",
    badgeColor: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    recommendedAspectRatio: "Portrait & Landscape Polaroids",
  },
  cta: {
    name: "CTA Banner",
    description: "Infinite dual scrolling marquee in the call-to-action section",
    badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    recommendedAspectRatio: "4:3 / Landscape Cards",
  },
  stories: {
    name: "Story Postcards",
    description: "Postcard cover positioning for visual stories and blog posts",
    badgeColor: "bg-sky-500/20 text-sky-400 border-sky-500/30",
    recommendedAspectRatio: "16:9 / Postcard Aspect",
  },
};

export function normalizeToArrayItems(items: HomePhotoItem[]): CuratorPhoto[] {
  return items.map((item, index) => {
    if (typeof item === "string") {
      return {
        id: `photo-${index}-${item.split("?")[0].split("/").pop() || index}`,
        url: item,
        objectPosition: undefined,
        objectTop: undefined,
      };
    }
    return {
      id: `photo-${index}-${item.url.split("?")[0].split("/").pop() || index}`,
      url: item.url,
      objectPosition: item.objectPosition,
      objectTop: item.objectTop,
    };
  });
}

export function normalizeShowcasePhotos(
  items: ShowcasePhoto[],
  categoryId: ShowcaseCategoryId,
): CuratorPhoto[] {
  return items.map((item, index) => ({
    id: `showcase-${categoryId}-${index}-${item.url.split("?")[0].split("/").pop() || index}`,
    url: item.url,
    title: item.title,
    place: item.place,
    objectPosition: item.objectPosition,
    blogPostId: item.blogPostId,
    orientation: item.orientation,
  }));
}

export function serializeToShowcasePhotos(items: CuratorPhoto[]): ShowcasePhoto[] {
  return items.map((item) => {
    const res: ShowcasePhoto = {
      url: item.url,
      title: item.title || "",
    };
    if (item.place) res.place = item.place;
    if (item.objectPosition) res.objectPosition = item.objectPosition;
    if (item.blogPostId) res.blogPostId = item.blogPostId;
    if (item.orientation) res.orientation = item.orientation;
    return res;
  });
}

export function serializeToHomePhotoItems(items: CuratorPhoto[]): HomePhotoItem[] {
  return items.map((item) => {
    if (!item.objectPosition && item.objectTop === undefined) {
      return item.url;
    }
    const res: { url: string; objectPosition?: string; objectTop?: boolean } = {
      url: item.url,
    };
    if (item.objectPosition) res.objectPosition = item.objectPosition;
    if (item.objectTop !== undefined) res.objectTop = item.objectTop;
    return res;
  });
}
