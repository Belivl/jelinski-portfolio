import {
  HandCoins,
  CloudSunRain,
  Shirt,
  MapPin,
  Images,
  ImageDown,
  ShieldCheck,
  Printer,
  Presentation,
  type LucideIcon,
} from "lucide-react";
import { StickerPeel } from "@/components/StickerPeel";

interface LucideStickerIconProps {
  icon: LucideIcon;
  color: string;
  size?: number;
  rotate?: number;
  className?: string;
}

function LucideStickerIcon({
  icon: Icon,
  color,
  size = 56,
  rotate = -6,
  className = "",
}: LucideStickerIconProps) {
  return (
    <div
      className={`relative w-20 sm:w-24 h-20 sm:h-24 flex items-center justify-center select-none transition-transform duration-300 hover:scale-110 active:scale-95 cursor-pointer ${className}`}
      style={{
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {/* 1. Subtle grey shadow lip indicating edge curvature & vinyl thickness */}
      <Icon
        size={size}
        stroke="#94a3b8"
        strokeWidth={11}
        fill="#94a3b8"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="absolute pointer-events-none translate-y-0.5 opacity-80 drop-shadow-[0_5px_12px_rgba(0,0,0,0.55)]"
        style={{ overflow: "visible" }}
      />
      {/* 2. White vinyl sticker body with offset border */}
      <Icon
        size={size}
        stroke="white"
        strokeWidth={10}
        fill="white"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="absolute pointer-events-none"
        style={{ overflow: "visible" }}
      />
      {/* 3. Colored Lucide icon on top, centered */}
      <Icon
        size={size}
        color={color}
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
        className="relative drop-shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
        style={{ overflow: "visible" }}
      />
    </div>
  );
}

type AnswerStickerConfig =
  | {
      type: "icon";
      icon: LucideIcon;
      color: string;
      rotate?: number;
      size?: number;
    }
  | {
      type: "dual";
      stickers: Array<{
        imageSrc: string;
        width: number;
        rotate: number;
        peelDirection: number;
      }>;
    }
  | {
      type: "image";
      imageSrc: string;
      width: number;
      rotate: number;
      peelDirection: number;
    };

const ANSWER_STICKERS: Record<string, AnswerStickerConfig> = {
  // 1. HandCoins icon for booking deposit
  "booking-deposit": {
    type: "icon",
    icon: HandCoins,
    color: "#5CC94D",
    rotate: -6,
    size: 56,
  },
  // 2. Weather & rain rescheduling
  "reschedule-weather": {
    type: "icon",
    icon: CloudSunRain,
    color: "#38bdf8",
    rotate: 8,
    size: 56,
  },
  // 3. Wardrobe & styling prep
  "wardrobe-prep": {
    type: "icon",
    icon: Shirt,
    color: "#fb7185",
    rotate: -8,
    size: 56,
  },
  // 4. Tricity shooting locations
  "locations-tricity": {
    type: "icon",
    icon: MapPin,
    color: "#fb923c",
    rotate: 10,
    size: 56,
  },
  // 5. Curated gallery delivery turnaround
  "delivery-turnaround": {
    type: "icon",
    icon: Images,
    color: "#a78bfa",
    rotate: -7,
    size: 56,
  },
  // 6. RAW uncompressed files vs color-graded edits
  "raw-files": {
    type: "icon",
    icon: ImageDown,
    color: "#f59e0b",
    rotate: 6,
    size: 56,
  },
  // 7. Commercial rights & licensing
  "commercial-rights": {
    type: "icon",
    icon: ShieldCheck,
    color: "#eab308",
    rotate: -9,
    size: 56,
  },
  // 8. Mobile studio backdrop & setup
  "mobile-studio-setup": {
    type: "icon",
    icon: Presentation,
    color: "#ec4899",
    rotate: -5,
    size: 56,
  },
  // 9. Instant on-site printing service
  "instant-printing-service": {
    type: "icon",
    icon: Printer,
    color: "#06b6d4",
    rotate: -6,
    size: 56,
  },
};

export function AnswerSticker({ faqId }: { faqId: string }) {
  const config = ANSWER_STICKERS[faqId];
  if (!config) return null;

  if (config.type === "icon") {
    return (
      <LucideStickerIcon
        icon={config.icon}
        color={config.color}
        size={config.size ?? 56}
        rotate={config.rotate ?? -6}
      />
    );
  }

  if (config.type === "dual" && config.stickers) {
    return (
      <div className="flex items-center justify-center gap-3 relative py-1">
        {config.stickers.map((stk, idx) => (
          <div
            key={idx}
            className="relative w-20 sm:w-22 h-22 flex items-center justify-center"
          >
            <StickerPeel
              imageSrc={stk.imageSrc}
              width={stk.width}
              rotate={stk.rotate}
              peelDirection={stk.peelDirection}
              peelBackHoverPct={25}
              draggable={true}
              bounds={false}
              style={{ position: "relative" }}
              className="select-none"
            />
          </div>
        ))}
      </div>
    );
  }

  if (config.type === "image") {
    return (
      <div className="relative w-22 sm:w-26 h-22 sm:h-26 flex items-center justify-center py-1">
        <StickerPeel
          imageSrc={config.imageSrc}
          width={config.width}
          rotate={config.rotate}
          peelDirection={config.peelDirection}
          peelBackHoverPct={26}
          draggable={true}
          bounds={false}
          style={{ position: "relative" }}
          className="select-none"
        />
      </div>
    );
  }

  return null;
}
