import { useEffect, useCallback, useState, useMemo, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "motion/react";
import type { Photo } from "@/data/photos.ts";
import { cn, debounce } from "@/lib/utils";
import { ScannerControls } from "@/components/gallery/ScannerControls";
import { CommentsSection } from "@/components/gallery/CommentsSection";
import { FilmstripHolder } from "@/components/gallery/FilmstripHolder";
import { lockScroll } from "@/lib/scrollLock";
import { useLanguage } from "@/lib/LanguageContext";
import { MechanicalSocialBar } from "@/components/gallery/MechanicalSocialBar";
import { RetroDisplay } from "@/components/gallery/RetroDisplay";
import { SmartImage } from "@/components/ui/SmartImage";
import { handlePhotoContextMenu } from "@/lib/imageProtection";
import { Magnify } from "@/components/canvasui/Magnify";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { PhotoCredits } from "./PhotoCredits";
import { ArrowLeft, ArrowRight, Info, Power } from "lucide-react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";

interface PhotoLightboxProps {
  photos: Photo[];
  currentIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

export function PhotoLightbox({
  photos,
  currentIndex,
  onClose,
  onIndexChange,
}: PhotoLightboxProps) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const enableComments = settings.features?.enableLightboxComments ?? false;

  // Safe currentPhoto assignment to keep hook order consistent
  const currentPhoto =
    photos && photos[currentIndex] ? photos[currentIndex] : photos?.[0] || null;

  const [showComments, setShowComments] = useState(false);
  const [isIntroDone, setIsIntroDone] = useState(false);
  const [isLoupeActive, setIsLoupeActive] = useState(false);
  const activePhotoContainerRef = useRef<HTMLDivElement | null>(null);

  // Lock body scroll
  useEffect(() => lockScroll(), []);

  const handleNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      onIndexChange(currentIndex + 1);
    }
  }, [currentIndex, photos.length, onIndexChange]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1);
    }
  }, [currentIndex, onIndexChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if typing in an input or textarea
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;

      if (isInput) return;

      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") {
        if (isLoupeActive) {
          setIsLoupeActive(false);
        } else {
          onClose();
        }
      }
      if (e.key.toLowerCase() === "z") {
        setIsLoupeActive((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev, onClose, isLoupeActive]);

  /* --- TRANSLATION HELPERS --- */
  const getNestedTranslation = (obj: any, path: string): string | undefined => {
    if (!path) return undefined;
    return path
      .split(".")
      .reduce((prev, curr) => (prev ? prev[curr] : undefined), obj);
  };

  const getTranslationKey = () => {
    if (!currentPhoto) return "";
    // If we have a hardcoded titleKey in the database, use it
    if (currentPhoto.titleKey) return currentPhoto.titleKey;
    // Otherwise, try to extract a key from the blogPostId or url
    if (currentPhoto.blogPostId) return currentPhoto.blogPostId;
    return "";
  };

  const tKey = getTranslationKey();
  const translatedData = tKey ? (t.data.photos as any)[tKey] || {} : {};

  const displayTitle =
    currentPhoto &&
    ((currentPhoto.titleKey &&
      getNestedTranslation(t, currentPhoto.titleKey)) ||
      translatedData.title ||
      currentPhoto.title);

  const displayPlace =
    currentPhoto &&
    ((currentPhoto.placeKey &&
      getNestedTranslation(t, currentPhoto.placeKey)) ||
      translatedData.place ||
      currentPhoto.place);

  // People on this photo. If any photo in the set is credited, keep the line on every photo
  // ("---" when empty) so the display doesn't change height while stepping through.
  const anyCredited = photos.some((p) => p.credits?.length);
  const photoCredits =
    currentPhoto && anyCredited ? (
      <PhotoCredits
        photos={[currentPhoto]}
        where="lightbox"
        storyId={currentPhoto.blogPostId}
        reserveLine
        singleLine
      />
    ) : null;

  /* --- FILMSTRIP LOGIC --- */

  // Load image dimensions to calculate proper offsets
  const [imageAspectRatios, setImageAspectRatios] = useState<
    Record<string, number>
  >({});

  const handleImageLoad = (key: string, width: number, height: number) => {
    if (!width || !height) return;
    const ratio = width / height;
    setImageAspectRatios((prev) =>
      Math.abs((prev[key] ?? 0) - ratio) < 0.001 ? prev : { ...prev, [key]: ratio },
    );
  };

  // Mobile detection
  const [isMobile, setIsMobile] = useState(false);

  // Track window dimensions for stable calculations on resize
  const [dimensions, setDimensions] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
      setIsMobile(window.innerWidth < 768);
    };
    // Initial check
    handleResize();

    const debouncedHandleResize = debounce(handleResize, 150);
    window.addEventListener("resize", debouncedHandleResize);
    return () => window.removeEventListener("resize", debouncedHandleResize);
  }, []);

  const STRIP_HEIGHT_VH = isMobile ? 70 : 82;
  const STRIP_HEIGHT_PX = dimensions.height * (STRIP_HEIGHT_VH / 100);

  // Every frame is the full strip height; its width follows the photo's own ratio.
  // Only photos too wide for the screen at full height get capped (and letterboxed).
  const FRAME_HEIGHT_PX = STRIP_HEIGHT_PX - 72; // strip minus top + bottom sprocket rows
  const maxFrameWidth = isMobile ? dimensions.width - 32 : dimensions.width - 160;

  // Helpers to get width of a photo (or empty negative frame)
  const getPhotoWidth = (photo: Photo | null) => {
    const availableHeight = FRAME_HEIGHT_PX;
    const maxAllowedWidth = maxFrameWidth;

    if (!photo) return Math.min(availableHeight * 1.5, maxAllowedWidth); // Standard 3:2 negative frame width

    // Default ratios based on category if actual is not yet loaded
    const isPortraitCat = photo.category === "portrait";
    const isLandscapeCat = [
      "landscape",
      "cars",
      "travel",
      "street",
      "architecture",
    ].includes(photo.category);

    const defaultRatio = isPortraitCat ? 0.66 : isLandscapeCat ? 1.5 : 1.0;
    const ratio = imageAspectRatios[photo.url] || defaultRatio;

    // Natural width if matching full film strip height
    const naturalWidth = availableHeight * ratio;

    // For wide photos, shrink width so auto height letterboxes with black space on top/bottom
    return Math.min(naturalWidth, maxAllowedWidth);
  };

  const GAP_PX = 36; // Gap between frames
  const VISIBLE_FRAME_RADIUS = 4; // film/negative frames mounted on each side of the current one
  const LIT_FRAME_RADIUS = 2; // positive frames: only ones that can slide into the light during a drag
  const PERFORATION_PITCH_PX = 40; // must match the mask tile width in .film-perforations

  // Shift each row's hole pattern by its x on the strip so holes run evenly across frames and gaps
  const perforationOffset = (x: number): React.CSSProperties => {
    const pos = `${-(x % PERFORATION_PITCH_PX)}px 0`;
    // The hole-lip highlight is a background tile, so it moves with the mask
    return { maskPosition: pos, WebkitMaskPosition: pos, backgroundPosition: pos };
  };

  // Calculate layout of all frames on a single physical continuous film ribbon
  const stripLayout = useMemo(() => {
    let currentLeft = 0;
    const items: Array<{
      key: string;
      photoIndex: number;
      photo: Photo | null;
      isEmptyNegative: boolean;
      width: number;
      left: number;
      centerX: number;
    }> = [];

    const maxAllowedWidth = maxFrameWidth;

    // 1. Leader frame (EXP 00)
    const leaderWidth = Math.min((STRIP_HEIGHT_PX - 72) * 1.5, maxAllowedWidth);
    items.push({
      key: "film-leader",
      photoIndex: -1,
      photo: null,
      isEmptyNegative: true,
      width: leaderWidth,
      left: currentLeft,
      centerX: currentLeft + leaderWidth / 2,
    });
    currentLeft += leaderWidth + GAP_PX;

    // 2. Photo frames
    photos.forEach((p, idx) => {
      const w = getPhotoWidth(p);
      items.push({
        key: `photo-${p.id || idx}`,
        photoIndex: idx,
        photo: p,
        isEmptyNegative: false,
        width: w,
        left: currentLeft,
        centerX: currentLeft + w / 2,
      });
      currentLeft += w + GAP_PX;
    });

    // 3. Trailer frame (EXP END)
    const trailerWidth = Math.min(
      (STRIP_HEIGHT_PX - 72) * 1.5,
      maxAllowedWidth,
    );
    items.push({
      key: "film-trailer",
      photoIndex: photos.length,
      photo: null,
      isEmptyNegative: true,
      width: trailerWidth,
      left: currentLeft,
      centerX: currentLeft + trailerWidth / 2,
    });
    currentLeft += trailerWidth;

    // Photo center lookup by photoIndex
    const photoCenters: Record<number, number> = {};
    items.forEach((item) => {
      if (item.photoIndex >= 0 && item.photoIndex < photos.length) {
        photoCenters[item.photoIndex] = item.centerX;
      }
    });

    return { items, totalWidth: currentLeft, photoCenters };
  }, [
    photos,
    STRIP_HEIGHT_PX,
    imageAspectRatios,
    isMobile,
    dimensions.width,
    getPhotoWidth,
    maxFrameWidth,
  ]);

  const targetTrackX = -(stripLayout.photoCenters[currentIndex] ?? 0);

  const [showInfo, setShowInfo] = useState(false);

  // The strip's live x (animated, dragged or springing back) and the light panel's width.
  // Frames are lit from these every frame, so negative turns positive exactly where it crosses the light.
  const trackX = useMotionValue<number | string>("100vw");
  const lightTarget = useMotionValue(getPhotoWidth(currentPhoto ?? null) + 16);
  useEffect(() => {
    lightTarget.set(getPhotoWidth(currentPhoto ?? null) + 16);
  });
  const lightWidth = useSpring(lightTarget, { stiffness: 260, damping: 28, mass: 0.9 });

  // While open, the lightbox covers the page: let decorative effects underneath (gold keycaps) pause
  useEffect(() => {
    document.documentElement.setAttribute("data-overlay-open", "");
    return () => document.documentElement.removeAttribute("data-overlay-open");
  }, []);
  // The light window reaches a feather's width past the panel on each side, so the soft edge sits outside it
  const litWindowWidth = useTransform(() => lightWidth.get() + 2 * LIGHT_FEATHER_PX);
  // The positive strip's origin is the window's left edge; the film strip's origin is the stage centre
  const positiveStripX = useTransform(() => toPx(trackX.get()) + litWindowWidth.get() / 2);

  if (!photos || photos.length === 0 || !currentPhoto) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.25, delay: 0.65 },
      }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "z-1000 fixed inset-0 flex justify-center items-center bg-black/95 overflow-hidden touch-none",
        isMobile ? "flex-col p-1" : "flex-col",
      )}
      onClick={!isMobile ? onClose : undefined}
    >
      {/* Background Texture / Grain */}
      <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-10 brightness-50 pointer-events-none contrast-150" />

      {/* 1. TOP BAR (Mobile: Holder w/ Close | Desktop: Part of Scanner) */}
      {isMobile && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{
            y: -80,
            opacity: 0,
            transition: { duration: 0.25, ease: [0.4, 0, 1, 1], delay: 0 },
          }}
          transition={{
            duration: 0.45,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.55,
          }}
          className="z-50 mb-2 w-full max-w-sm pointer-events-auto"
        >
          {/* Close lives in the bottom row on mobile, within thumb reach */}
          <FilmstripHolder showCloseButton={false} onClose={onClose} />
        </motion.div>
      )}

      {/* SCANNER UI CONTROLS (Desktop Only) */}
      {!isMobile && (
        <div onClick={(e) => e.stopPropagation()} className="z-50">
          <ScannerControls
            currentIndex={currentIndex}
            totalPhotos={photos.length}
            onPrev={handlePrev}
            onNext={handleNext}
            onIndexChange={onIndexChange}
            onClose={onClose}
            isLoupeActive={isLoupeActive}
            onToggleLoupe={() => setIsLoupeActive((prev) => !prev)}
            currentPhoto={{
              id: currentPhoto.id,
              title: displayTitle,
              place: displayPlace,
              date: currentPhoto.date,
              camera: currentPhoto.camera,
            }}
            onCommentClick={
              enableComments ? () => setShowComments(true) : undefined
            }
            displayFooter={photoCredits}
          />
        </div>
      )}

      {/* 2. MAIN PHOTO AREA */}
      <div
        className={cn(
          "relative flex justify-center items-center w-full transition-all duration-500",
          isMobile ? "flex-1" : "h-[80vh] md:h-[90vh] -translate-y-[24px]",
        )}
      >
        {/* LIGHTBOX ILLUMINATED LIGHT PANEL (Backlight stage under center active frame) */}
        <motion.div
          className="top-1/2 left-1/2 z-0 absolute rounded-sm -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            width: lightWidth,
            height: STRIP_HEIGHT_PX - 56,
            background:
              "radial-gradient(ellipse at center, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 65%, transparent 100%)",
            boxShadow:
              "0 0 100px rgba(255, 255, 255, 0.07), inset 0 0 40px rgba(255, 255, 255, 0.03)",
            border: "1px solid rgba(255, 255, 255, 0.07)",
          }}
        />

        {/* FILMSTRIP HOLDER (Top Plate) - Desktop Only (Mobile uses separate top bar) */}
        {!isMobile && (
          <motion.div
            initial={{ y: -140, opacity: 0 }}
            animate={{ y: -44, opacity: 1 }}
            exit={{
              y: -140,
              opacity: 0,
              transition: { duration: 0.25, ease: [0.4, 0, 1, 1], delay: 0 },
            }}
            transition={{
              duration: 0.45,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.55,
            }}
            className="left-1/2 z-40 absolute w-full max-w-[1000px] -translate-x-1/2 pointer-events-none"
            style={{
              top: `calc(50% - ${STRIP_HEIGHT_PX / 2}px)`,
              transform: `translate(-50%, -85%)`,
            }}
          >
            <FilmstripHolder />
          </motion.div>
        )}

        {/* UNIFIED CONTINUOUS FILMSTRIP TRACK */}
        <motion.div
          initial={{ x: "100vw" }}
          animate={{ x: targetTrackX }}
          exit={{
            x: "100vw",
            transition: {
              duration: 0.45,
              ease: [0.32, 0, 0.67, 0],
              delay: 0.2,
            },
          }}
          transition={
            !isIntroDone
              ? { duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0 }
              : { type: "spring", stiffness: 260, damping: 28, mass: 0.9 }
          }
          onAnimationComplete={() => {
            if (!isIntroDone) setIsIntroDone(true);
          }}
          className="top-1/2 left-1/2 z-10 absolute cursor-grab active:cursor-grabbing select-none will-change-transform"
          style={{
            x: trackX,
            height: STRIP_HEIGHT_PX,
            width: stripLayout.totalWidth,
            marginTop: -STRIP_HEIGHT_PX / 2,
          }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={handlePhotoContextMenu}
          drag="x"
          dragConstraints={{
            left: targetTrackX - 350,
            right: targetTrackX + 350,
          }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            const swipeThreshold = 50;
            const velocityThreshold = 400;
            if (
              info.offset.x < -swipeThreshold ||
              info.velocity.x < -velocityThreshold
            ) {
              handleNext();
            } else if (
              info.offset.x > swipeThreshold ||
              info.velocity.x > velocityThreshold
            ) {
              handlePrev();
            }
          }}
        >
          {stripLayout.items.map((item) => {
            // Only mount frames near the current one. A drag moves at most ~350px, so
            // anything further than a few frames away can never reach the screen.
            if (Math.abs(item.photoIndex - currentIndex) > VISIBLE_FRAME_RADIUS) return null;
            const isCenter = item.photoIndex === currentIndex;

            return (
              <div
                key={item.key}
                className={cn(
                  "top-0 bottom-0 absolute flex flex-col select-none",
                  isCenter ? "z-30" : "z-10",
                )}
                style={{
                  left: item.left,
                  width: item.width,
                  height: STRIP_HEIGHT_PX,
                }}
              >
                {/* Top perforations: holes are masked out, offset by the frame's position so they line up along the whole strip */}
                <div aria-hidden className="film-perforations w-full h-9 shrink-0" style={perforationOffset(item.left)} />

                {/* Film body behind the frame window, so its rounded corners sit on black film */}
                <div className="flex flex-1 min-h-0 bg-black">

                {/* Frame Content: Photo or Empty Negative */}
                {item.isEmptyNegative ? (
                  <div className="relative flex flex-col flex-1 justify-center items-center bg-[#090a0d] rounded-md overflow-hidden select-none">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_75%)]" />
                    <div className=" font-semibold text-[11px] text-neutral-500/40 uppercase tracking-widest">
                      {item.photoIndex < 0 ? "◀ FILM LEADER" : "FILM TRAILER ▶"}
                    </div>
                    <div className="mt-1 text-[9px] text-amber-500/20">
                      {item.photoIndex < 0
                        ? "EXP 00"
                        : `EXP ${photos.length + 1}`}
                    </div>
                  </div>
                ) : item.photo ? (
                  <div
                    ref={isCenter ? activePhotoContainerRef : undefined}
                    className="relative inset-shadow-sm/50 flex flex-1 justify-center items-center bg-black rounded-md overflow-hidden cursor-pointer"
                    onClick={() => {
                      if (!isCenter) {
                        onIndexChange(item.photoIndex);
                      }
                    }}
                  >
                    {/* Layer 1: Authentic Film Negative (Inverted, warm orange/amber film base, unlit) */}
                    <div
                      className={cn(
                        "absolute inset-0 flex justify-center items-center rounded-md pointer-events-none opacity-10 will-change-transform",
                      )}
                      style={{ width: "100%", height: "100%" }}
                    >
                      <SmartImage
                        src={item.photo.url}
                        alt={item.photo.title || ""}
                        width={400}
                        priority={false}
                        showAltOnHover={false}
                        className="opacity-50 brightness-75 hue-rotate-180 invert sepia-[0.3] rounded-md w-full h-full object-contain filter contrast-125"
                        draggable={false}
                        onLoad={(e) =>
                          item.photo &&
                          handleImageLoad(item.photo.url, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)
                        }
                      />
                      {/* Negative film tint overlay */}
                      <div className="absolute inset-0 bg-amber-950/20 rounded-md pointer-events-none mix-blend-color" />
                    </div>


                    {/* Film Edge Numbers / Marking */}
                    <div className="bottom-8 left-2 absolute text-[10px] text-amber-500/50 -rotate-90 origin-bottom-right select-none">
                      {item.photoIndex + 1} A
                    </div>
                  </div>
                ) : null}

                </div>

                {/* Bottom perforations */}
                <div aria-hidden className="film-perforations w-full h-9 shrink-0" style={perforationOffset(item.left)} />

                {/* Film Connector to Next Frame (Right side bridge) */}
                <div
                  aria-hidden
                  className="top-0 bottom-0 z-10 absolute flex flex-col pointer-events-none"
                  style={{
                    right: -GAP_PX,
                    width: GAP_PX,
                  }}
                >
                  <div className="film-perforations w-full h-9 shrink-0" style={perforationOffset(item.left + item.width)} />
                  <div className="flex-1 bg-black" />
                  <div className="film-perforations w-full h-9 shrink-0" style={perforationOffset(item.left + item.width)} />
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* LIGHT WINDOW: fixed over the light panel with a fixed feathered mask. A positive-only copy of
            the strip slides inside it on the same x, so a frame turns positive exactly where it crosses
            the light, and sliding is a pure translate (no per-frame repaint). */}
        <motion.div
          aria-hidden={!isLoupeActive}
          className="top-1/2 left-1/2 z-20 absolute overflow-hidden pointer-events-none"
          style={{
            x: "-50%",
            width: litWindowWidth,
            height: FRAME_HEIGHT_PX,
            marginTop: -STRIP_HEIGHT_PX / 2 + 36, // below the top perforation row
            WebkitMaskImage: LIGHT_WINDOW_MASK,
            maskImage: LIGHT_WINDOW_MASK,
          }}
        >
          <motion.div className="top-0 left-0 absolute h-full will-change-transform" style={{ x: positiveStripX }}>
            {stripLayout.items.map((item) => {
              if (!item.photo || Math.abs(item.photoIndex - currentIndex) > LIT_FRAME_RADIUS) return null;
              const isCenter = item.photoIndex === currentIndex;
              return (
                <div
                  key={item.key}
                  className={cn(
                    "top-0 absolute flex justify-center items-center bg-black rounded-md h-full overflow-hidden",
                    isCenter && isLoupeActive && "pointer-events-auto",
                  )}
                  style={{ left: item.left, width: item.width }}
                >
                      {isCenter ? (
                        isLoupeActive ? (
                          <Magnify
                            enabled={true}
                            imageSrc={item.photo.url}
                            zoomModifier="shift"
                            size={180}
                            zoom={2}
                            follow={0.1}
                            hud={0.8}
                            aberration={0.1}
                            haze={0.08}
                            rippleSpeed={650}
                            rippleWidth={2}
                            rippleBendWidth={85}
                            rippleBend={20}
                            rippleGlow={1.95}
                            ring
                            crosshair={false}
                            ticks={false}
                            brackets={false}
                            dot
                            grid={false}
                            readout
                            ripples={false}
                            scrollZoom
                            color={[0.8353, 0.9882, 1]}
                            className="relative flex justify-center items-center w-full h-full"
                          >
                            <SmartImage
                              src={item.photo.url}
                              alt={item.photo.title || ""}
                              width={isMobile ? 800 : 1600}
                              priority={true}
                              showAltOnHover={false}
                              className={cn(
                                "rounded-md w-full h-full object-contain transition-shadow duration-500",
                                isMobile &&
                                  "shadow-[0_20px_50px_rgba(0,0,0,0.8)]",
                              )}
                              crossOrigin="anonymous"
                              draggable={false}
                              onLoad={(e) => {
                                if (item.photo) {
                                  handleImageLoad(
                                    item.photo.url,
                                    e.currentTarget.naturalWidth,
                                    e.currentTarget.naturalHeight,
                                  );
                                }
                              }}
                            />
                          </Magnify>
                        ) : (
                          <SmartImage
                            src={item.photo.url}
                            alt={item.photo.title || ""}
                            width={isMobile ? 800 : 1600}
                            priority={true}
                            showAltOnHover={false}
                            className={cn(
                              "rounded-md w-full h-full object-contain transition-shadow duration-500",
                              isMobile &&
                                "shadow-[0_20px_50px_rgba(0,0,0,0.8)]",
                            )}
                            crossOrigin="anonymous"
                            draggable={false}
                            onLoad={(e) => {
                              if (item.photo) {
                                handleImageLoad(
                                  item.photo.url,
                                  e.currentTarget.naturalWidth,
                                  e.currentTarget.naturalHeight,
                                );
                              }
                            }}
                          />
                        )
                      ) : (
                        <SmartImage
                          src={item.photo.url}
                          alt={item.photo.title || ""}
                          width={400}
                          priority={false}
                          showAltOnHover={false}
                          className="rounded-md w-full h-full object-contain"
                          crossOrigin="anonymous"
                          draggable={false}
                          onLoad={(e) =>
                            item.photo &&
                            handleImageLoad(item.photo.url, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)
                          }
                        />
                      )}
                  <div className="bottom-8 left-2 absolute text-[10px] text-amber-500/50 -rotate-90 origin-bottom-right select-none">
                    {item.photoIndex + 1} A
                  </div>
                </div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>

      {/* 3. BOTTOM BAR (Mobile Only) */}
      {isMobile && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{
            y: 80,
            opacity: 0,
            transition: { duration: 0.25, ease: [0.4, 0, 1, 1], delay: 0 },
          }}
          transition={{
            duration: 0.45,
            ease: [0.16, 1, 0.3, 1],
            delay: 0.55,
          }}
          className="z-50 flex flex-col items-center mt-auto w-full pointer-events-auto"
        >
          {/* Like / chat / share, when enabled (renders nothing otherwise) */}
          <MechanicalSocialBar
            variant="mobile"
            photoId={currentPhoto.id || ""}
            onCommentClick={
              enableComments ? () => setShowComments(true) : undefined
            }
          />
          {/* Thumb row, same keys as the desktop scanner: info bottom-left, prev/next in the
              middle, close bottom-right where the right thumb rests */}
          <div className="flex justify-between items-center gap-2 bg-[#141518] shadow-[0_-10px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.05)] mx-auto px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-white/10 border-t-2 rounded-t-2xl w-full max-w-md">
            <KeyCapButton
              onClick={() => setShowInfo(true)}
              withSocket={true}
              size="xl"
              innerClassName="px-3 py-3"
              aria-label="Photo info"
            >
              <Info className="w-4 h-4 stroke-[2.5] text-white shrink-0" />
            </KeyCapButton>

            <KeyCapSocket className="gap-2">
              <KeyCapButton
                onClick={handlePrev}
                withSocket={false}
                size="xl"
                innerClassName="px-5 py-3"
                aria-label="Previous photo"
              >
                <ArrowLeft className="w-4 h-4 stroke-[2.5] text-white shrink-0" />
              </KeyCapButton>
              <KeyCapButton
                onClick={handleNext}
                withSocket={false}
                size="xl"
                innerClassName="px-5 py-3"
                aria-label="Next photo"
              >
                <ArrowRight className="w-4 h-4 stroke-[2.5] text-white shrink-0" />
              </KeyCapButton>
            </KeyCapSocket>

            <KeyCapButton
              onClick={onClose}
              withSocket={true}
              size="xl"
              innerClassName="px-3 py-3"
              aria-label="Close lightbox"
            >
              <Power className="w-4 h-4 stroke-[2.5] text-red-300 shrink-0" />
            </KeyCapButton>
          </div>
        </motion.div>
      )}

      {/* Info Modal / Overlay for mobile */}
      <AnimatePresence>
        {isMobile && showInfo && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInfo(false)}
              className="z-60 fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bottom-0 z-70 fixed inset-x-0 flex flex-col items-center bg-neutral-900 shadow-2xl p-6 border-white/10 border-t rounded-t-4xl"
            >
              <div className="bg-white/10 mb-6 rounded-full w-12 h-1" />
              <RetroDisplay
                title={displayTitle}
                place={displayPlace}
                date={currentPhoto.date}
                camera={currentPhoto.camera}
                currentIndex={currentIndex}
                totalPhotos={photos.length}
                className="w-full max-w-sm"
                footer={photoCredits}
              />
              <button
                onClick={() => setShowInfo(false)}
                className="bg-white/5 active:bg-white/10 mt-8 px-8 py-3 border border-white/10 rounded-full text-white/50 text-sm uppercase tracking-widest transition-colors"
              >
                Close Info
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Comments Modal */}
      <AnimatePresence>
        {enableComments && showComments && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                setShowComments(false);
              }}
              className="z-60 fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="bottom-0 z-70 fixed inset-x-0 flex flex-col bg-[#111] shadow-2xl mx-auto border-white/10 border-t rounded-t-4xl w-full max-w-2xl h-[85vh]"
            >
              <div className="flex justify-between items-center p-6 border-white/5 border-b">
                <h3 className="font-bold text-amber-500 text-xl uppercase">
                  {t.comments.comments}
                </h3>
                <button
                  onClick={() => setShowComments(false)}
                  className=" text-white/50 hover:text-white text-sm"
                >
                  {t.comments.close}
                </button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                {currentPhoto.id ? (
                  <CommentsSection photoId={currentPhoto.id as string} />
                ) : (
                  <div className="text-white/50">{t.comments.unavailable}</div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Soft edge of the light, in px, so the switch from negative to positive isn't a hard line. */
const LIGHT_FEATHER_PX = 28;

/** Motion values may briefly hold a unit string (the strip enters from "100vw"). */
function toPx(v: number | string): number {
  if (typeof v === "number") return v;
  const n = parseFloat(v);
  return v.endsWith("vw") ? (n * window.innerWidth) / 100 : n;
}

/** Fixed mask for the light window: fully lit in the middle, fading out over the feather on both sides. */
const LIGHT_WINDOW_MASK = `linear-gradient(to right, transparent 0, #000 ${LIGHT_FEATHER_PX}px, #000 calc(100% - ${LIGHT_FEATHER_PX}px), transparent 100%)`;
