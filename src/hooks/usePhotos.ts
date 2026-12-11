import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { photoData, type Photo } from "@/data/photos";

const fallbackPhotos = photoData.map((p, idx) => ({
  ...p,
  id: p.id || `static-photo-${idx}-${p.url.split("/").pop() || idx}`,
}));

/**
 * Hook to get all photos.
 * Uses Convex database query with fallback to static photoData.
 */
export function useAllPhotos() {
  const photos = useQuery(api.photos.getAllPhotos);

  return useMemo(() => {
    if (!photos || photos.length === 0) return fallbackPhotos;

    // Map _id to id for frontend compatibility
    return photos.map((p) => ({
      ...p,
      id: p._id,
      // Cast category to compatibility type to silence error
      category: p.category as Photo["category"],
    })) as Photo[];
  }, [photos]);
}

export function useAllPhotosWithLoading() {
  const photos = useQuery(api.photos.getAllPhotos);

  const mappedPhotos = useMemo(() => {
    if (!photos || photos.length === 0) return fallbackPhotos;

    return photos.map((p) => ({
      ...p,
      id: p._id,
      category: p.category as Photo["category"],
    })) as Photo[];
  }, [photos]);

  return {
    photos: mappedPhotos,
    isLoading: photos === undefined && mappedPhotos.length === 0,
  };
}

/**
 * Hook to get a single photo by ID
 */
export function usePhoto(id: string) {
  return useQuery(api.photos.getPhoto, { id: id as Id<"photos"> });
}
