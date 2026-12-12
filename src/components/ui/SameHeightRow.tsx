import { SmartImage } from "@/components/ui/SmartImage";
import React, { useState } from "react";
import { getViewTransitionName } from "@/lib/utils";
import { motion } from "motion/react";

interface ImageProps {
  src: string;
  alt: string;
}

interface SameHeightRowProps {
  images: ImageProps[];
  /** px, or any CSS length (e.g. "var(--gallery-gap)") so the gap can change per breakpoint */
  gap?: number | string;
  roundEvery?: boolean;
  className?: string;
}

export const SameHeightRow: React.FC<
  SameHeightRowProps & { onImageClick?: (index: number) => void }
> = ({
  images: rawImages,
  gap = 0,
  roundEvery = false,
  className = "",
  onImageClick,
}) => {
  const images = rawImages.filter((img) => !!img.src);
  const gapCss = typeof gap === "number" ? `${gap}px` : gap;
  const [ratios, setRatios] = useState<number[]>(
    new Array(images.length).fill(0),
  );

  const handleImageLoad = (
    index: number,
    event: React.SyntheticEvent<HTMLImageElement>,
  ) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    const ratio = naturalWidth / naturalHeight;
    setRatios((prev) => {
      const newRatios = [...prev];
      newRatios[index] = ratio;
      return newRatios;
    });
  };

  const allLoaded = ratios.every((r) => r > 0);
  const totalRatio = ratios.reduce((a, b) => a + b, 0);

  return (
    <div
      className={`flex flex-row w-full ${
        roundEvery ? "" : "overflow-hidden"
      } ${className}`}
      style={{ gap: gapCss }}
    >
      {images.map((img, index) => {
        // Mobile: 100% width. Desktop: Calculated percentage
        const widthPercentage = allLoaded
          ? `calc((100% - ${images.length - 1} * ${gapCss}) * ${
              ratios[index] / totalRatio
            })`
          : `${100 / images.length}%`;

        return (
          <motion.div
            key={index}
            layoutId={`lightbox-img-${img.src}`}
            className={` w-(--width) ${onImageClick ? "cursor-pointer" : ""}`}
            style={
              {
                "--width": widthPercentage,
              } as React.CSSProperties
            }
            onClick={() => onImageClick?.(index)}
          >
            <SmartImage
              src={img.src}
              alt={img.alt}
              onLoad={(e) => handleImageLoad(index, e)}
              style={{
                borderRadius: roundEvery ? "0.5rem" : "0",
                viewTransitionName: getViewTransitionName(img.src),
              }}
              className={`transition-all duration-500 ease-in-out h-auto w-full shadow-xl ${
                roundEvery
                  ? "border-neutral-300 dark:border-neutral-800 border"
                  : ""
              } `}
            />
          </motion.div>
        );
      })}
    </div>
  );
};
