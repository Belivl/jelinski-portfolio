import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { SmartImage } from "@/components/ui/SmartImage";
import { probeUrl } from "@/hooks/useImageAspectRatios";
import { ArrowDownRight, MapPin } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { Button } from "../ui/button";

// In-memory cache for detected image aspect ratios (naturalWidth / naturalHeight)
const ratioCache = new Map<string, number>();

export interface PolaroidCardProps {
  /** Leave empty for a blank, unexposed frame. */
  url?: string;
  title: string;
  place?: string;
  objectPosition?: string;
  blogPostId?: string;
  index?: number;
  orientation?: "portrait" | "landscape";
  /** Show the chin with the title and place; off leaves a plain blank chin. Default true. */
  showCaption?: boolean;
  /** Load the photo eagerly at high priority. Only for a card that is the page's LCP image. */
  priority?: boolean;
  /** Fill the parent's width (photo keeps its ratio) instead of the fixed polaroid sizes. For grids. */
  fluid?: boolean;
}

export function PolaroidCard({
  url = "",
  title,
  place,
  objectPosition,
  priority = false,
  blogPostId,
  index = 0,
  orientation,
  showCaption = true,
  fluid = false,
}: PolaroidCardProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [numericRatio, setNumericRatio] = useState<number | null>(() => {
    return ratioCache.get(url) ?? null;
  });

  const isLandscape =
    numericRatio !== null ? numericRatio > 1 : orientation === "landscape";

  const effectiveAspectRatio = numericRatio ?? (isLandscape ? 3 / 2 : 2 / 3);

  // Preload and detect exact image aspect ratio dynamically
  useEffect(() => {
    if (!url) return;
    if (ratioCache.has(url)) {
      setNumericRatio(ratioCache.get(url)!);
      return;
    }

    // A 32px thumbnail is enough for the ratio; probing the original downloaded every
    // full-size photo on mount, ahead of the lazy-loaded <img>.
    const img = new Image();
    img.src = probeUrl(url);
    const onDone = () => {
      if (img.naturalWidth && img.naturalHeight) {
        const ratio = img.naturalWidth / img.naturalHeight;
        ratioCache.set(url, ratio);
        setNumericRatio(ratio);
      }
    };

    if (img.complete && img.naturalWidth) {
      onDone();
    } else {
      img.onload = onDone;
    }
  }, [url]);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth && img.naturalHeight) {
      const ratio = img.naturalWidth / img.naturalHeight;
      ratioCache.set(url, ratio);
      setNumericRatio(ratio);
    }
  };

  const handlePointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const nx = Math.max(0, Math.min(1, x / rect.width));
    const ny = Math.max(0, Math.min(1, y / rect.height));

    el.style.setProperty("--x", `${nx * 100}%`);
    el.style.setProperty("--y", `${ny * 100}%`);
    el.style.setProperty("--shine-x", `${(1 - nx) * 100}%`);
    el.style.setProperty("--shine-y", `${(1 - ny) * 100}%`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`group/polaroid relative select-none pointer-events-auto transition-all duration-300 bg-[#faf9f6] text-neutral-900 rounded-lg shadow-[0_20px_40px_-10px_rgba(0,0,0,0.65),0_6px_16px_-4px_rgba(0,0,0,0.35)] hover:shadow-[0_26px_50px_-10px_rgba(0,0,0,0.75),0_10px_24px_-4px_rgba(0,0,0,0.45)] border border-black/8 flex flex-col h-fit overflow-hidden ${
        fluid ? "w-full p-2 sm:p-3" : "w-fit p-2.5 sm:p-3 max-w-[calc(100vw-36px)]"
      }`}
    >
      {/* Authentic Polaroid Photo Aperture — hugs exact photo aspect ratio for equal top/left/right padding */}
      <div
        style={{ aspectRatio: effectiveAspectRatio }}
        className={`relative z-10 overflow-clip rounded-[4px] bg-neutral-200/60 shadow-[inset_0_1px_3px_rgba(0,0,0,0.12)] border border-black/10 ${
          fluid
            ? "w-full"
            : isLandscape
            ? "w-[285px] sm:w-[355px] md:w-[405px] max-w-[calc(100vw-60px)]"
            : "h-[285px] sm:h-[330px] md:h-[365px]"
        }`}
      >
        {/* Base subtle photographic paper sheen */}
        <div className="absolute inset-0 bg-linear-to-tr from-black/5 via-transparent to-white/25 pointer-events-none z-10" />

        {/* Real-Photo Glossy Shine Reflection Band (reacts to pointer interaction) */}
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover/polaroid:opacity-10 transition-opacity duration-300 z-20"
          style={{
            background:
              "linear-gradient(115deg, transparent 20%, rgba(255, 255, 255, 0.06) 36%, rgba(255, 255, 255, 0.48) 49%, rgba(255, 255, 255, 0.58) 51%, rgba(255, 255, 255, 0.08) 64%, transparent 80%)",
            backgroundSize: "240% 240%",
            backgroundPosition: "var(--shine-x, 50%) var(--shine-y, 50%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Cursor-Tracked Photo Light Spotlight */}
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover/polaroid:opacity-50 transition-opacity duration-300 z-20"
          style={{
            background:
              "radial-gradient(circle 220px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.42), rgba(255, 255, 255, 0.12) 45%, transparent 75%)",
            mixBlendMode: "soft-light",
          }}
        />

        {url ? (
          <SmartImage
            src={url}
            alt={title || "Polaroid photo"}
            objectPosition={objectPosition || "center"}
            onLoad={handleImageLoad}
            priority={priority}
            className="w-full h-full object-cover transition-all duration-300"
          />
        ) : (
          <div
            aria-hidden="true"
            className="size-full bg-linear-to-br from-[#2b2e35] via-[#1c1e23] to-[#121317]"
          />
        )}
      </div>

      {/* Polaroid Bottom Chin - constrained to photo aperture width */}
      {!showCaption ? (
        <div aria-hidden="true" className="h-10 sm:h-12 shrink-0" />
      ) : (
        <div className="relative z-10 w-0 min-w-full pt-2 sm:pt-2.5 px-0.5 flex items-center justify-between gap-2 shrink-0 min-h-10">
          <div className="min-w-0 flex-1">
            <h4 className="font-sans font-semibold text-neutral-900 text-xs sm:text-sm tracking-tight truncate">
              {title || t.featured.defaultFrameTitle}
            </h4>
            {place && (
              <div className="flex items-center gap-0.5 text-[8px] sm:text-[10px] font-sans font-medium uppercase tracking-wider truncate">
                <MapPin className="w-2 h-2 shrink-0 fill-neutral-300" />
                <span className="truncate text-neutral-500">{place}</span>
              </div>
            )}
          </div>

          {/* Compact Arrow Icon Link on Chin */}
          {blogPostId ? (
            <Button
              variant="ghost"
              size="icon"
              onPointerDownCapture={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/blog/${blogPostId}`);
              }}
              aria-label={t.featured.storyTooltip}
              title={t.featured.storyTooltip}
              className="shrink-0 w-7 h-7 rounded-md bg-transparent border border-neutral-200/90 text-neutral-700 hover:bg-neutral-200 hover:border-neutral-300 hover:text-neutral-950 transition-colors shadow-2xs active:scale-95 cursor-pointer z-30"
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <span className="text-[10px] text-neutral-400 select-none tracking-widest shrink-0">
              #{String(index + 1).padStart(2, "0")}
            </span>
          )}
        </div>
      )}

      {/* Whole-Card Hover Light Overlay on Polaroid Frame */}
      <div
        className="absolute inset-0 rounded-lg pointer-events-none opacity-0 group-hover/polaroid:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            "radial-gradient(circle 280px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.35), rgba(255, 248, 230, 0.1) 45%, transparent 75%)",
        }}
      />
    </div>
  );
}
