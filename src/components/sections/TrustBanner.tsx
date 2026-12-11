import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { Zap, Award, Star, ShieldCheck, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

interface TrustItem {
  id: string;
  icon: LucideIcon;
  title: string;
  subtitle: string;
}

// Light mode: a white film strip with dark text; dark mode keeps the black strip.
// Sprocket hole spacing: 1 hole per ~40px
const HOLES_PER_SEGMENT = 36;
const SPROCKET_ARRAY = Array.from(
  { length: HOLES_PER_SEGMENT * 3 },
  (_, i) => i,
);

export function TrustBanner() {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [isPaused, setIsPaused] = useState(false);

  const trustItems: TrustItem[] = [
    {
      id: "speed",
      icon: Zap,
      title: t.trustBanner.speedTitle,
      subtitle: t.trustBanner.speedSub,
    },
    {
      id: "experience",
      icon: Award,
      title: t.trustBanner.experienceTitle,
      subtitle: t.trustBanner.experienceSub,
    },
    {
      id: "satisfaction",
      icon: Star,
      title: t.trustBanner.satisfactionTitle,
      subtitle: t.trustBanner.satisfactionSub,
    },
    {
      id: "pricing",
      icon: ShieldCheck,
      title: t.trustBanner.pricingTitle,
      subtitle: t.trustBanner.pricingSub,
    },
  ];

  // Repeat items 3 times for seamless infinite loop across all resolutions
  const repeatedItems = [...trustItems, ...trustItems, ...trustItems];

  return (
    <div
      id="trust-banner"
      className="rotate-0 -translate-y-12 relative z-20 overflow-hidden py-3"
    >
      {/* Seamless CSS keyframe for continuous scrolling with native animation-play-state pause */}
      <style>{`
        @keyframes continuous-filmstrip {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-33.333333%, 0, 0);
          }
        }
        .filmstrip-track {
          animation: continuous-filmstrip 44s linear infinite;
          will-change: transform;
        }
        .filmstrip-wrapper:hover .filmstrip-track {
          animation-play-state: paused;
        }
      `}</style>

      {/* Outer filmstrip wrapper */}
      <div
        className="w-full relative overflow-hidden filmstrip-wrapper"
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {shouldReduceMotion ? (
          // Static fallback when reduced motion is preferred
          <div className="w-full flex flex-col">
            {/* Top continuous film sprocket row */}
            <div className="h-9 w-full bg-white dark:bg-black flex justify-between items-end px-1 overflow-hidden shrink-0">
              {Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-5 bg-neutral-200 dark:bg-neutral-900/40 rounded-[4px] mx-1 mb-2 border-b-2 border-black/10 dark:border-white/10 shrink-0"
                />
              ))}
            </div>

            {/* Middle trust cards section */}
            <div className="py-4 bg-white dark:bg-neutral-950 border-y border-black/5 dark:border-white/5">
              <div className="container mx-auto px-6 max-w-7xl">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                  {trustItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="relative p-3 rounded-xl flex items-center gap-4 group transition-colors cursor-default border-b sm:border-b-0 sm:border-r border-black/10 dark:border-white/10 last:border-none"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-neutral-500/10 border border-neutral-500/30 flex items-center justify-center shrink-0 text-neutral-500 dark:text-neutral-400 group-hover:scale-105 group-hover:bg-neutral-500/20 group-hover:border-neutral-500 transition-all duration-300 shadow-md">
                          <Icon className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                            {item.title}
                          </h4>
                          <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 leading-snug">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom continuous film sprocket row */}
            <div className="h-9 w-full bg-white dark:bg-black flex justify-between items-end px-1 overflow-hidden shrink-0">
              {Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className="w-4 h-5 bg-neutral-200 dark:bg-neutral-900/40 rounded-[4px] mx-1 mb-2 border-b-2 border-black/10 dark:border-white/10 shrink-0"
                />
              ))}
            </div>
          </div>
        ) : (
          // One unified, moving continuous filmstrip with native pause/resume
          <div
            className="flex flex-col w-max filmstrip-track"
            style={{
              animationPlayState: isPaused ? "paused" : undefined,
            }}
          >
            {/* Top continuous perforated film track */}
            <div className="h-9 w-full bg-white dark:bg-black flex items-end px-1 overflow-hidden shrink-0">
              {SPROCKET_ARRAY.map((i) => (
                <div
                  key={i}
                  className="w-4 h-5 bg-neutral-200 dark:bg-neutral-900/50 rounded-[4px] mx-2.5 mb-2 border-b-2 border-black/10 dark:border-white/10 shrink-0"
                />
              ))}
            </div>

            {/* Middle continuous ribbon of trust cards with low-opacity dividers */}
            <div className="py-4 bg-white/80 dark:bg-neutral-950/80 border-y border-black/5 dark:border-white/5 backdrop-blur-xl flex items-center px-4">
              {repeatedItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={`${item.id}-${index}`}
                    className="flex items-center shrink-0"
                  >
                    <div className="w-[280px] sm:w-[320px] md:w-[340px] p-3 rounded-xl flex items-center gap-4 group transition-colors cursor-default hover:bg-black/[0.03] dark:hover:bg-white/[0.03]">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-neutral-500 dark:text-neutral-400 group-hover:scale-105 transition-all duration-300 shadow-md">
                        <Icon className="w-10 h-10" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors truncate">
                          {item.title}
                        </h4>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 leading-snug line-clamp-2">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Low-opacity separator between trust cards */}
                    <div className="w-px h-8 sm:h-10 bg-black/10 dark:bg-white/10 mx-3 sm:mx-4 shrink-0" />
                  </div>
                );
              })}
            </div>

            {/* Bottom continuous perforated film track */}
            <div className="h-9 w-full bg-white dark:bg-black flex items-end px-1 overflow-hidden shrink-0">
              {SPROCKET_ARRAY.map((i) => (
                <div
                  key={i}
                  className="w-4 h-5 bg-neutral-200 dark:bg-neutral-900/50 rounded-[4px] mx-2.5 mb-2 border-b-2 border-black/10 dark:border-white/10 shrink-0"
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
