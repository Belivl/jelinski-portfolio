import { useCallback, useMemo } from "react";
import { useAllPhotos } from "@/hooks/usePhotos";
import { useLanguage } from "@/lib/LanguageContext";
import type { Photo } from "@/data/photos";

export interface PhotoRef {
  url: string;
  title?: string;
  place?: string;
  blogPostId?: string;
  objectPosition?: string;
}

const getNested = (obj: unknown, path: string): string | undefined =>
  path.split(".").reduce<unknown>(
    (prev, key) => (prev && typeof prev === "object" ? (prev as Record<string, unknown>)[key] : undefined),
    obj,
  ) as string | undefined;

/**
 * Resolve a hard-coded photo reference to its live metadata from the photo database:
 * title and place (translated when the photo has translation keys), its story link and
 * crop position. Photos are matched by URL, URL without query, filename, or file stem,
 * so references survive re-uploads that only change the ImageKit suffix.
 */
export function usePhotoMetadata() {
  const { t } = useLanguage();
  const dbPhotos = useAllPhotos();

  const index = useMemo(() => {
    const byUrl = new Map<string, Photo>();
    const byFilename = new Map<string, Photo>();
    const byStem = new Map<string, Photo>();
    for (const p of dbPhotos) {
      if (!p.url) continue;
      const clean = p.url.split("?")[0];
      byUrl.set(p.url, p);
      byUrl.set(clean, p);
      const filename = clean.split("/").pop();
      if (filename) {
        byFilename.set(filename, p);
        const stem = filename.split("_")[0];
        if (stem && stem.length > 3) byStem.set(stem, p);
      }
    }
    return { byUrl, byFilename, byStem };
  }, [dbPhotos]);

  return useCallback(
    (ref: PhotoRef) => {
      const clean = ref.url.split("?")[0];
      const filename = clean.split("/").pop();
      const stem = filename?.split("_")[0];
      const db =
        index.byUrl.get(ref.url) ||
        index.byUrl.get(clean) ||
        (filename ? index.byFilename.get(filename) : undefined) ||
        (stem && stem.length > 3 ? index.byStem.get(stem) : undefined);

      const key = db?.titleKey || db?.blogPostId || ref.blogPostId || "";
      const translated =
        (key && (t.data?.photos as Record<string, { title?: string; place?: string }> | undefined)?.[key]) || {};

      return {
        title: (db?.titleKey && getNested(t, db.titleKey)) || translated.title || db?.title || ref.title || "",
        place: (db?.placeKey && getNested(t, db.placeKey)) || translated.place || db?.place || ref.place || "",
        blogPostId: db?.blogPostId || ref.blogPostId,
        objectPosition: ref.objectPosition || db?.objectPosition || "50% 50%",
      };
    },
    [index, t],
  );
}
