import type { Photo } from "@/data/photos";

export interface GalleryStyleProps {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
  title?: string;
}
