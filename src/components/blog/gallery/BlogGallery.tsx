import type { Photo } from "@/data/photos";
import { MasonryStyle } from "./MasonryStyle";
import { useLanguage } from "@/lib/LanguageContext";
import type { translations } from "@/lib/translations";

type BlogStrings = (typeof translations)["en"]["blog"];

/** "1 frame / 5 frames", "1 kadr / 3 kadry / 5 kadrów": Polish plural rules work for English too. */
function frameCountLabel(count: number, t: BlogStrings) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    count === 1
      ? t.frameOne
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? t.frameFew
        : t.frameMany;
  return `${count} ${word}`;
}

interface BlogGalleryProps {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
  title?: string;
}

/** Story gallery: heading with the photo count, then the masonry grid. */
export function BlogGallery({ photos, onPhotoClick, title }: BlogGalleryProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 my-8 py-5">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
          {t.blog.gallery}
        </h2>
        <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-[5px] border shrink-0 transition-colors bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10 text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300">
          {frameCountLabel(photos.length, t.blog)}
        </span>
      </div>

      <MasonryStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
    </div>
  );
}
