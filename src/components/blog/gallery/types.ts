import type { Photo } from "@/data/photos";

export type BlogGalleryStyleType =
  | "masonry"
  | "editorial"
  | "justified"
  | "polaroid"
  | "grid";

export interface GalleryStyleProps {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
  title?: string;
}
