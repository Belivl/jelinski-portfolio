import { useState } from "react";
import { motion } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Photo } from "@/data/photos";
import type { GalleryStyleProps } from "./types";

interface RowItem {
  photo: Photo;
  index: number;
}

export function JustifiedStyle({ photos, onPhotoClick }: GalleryStyleProps) {
  // Group photos into balanced rows: alternating 2 and 3 images
  const rows: RowItem[][] = [];
  let i = 0;
  let takeThree = false;

  while (i < photos.length) {
    const count = takeThree ? 3 : 2;
    // Don't leave a lonely 1 image at the end if we have 4 left
    const remaining = photos.length - i;
    const take = remaining === 4 ? 2 : Math.min(count, remaining);

    const chunk = photos.slice(i, i + take).map((photo, offset) => ({
      photo,
      index: i + offset,
    }));
    rows.push(chunk);
    i += take;
    takeThree = !takeThree;
  }

  return (
    <div className="flex flex-col gap-3 md:gap-5 w-full">
      {rows.map((row, rowIndex) => (
        <JustifiedRow
          key={rowIndex}
          row={row}
          onPhotoClick={onPhotoClick}
          rowIndex={rowIndex}
        />
      ))}
    </div>
  );
}

function JustifiedRow({
  row,
  onPhotoClick,
  rowIndex,
}: {
  row: RowItem[];
  onPhotoClick: (index: number) => void;
  rowIndex: number;
}) {
  const [aspectRatios, setAspectRatios] = useState<number[]>(
    new Array(row.length).fill(1.5),
  );

  const handleImageLoad = (idx: number, e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth && naturalHeight) {
      const ratio = naturalWidth / naturalHeight;
      setAspectRatios((prev) => {
        const next = [...prev];
        next[idx] = ratio;
        return next;
      });
    }
  };

  const totalRatio = aspectRatios.reduce((acc, r) => acc + r, 0) || row.length * 1.5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.35, delay: Math.min(rowIndex * 0.04, 0.25) }}
      className="flex flex-row gap-3 md:gap-5 w-full overflow-hidden"
    >
      {row.map((item, idx) => {
        const ratio = aspectRatios[idx] || 1.5;
        const widthPercent = (ratio / totalRatio) * 100;

        return (
          <div
            key={item.photo.id || item.index}
            style={{ width: `${widthPercent}%` }}
            className="group relative cursor-pointer overflow-hidden rounded-md md:rounded-lg bg-neutral-900 border border-white/5 hover:border-amber-500/40 transition-colors shadow-md"
            onClick={() => onPhotoClick(item.index)}
          >
            <SmartImage
              src={item.photo.url}
              alt={item.photo.title || ""}
              width={1400}
              onLoad={(e) => handleImageLoad(idx, e)}
              className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-103"
            />
            {/* Subtle Title Badge on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 pointer-events-none">
              {item.photo.title && (
                <p className="text-white text-xs font-medium truncate">
                  {item.photo.title}
                </p>
              )}
              {item.photo.place && (
                <p className="text-amber-400/90 text-[10px] truncate">
                  {item.photo.place}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}
