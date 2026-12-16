import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Power } from "lucide-react";
import { RetroDisplay } from "./RetroDisplay";
import { MechanicalSocialBar } from "./MechanicalSocialBar";
import KeyCapButton from "../ui/KeyCapButton";
import { MechanicalDialCounter } from "./MechanicalDialCounter";
interface ScannerControlsProps {
  currentIndex?: number;
  totalPhotos?: number;
  onPrev: () => void;
  onNext: () => void;
  onIndexChange?: (index: number) => void;
  onClose: () => void;
  isLoupeActive?: boolean;
  onToggleLoupe?: () => void;
  currentPhoto: {
    id?: string;
    title?: string;
    place?: string;
    date?: string;
    camera?: string;
  };
  onCommentClick?: () => void;
  /** Shown under the photo metadata on the display (model credits). */
  displayFooter?: React.ReactNode;
}

export function ScannerControls({
  currentIndex,
  totalPhotos,
  onPrev,
  onNext,
  onClose,
  currentPhoto,
  onCommentClick,
  displayFooter,
}: ScannerControlsProps) {
  return (
    <div className="bottom-0 z-50 fixed inset-x-0 flex justify-center px-2 md:px-4 pb-2 md:pb-4 pointer-events-none w-fit mx-auto">
      {/* Main Control Panel - Floating/Docked */}
      <motion.div
        initial={{ y: 140, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{
          y: 140,
          opacity: 0,
          transition: { duration: 0.25, ease: [0.4, 0, 1, 1], delay: 0 },
        }}
        transition={{
          duration: 0.45,
          ease: [0.16, 1, 0.3, 1],
          delay: 0.55,
        }}
        className="flex md:flex-row flex-col items-center gap-4 md:gap-8 bg-[#1a1a1a] shadow-[0_-10px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.05)] px-2 md:px-4 border-white/5 border-t-2 border-l md:rounded-xl rounded-t-xl w-full max-w-6xl overflow-hidden pointer-events-auto plastic-texture"
      >
        {/* Left Section: Power & Nav */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {currentPhoto.id && !currentPhoto.id.startsWith("gallery-") && (
              <MechanicalSocialBar
                photoId={currentPhoto.id}
                onCommentClick={onCommentClick}
              />
            )}
          </div>
        </div>
        {/* Mechanical Dial Counter (Left of RetroDisplay) */}
        <MechanicalDialCounter
          currentIndex={currentIndex}
          totalPhotos={totalPhotos}
        />
        {/* Center Section: Display */}
        <div className=" py-3 w-full md:w-fit ">
          <RetroDisplay
            title={currentPhoto.title}
            place={currentPhoto.place}
            date={currentPhoto.date}
            camera={currentPhoto.camera}
            currentIndex={currentIndex}
            totalPhotos={totalPhotos}
            className="w-fit"
            footer={displayFooter}
          />
        </div>

        {/* Right Section: Analog Control & Actions */}
        <div className="flex items-center gap-4 md:gap-6 py-2">
          <div className="flex items-center gap-2.5">
            {/* {onToggleLoupe && (
              <KeyCapButton
                onClick={onToggleLoupe}
                withSocket={true}
                active={isLoupeActive}
                size="xl"
                className="w-full sm:w-auto"
                innerClassName="px-3 py-3 text-base font-semibold"
                aria-label="Toggle fluid glass zoom loupe (Z)"
              >
                <ZoomIn className="w-4 h-4 text-white group-hover:text-neutral-400 shrink-0 transition-all duration-300" />
              </KeyCapButton>
            )} */}

            <div className="inline-flex gap-3 items-center justify-center p-1.5 rounded-xl select-none transition-all duration-300 bg-[#0a0a0c] border border-black/90 border-b-gray-600 shadow-[inset_0_3px_7px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06),0_1px_2px_rgba(255,255,255,0.08)]">
              <KeyCapButton
                onClick={onPrev}
                disabled={currentIndex === 0}
                aria-label="Previous photo"
                withSocket={false}
                size="xl"
                className="w-full sm:w-auto"
                innerClassName="px-6 py-3 text-base font-semibold"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.5] text-white group-hover:text-neutral-400 shrink-0 transition-all duration-300" />
              </KeyCapButton>
              <KeyCapButton
                onClick={onNext}
                disabled={currentIndex !== undefined && totalPhotos !== undefined && currentIndex >= totalPhotos - 1}
                aria-label="Next photo"
                withSocket={false}
                size="xl"
                className="w-full sm:w-auto"
                innerClassName="px-6 py-3 text-base font-semibold"
              >
                <ArrowRight className="w-4 h-4 stroke-[2.5] text-white group-hover:text-neutral-400 shrink-0 transition-all duration-300" />
              </KeyCapButton>
            </div>

            {/* Loupe Toggle Key */}
            {/* {onToggleLoupe && (
              <KeyButton
                onClick={onToggleLoupe}
                subLegend="ZOOM"
                active={isLoupeActive}
                hasLed={true}
                ledColor="amber"
                colorScheme={isLoupeActive ? "orange" : "dark"}
                aria-label="Toggle fluid glass zoom loupe (Z)"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
              </KeyButton>
            )} */}
          </div>
          <span className="border-l border-white/20 h-8" />
          <KeyCapButton
            onClick={onClose}
            withSocket={true}
            size="xl"
            className="w-full sm:w-auto"
            innerClassName="px-3 py-3 text-base font-semibold"
            aria-label="Close lightbox"
          >
            <Power className="w-4 h-4 stroke-[2.5] text-red-300 group-hover:text-red-500 shrink-0 transition-all duration-300" />
          </KeyCapButton>

        </div>
      </motion.div>
    </div>
  );
}
