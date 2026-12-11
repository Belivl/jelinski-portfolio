import { useId } from "react";
import { cn } from "@/lib/utils";
import { Power } from "lucide-react";

interface FilmstripHolderProps {
  className?: string;
  width?: number | string;
  onClose?: () => void;
  showCloseButton?: boolean;
}

const AllenBolt = ({ className }: { className?: string } = {}) => {
  const boltId = useId().replace(/:/g, "");

  return (
    <div
      className={cn(
        "relative w-8 h-8 flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)] select-none",
        className,
      )}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          {/* Outer Bevel Rim Chamfer Gradient */}
          <linearGradient
            id={`bevelGrad-${boltId}`}
            x1="16"
            y1="2"
            x2="16"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#82858d" />
            <stop offset="20%" stopColor="#4e5158" />
            <stop offset="65%" stopColor="#222327" />
            <stop offset="100%" stopColor="#0c0d0f" />
          </linearGradient>

          {/* Border Edge Bevel Highlight Stroke */}
          <linearGradient
            id={`strokeGrad-${boltId}`}
            x1="16"
            y1="2"
            x2="16"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="30%" stopColor="#d1d5db" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#373940" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.95" />
          </linearGradient>

          {/* Bolt Face Gradient */}
          <linearGradient
            id={`faceGrad-${boltId}`}
            x1="16"
            y1="6"
            x2="16"
            y2="26"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#2e3035" />
            <stop offset="50%" stopColor="#1b1c1e" />
            <stop offset="100%" stopColor="#0f1012" />
          </linearGradient>

          {/* Inner Rim Specular Bevel Line */}
          <linearGradient
            id={`innerRimGrad-${boltId}`}
            x1="16"
            y1="6"
            x2="16"
            y2="26"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
            <stop offset="40%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* 1. Outer Hexagonal Bevel Rim (Mathematically equal 14px sides) */}
        <polygon
          points="23,3.88 9,3.88 2,16 9,28.12 23,28.12 30,16"
          fill={`url(#bevelGrad-${boltId})`}
          stroke={`url(#strokeGrad-${boltId})`}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* 2. Stepped Inner Hexagonal Face (Mathematically equal 11px sides, border edge bevel step) */}
        <polygon
          points="21.5,6.47 10.5,6.47 5,16 10.5,25.53 21.5,25.53 27,16"
          fill={`url(#faceGrad-${boltId})`}
          stroke={`url(#innerRimGrad-${boltId})`}
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* 3. Hexagonal Central Drive Socket (Mathematically equal 5px sides) */}
        <polygon
          points="18.5,11.67 13.5,11.67 11,16 13.5,20.33 18.5,20.33 21,16"
          fill="#050507"
          stroke="#000000"
          strokeWidth="1"
          strokeLinejoin="round"
        />

        {/* 4. Socket Internal Facet Reflections */}
        <polyline
          points="18.5,11.67 13.5,11.67 11,16 13.5,20.33"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="0.75"
          fill="none"
        />
        <polyline
          points="13.5,20.33 18.5,20.33 21,16"
          stroke="rgba(0,0,0,0.95)"
          strokeWidth="0.75"
          fill="none"
        />
      </svg>

      {/* Anisotropic Rotating Sheen Overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 mix-blend-screen"
        style={{
          clipPath:
            "polygon(21.5px 6.47px, 10.5px 6.47px, 5px 16px, 10.5px 25.53px, 21.5px 25.53px, 27px 16px)",
          background: `
            conic-gradient(
              from 0deg,
              #000000 0deg,
              rgba(255,255,255,0.85) 45deg,
              #000000 90deg,
              #000000 180deg,
              rgba(255,255,255,0.85) 225deg,
              #000000 270deg,
              #000000 360deg
            )
          `,
        }}
      />
    </div>
  );
};

export const FilmstripHolder = ({
  className,
  width = "100%",
  onClose,
  showCloseButton,
}: FilmstripHolderProps) => {
  return (
    <div
      className={cn(
        "relative h-12 bg-neutral-900 rounded-t-lg border-x border-t border-white/10 flex items-center justify-between p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.1)]",
        className,
      )}
      style={{ width }}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-white/5 rounded-t-lg" />
      <div className="absolute bottom-0 left-0 right-0 h-[25px] bg-linear-to-b from-black to-neutral-900 translate-y-[25px] " />

      {/* Left Bolt */}
      <AllenBolt />

      {/* Integrated Close Button (for mobile) */}
      {showCloseButton && (
        <button
          onClick={onClose}
          className="relative group/close flex items-center justify-center -mt-px pointer-events-auto active:scale-95 transition-transform"
          aria-label="Close"
        >
          {/* Metallic Socket Ring */}
          <div className="absolute w-10 h-10 rounded-full bg-neutral-900 border border-white/10 shadow-[inner_0_1px_4px_rgba(0,0,0,0.8)]" />
          <div className="absolute w-10 h-10 rounded-full bg-linear-to-br from-white/10 via-transparent to-black/40 pointer-events-none" />

          {/* Power Icon with Glow */}
          <div className="relative z-10 p-2">
            <Power className="w-5 h-5 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)] group-hover/close:text-red-400 group-hover/close:drop-shadow-[0_0_12px_rgba(239,68,68,0.8)] transition-all" />
          </div>
        </button>
      )}

      {/* Center Section - if no close button, maybe a spacer */}
      {/* {!showCloseButton && (
        <div className="flex-1 mx-8 flex items-center justify-center">
          <div className="flex items-center justify-center bg-neutral-800 border-t border-t-neutral-100/20 border-b border-b-neutral-900/20 px-4 py-1 rounded-md shadow-[2px_2px_0px_rgba(0,0,0,0.3)]">
            <div className="border-b border-white/20 bg-neutral-900 px-2 py-1  flex items-center justify-center rounded-sm">
              <span className="text-black font-semibold text-[10px] uppercase tracking-widest bg-[#A28B39] px-1 py-1/2 rounded-xs shadow-[0px_0px_10px_1px_rgba(162,139,57,0.5)]">
                <GlowContent variant="danger">
                  <OctagonAlert className="w-3 h-3" />
                  Film scanning in progress <OctagonAlert className="w-3 h-3" />
                </GlowContent>
              </span>
            </div>
          </div>
        </div>
      )} */}

      {/* Right Bolt */}
      <AllenBolt />

      {/* Shadow Casting on the strip below */}
      <div className="absolute -bottom-4 left-0 right-0 h-4 bg-linear-to-b from-black/80 to-transparent pointer-events-none z-10" />
    </div>
  );
};
