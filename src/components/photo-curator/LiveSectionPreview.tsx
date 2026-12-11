import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SmartImage } from "@/components/ui/SmartImage";
import { SakuraRain2 } from "@/components/ui/SakuraRain2";
import {
  Smartphone,
  Tablet,
  Monitor,
  Maximize2,
  Minimize2,
  Grid,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Play,
  Pause,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PostageStamp } from "@/components/ui/PostageStamp";
import { PolaroidCard } from "@/components/gallery/PolaroidCard";
import type { CuratorPhoto, PreviewMode, DeviceFrame } from "./types";

interface LiveSectionPreviewProps {
  photo: CuratorPhoto | null;
  currentIndex: number;
  totalCount: number;
  onNext: () => void;
  onPrev: () => void;
  previewMode: PreviewMode;
  onSetPreviewMode: (mode: PreviewMode) => void;
}

export function LiveSectionPreview({
  photo,
  currentIndex,
  totalCount,
  onNext,
  onPrev,
  previewMode,
  onSetPreviewMode,
}: LiveSectionPreviewProps) {
  const [device, setDevice] = useState<DeviceFrame>("desktop");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showCrosshairs, setShowCrosshairs] = useState(true);
  const [showUIOverlay, setShowUIOverlay] = useState(true);
  const [isKenBurnsActive, setIsKenBurnsActive] = useState(true);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      } else if (e.key === "ArrowLeft") {
        onPrev();
      } else if (e.key === "ArrowRight") {
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, onNext, onPrev]);

  if (!photo) {
    return (
      <div className="flex-1 flex items-center justify-center bg-neutral-950 text-neutral-500 text-sm">
        No photo selected
      </div>
    );
  }

  const currentUrl = photo.url;
  const currentObjectPosition = photo.objectPosition || "50% 50%";
  const currentObjectTop = photo.objectTop;

  // Render the inner simulation content
  const renderSimulationContent = () => {
    switch (previewMode) {
      case "hero":
        return (
          <div className="relative w-full h-full overflow-hidden bg-neutral-950 flex flex-col justify-between select-none">
            {/* Background Image with Ken Burns */}
            <AnimatePresence mode="sync">
              <motion.div
                key={`${currentUrl}-${currentObjectPosition}`}
                initial={{ opacity: 0, scale: isKenBurnsActive ? 1.06 : 1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: [0.25, 0.1, 0.25, 1.0] }}
                className="absolute inset-0 w-full h-full"
              >
                <SmartImage
                  src={currentUrl}
                  alt="Hero Preview"
                  objectPosition={currentObjectPosition}
                  objectTop={currentObjectTop}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatePresence>

            {/* Gradient Scrims */}
            {showUIOverlay && (
              <>
                <div className="hidden md:block absolute inset-0 z-10 bg-linear-to-r from-neutral-950/90 via-neutral-950/65 to-neutral-950/20 pointer-events-none" />
                <div className="md:hidden absolute inset-0 z-10 bg-linear-to-t from-neutral-950/95 via-neutral-950/70 to-neutral-950/40 pointer-events-none" />
                <div className="absolute inset-0 z-10 shadow-[inset_0_0_120px_rgba(0,0,0,0.8)] pointer-events-none" />
                <SakuraRain2 />

                {/* Simulated Hero Typography Overlay */}
                <div className="relative z-20 p-6 md:p-12 my-auto max-w-2xl pointer-events-none">
                  <div className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white uppercase mb-3">
                    <span className="font-script1 capitalize drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                      Michal Jelinski
                    </span>
                    <div className="text-amber-400 font-script1 lowercase text-2xl md:text-4xl mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                      photographer & visual artist
                    </div>
                  </div>
                  <p className="text-neutral-300 text-xs sm:text-sm max-w-md drop-shadow">
                    Capturing automotive soul, timeless portraits, and atmospheric landscape stories.
                  </p>
                </div>
              </>
            )}
          </div>
        );

      case "featured":
        return (
          <div className="relative w-full h-full overflow-hidden bg-neutral-900 flex items-center justify-center p-6 select-none">
            <PolaroidCard
              url={currentUrl}
              title={photo.title || ""}
              place={photo.place}
              objectPosition={currentObjectPosition}
              blogPostId={photo.blogPostId}
              orientation={photo.orientation}
              index={currentIndex}
            />
          </div>
        );

      case "cta":
        return (
          <div className="relative w-full h-full overflow-hidden bg-neutral-950 flex flex-col justify-center select-none py-12">
            {/* Tilted Marquee Background */}
            <div className="flex flex-col gap-4 -rotate-3 scale-110 pointer-events-none opacity-50">
              <div className="flex flex-col bg-black/90 border-y border-white/10 shadow-2xl overflow-hidden">
                {/* Seamless Continuous Top Sprockets */}
                <div className="h-5 w-full bg-black flex items-center gap-2 px-2 overflow-hidden shrink-0 border-b border-white/10">
                  {Array.from({ length: 50 }).map((_, spIdx) => (
                    <div
                      key={`cta-sim-top-${spIdx}`}
                      className="w-3 h-3.5 bg-white/15 rounded-[2px] border-b border-white/20 shrink-0"
                    />
                  ))}
                </div>

                {/* Photos Strip */}
                <div className="flex items-center gap-3 px-3 py-1.5 bg-[#0a0a0c]">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-32 md:h-44 aspect-4/3 overflow-hidden relative shrink-0 rounded-xs border border-white/10 bg-neutral-950"
                    >
                      <SmartImage
                        src={currentUrl}
                        alt=""
                        objectPosition={currentObjectPosition}
                        objectTop={currentObjectTop}
                        className="w-full h-full object-cover grayscale"
                      />
                      <div className="absolute bottom-1 right-2 z-10 font-sato text-[8px] font-bold text-amber-400/60 pointer-events-none uppercase tracking-widest bg-black/40 px-1 rounded-xs">
                        ▶ {i}A
                      </div>
                    </div>
                  ))}
                </div>

                {/* Seamless Continuous Bottom Sprockets */}
                <div className="h-5 w-full bg-black flex items-center gap-2 px-2 overflow-hidden shrink-0 border-t border-white/10">
                  {Array.from({ length: 50 }).map((_, spIdx) => (
                    <div
                      key={`cta-sim-bot-${spIdx}`}
                      className="w-3 h-3.5 bg-white/15 rounded-[2px] border-b border-white/20 shrink-0"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Dark Scrim */}
            <div className="absolute inset-0 bg-linear-to-b from-neutral-950 via-neutral-950/50 to-neutral-950 pointer-events-none" />

            {/* Overlay Headline */}
            {showUIOverlay && (
              <div className="relative z-10 text-center px-4 max-w-xl mx-auto">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-2">
                  Let's Create <br />
                  <span className="text-amber-500 font-script1 lowercase">
                    something timeless
                  </span>
                </h2>
                <p className="text-xs md:text-sm text-neutral-400">
                  Available for editorial, automotive, and creative commissions worldwide.
                </p>
              </div>
            )}
          </div>
        );

      case "stories":
        return (
          <div className="relative w-full h-full overflow-hidden bg-neutral-950 flex items-center justify-center p-6 select-none">
            {/* Realistic Postcard Card Mockup */}
            <div className="relative w-full max-w-lg aspect-video rounded-md dark:bg-neutral-100 bg-neutral-800 p-2 pb-0 md:p-3 md:pb-0 shadow-2xl flex flex-col text-neutral-700">
              {/* Postcard Stamp */}
              <div className="absolute top-2 right-2 z-30 transform rotate-4">
                <PostageStamp category="travel" size="sm" />
              </div>

              {/* Photo Area */}
              <div className="rounded-sm overflow-hidden border border-neutral-700/80 relative flex-1">
                <h2 className="text-xl sm:text-2xl md:text-3xl text-center z-10 text-white text-shadow-[0_2px_4px_rgba(0,0,0,0.6)] opacity-95 absolute inset-0 flex items-center justify-center font-script1 leading-tight text-balance">
                  {photo?.title || "Visual Journey"}
                </h2>
                <div className="absolute inset-0 bg-black/20 z-10 pointer-events-none" />
                <SmartImage
                  src={currentUrl}
                  alt={photo?.title || "Story Cover Preview"}
                  objectPosition={currentObjectPosition}
                  objectTop={currentObjectTop}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Postcard Footer */}
              <div className="flex flex-row justify-between items-center w-full py-1.5 px-1 text-neutral-200">
                <span className="text-[10px] md:text-xs font-sato text-neutral-400">2026-08-23 • Gdansk</span>
                <span className="text-[10px] md:text-xs font-bold text-amber-500 uppercase">View Postcard →</span>
              </div>
            </div>
          </div>
        );

      case "clean":
      default:
        return (
          <div className="relative w-full h-full overflow-hidden bg-black flex items-center justify-center">
            <SmartImage
              src={currentUrl}
              alt="Clean Preview"
              objectPosition={currentObjectPosition}
              objectTop={currentObjectTop}
              className="w-full h-full object-cover select-none"
            />
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-neutral-950 text-neutral-100 overflow-hidden relative">
      {/* Top Toolbar */}
      <div className="p-3 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 z-30">
        {/* Simulation Mode Tabs */}
        <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
          {(
            [
              { id: "hero", label: "Hero Simulator" },
              { id: "featured", label: "Polaroid Showcase" },
              { id: "cta", label: "CTA Banner" },
              { id: "stories", label: "Story Postcard" },
              { id: "clean", label: "Clean Frame" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => onSetPreviewMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                previewMode === tab.id
                  ? "bg-amber-500 text-black shadow-sm"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Viewport Frame Selectors */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setDevice("mobile")}
              title="Mobile Viewport (375x812)"
              className={`p-1.5 rounded-lg transition-colors ${
                device === "mobile"
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDevice("tablet")}
              title="Tablet Viewport (768x1024)"
              className={`p-1.5 rounded-lg transition-colors ${
                device === "tablet"
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDevice("desktop")}
              title="Desktop Viewport (1440x900)"
              className={`p-1.5 rounded-lg transition-colors ${
                device === "desktop"
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDevice("fill")}
              title="Fill Canvas"
              className={`px-2 py-1 text-xs font-medium rounded-lg transition-colors ${
                device === "fill"
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              Fill
            </button>
          </div>

          {/* Guide Toggles */}
          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setShowGrid((prev) => !prev)}
              title="Toggle Rule-of-Thirds Grid"
              className={`p-1.5 rounded-lg transition-colors ${
                showGrid
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowCrosshairs((prev) => !prev)}
              title="Toggle Center Crosshairs"
              className={`p-1.5 rounded-lg transition-colors ${
                showCrosshairs
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowUIOverlay((prev) => !prev)}
              title="Toggle Section Text / HUD Overlay"
              className={`p-1.5 rounded-lg transition-colors ${
                showUIOverlay
                  ? "bg-neutral-800 text-amber-400"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {showUIOverlay ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </button>
            {previewMode === "hero" && (
              <button
                onClick={() => setIsKenBurnsActive((prev) => !prev)}
                title="Toggle Ken Burns Motion"
                className={`p-1.5 rounded-lg transition-colors ${
                  isKenBurnsActive
                    ? "bg-neutral-800 text-amber-400"
                    : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                {isKenBurnsActive ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* True Full-Viewport Mode Toggle */}
          <Button
            onClick={() => setIsFullscreen(true)}
            size="sm"
            className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold h-8 rounded-xl flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Full screen
          </Button>
        </div>
      </div>

      {/* Main Canvas Viewport Area */}
      <div className="flex-1 overflow-auto p-4 md:p-8 flex items-center justify-center bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] relative">
        {/* Sized Frame */}
        <div
          className={`relative border border-neutral-800 shadow-2xl rounded-2xl overflow-hidden bg-black transition-all duration-300 shrink-0 ${
            device === "mobile"
              ? "w-[375px] h-[780px]"
              : device === "tablet"
                ? "w-[768px] h-[920px]"
                : device === "desktop"
                  ? "w-[1100px] h-[680px]"
                  : "w-full h-full min-h-[500px]"
          }`}
        >
          {renderSimulationContent()}

          {/* Optional Rule-of-Thirds Grid Overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none z-30 grid grid-cols-3 grid-rows-3 mix-blend-overlay border border-white/20">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-white/10" />
              ))}
            </div>
          )}

          {/* Optional Center Crosshairs */}
          {showCrosshairs && (
            <div className="absolute inset-0 pointer-events-none z-30 mix-blend-screen">
              <div className="absolute top-1/2 left-0 w-full h-px bg-amber-500/40 shadow-sm" />
              <div className="absolute left-1/2 top-0 h-full w-px bg-amber-500/40 shadow-sm" />
            </div>
          )}

          {/* Frame Info Pill */}
          <div className="absolute bottom-3 left-3 z-30 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-neutral-800 text-[10px] font-sato text-neutral-300 pointer-events-none flex items-center gap-2">
            <span className="text-amber-400 font-bold">#{currentIndex}</span>
            <span>pos: {currentObjectPosition}</span>
          </div>
        </div>

        {/* Floating Quick Navigation Arrows */}
        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          aria-label="Previous photo"
          className="absolute left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white border border-neutral-700 flex items-center justify-center shadow-xl disabled:opacity-30 disabled:pointer-events-none transition-transform hover:scale-105"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={onNext}
          disabled={currentIndex === totalCount - 1}
          aria-label="Next photo"
          className="absolute right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-neutral-900/90 hover:bg-neutral-800 text-white border border-neutral-700 flex items-center justify-center shadow-xl disabled:opacity-30 disabled:pointer-events-none transition-transform hover:scale-105"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* TRUE FULL-VIEWPORT SANDBOX OVERLAY (100vw x 100vh) */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-99999 bg-black w-screen h-screen overflow-hidden flex flex-col justify-between"
          >
            {/* Fullscreen simulation content taking entire screen */}
            <div className="absolute inset-0 w-full h-full">
              {renderSimulationContent()}

              {showGrid && (
                <div className="absolute inset-0 pointer-events-none z-30 grid grid-cols-3 grid-rows-3 mix-blend-overlay border border-white/20">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/10" />
                  ))}
                </div>
              )}

              {showCrosshairs && (
                <div className="absolute inset-0 pointer-events-none z-30 mix-blend-screen">
                  <div className="absolute top-1/2 left-0 w-full h-px bg-amber-500/40" />
                  <div className="absolute left-1/2 top-0 h-full w-px bg-amber-500/40" />
                </div>
              )}
            </div>

            {/* Floating Top Control Bar */}
            <div className="relative z-50 p-4 flex items-center justify-between bg-linear-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-3 bg-neutral-900/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-neutral-800">
                <span className="text-xs font-bold text-amber-400 font-sato">
                  #{currentIndex} ({currentIndex + 1} of {totalCount})
                </span>
                <span className="text-xs text-neutral-300 font-sato">
                  {currentObjectPosition}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 capitalize">
                  {previewMode} Mode
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowUIOverlay((prev) => !prev)}
                  className="bg-neutral-900/90 backdrop-blur-md text-neutral-200 hover:text-white px-3 py-1.5 rounded-xl border border-neutral-800 text-xs flex items-center gap-1.5"
                >
                  {showUIOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {showUIOverlay ? "Hide Overlay" : "Show Overlay"}
                </button>

                <Button
                  onClick={() => setIsFullscreen(false)}
                  className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-9 px-4 rounded-xl flex items-center gap-1.5 shadow-lg"
                >
                  <Minimize2 className="w-4 h-4" />
                  Exit Full Viewport (Esc)
                </Button>
              </div>
            </div>

            {/* Floating Bottom Navigation Bar */}
            <div className="relative z-50 p-6 flex items-center justify-center gap-4 bg-linear-to-t from-black/80 to-transparent">
              <button
                onClick={onPrev}
                disabled={currentIndex === 0}
                className="px-4 py-2 bg-neutral-900/90 hover:bg-neutral-800 text-white rounded-xl border border-neutral-700 text-xs font-semibold disabled:opacity-30 flex items-center gap-1 shadow-xl"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <button
                onClick={onNext}
                disabled={currentIndex === totalCount - 1}
                className="px-4 py-2 bg-neutral-900/90 hover:bg-neutral-800 text-white rounded-xl border border-neutral-700 text-xs font-semibold disabled:opacity-30 flex items-center gap-1 shadow-xl"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
