import type { ReactNode } from "react";
import { motion } from "motion/react";
import { MapPin, Calendar, Camera } from "lucide-react";
import { GlowContent } from "./GlowContent";
import { GlassScreen } from "./GlassScreen";

interface RetroDisplayProps {
  title?: string;
  place?: string;
  date?: string;
  camera?: string;
  currentIndex?: number;
  totalPhotos?: number;
  className?: string;
  /** Extra line under the metadata row (e.g. model credits). */
  footer?: ReactNode;
}

export function RetroDisplay({
  title,
  place,
  date,
  camera,
  // currentIndex,
  // totalPhotos,
  className,
  footer,
}: RetroDisplayProps) {
  return (
    <GlassScreen className={className} softOnMobile>
      {/* Content */}
      <div className="relative z-0 flex flex-col  gap-1  text-amber-100 justify-between w-full min-w-0 sm:min-w-[36ch]">
        <div className="flex items-center justify-between gap-3 mr-1 min-w-0">
          <GlowContent
            blurAmount="blur-sm"
            glowOpacity="opacity-40"
            variant="amber"
          >
            <motion.h2
              key={title}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lg md:text-xl font-bold uppercase ml-0.5 tracking-wider truncate drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]"
            >
              {title || "NO DATA"}
            </motion.h2>
          </GlowContent>

          {/* {typeof currentIndex === "number" &&
            typeof totalPhotos === "number" &&
            totalPhotos > 0 && (
              <span className="text-xs md:text-sm font-bold text-emerald-100  tracking-widest px-2 py-0.5 rounded   whitespace-nowrap">
                <GlowContent blurAmount="blur-xs" glowOpacity="opacity-40">
                  {currentIndex + 1}/{totalPhotos}
                </GlowContent>
              </span>
            )} */}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap gap-x-4 gap-y-1 items-center text-xs md:text-sm text-amber-100/70 mx-0.5 min-w-0">
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <GlowContent
              blurAmount="blur-sm"
              glowOpacity="opacity-30"
              variant="amber"
            >
              <Calendar className="w-3 h-3" />
            </GlowContent>
            {date || "---"}
          </span>
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <GlowContent
              blurAmount="blur-sm"
              glowOpacity="opacity-30"
              variant="amber"
            >
              <MapPin className="w-3 h-3" />
            </GlowContent>
            {place || "---"}
          </span>
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            <GlowContent
              blurAmount="blur-sm"
              glowOpacity="opacity-30"
              variant="amber"
            >
              <Camera className="w-3 h-3" />
            </GlowContent>
            {camera || "---"}
          </span>
        </div>
        {footer}
      </div>
    </GlassScreen>
  );
}
