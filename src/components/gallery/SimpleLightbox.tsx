import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useAnimate, useReducedMotion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { handlePhotoContextMenu } from "@/lib/imageProtection";
import { lockScroll } from "@/lib/scrollLock";

interface LightboxImage {
  src: string;
  alt: string;
}

interface SimpleLightboxProps {
  images: LightboxImage[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
  /** Accessible name of the viewer. */
  label?: string;
}

/** The file name identifies an image across ImageKit size/transform variants of its URL. */
const fileKey = (url: string) => {
  try {
    return decodeURIComponent(url.split("?")[0].split("/").pop() || "");
  } catch {
    return url;
  }
};

/** The thumbnail on the page that shows `src` (outside the viewer), if it is visible. */
function findThumbnail(src: string, exclude: HTMLElement | null): HTMLImageElement | null {
  const key = fileKey(src);
  for (const img of Array.from(document.images)) {
    if (exclude?.contains(img)) continue;
    if (fileKey(img.currentSrc || img.src) !== key) continue;
    const r = img.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight) return img;
  }
  return null;
}

/** Largest box with this aspect ratio that fits the viewer area. */
function fitBox(aspect: number) {
  const maxW = Math.min(window.innerWidth * 0.92, 1600);
  const maxH = window.innerHeight * (window.innerWidth < 768 ? 0.72 : 0.8);
  const w = Math.min(maxW, maxH * aspect);
  return { w, h: w / aspect };
}

/**
 * The transform that makes the viewer's image sit exactly over a thumbnail: positioned on its
 * centre, scaled to cover it, and clipped to its (object-cover) crop.
 */
function originFrom(thumb: DOMRect, box: { w: number; h: number }) {
  const scale = Math.max(thumb.width / box.w, thumb.height / box.h);
  const insetX = (box.w - thumb.width / scale) / 2;
  const insetY = (box.h - thumb.height / scale) / 2;
  return {
    x: thumb.left + thumb.width / 2 - window.innerWidth / 2,
    y: thumb.top + thumb.height / 2 - window.innerHeight / 2,
    scale,
    clipPath: `inset(${insetY}px ${insetX}px round ${8 / scale}px)`,
  };
}

const SETTLED = { x: 0, y: 0, scale: 1, opacity: 1, clipPath: "inset(0px 0px round 8px)" };
const ZOOM = { type: "spring", stiffness: 320, damping: 34 } as const;
const PANEL_SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;

/** Plastic control housing the keycaps sit in, so they read as part of a device instead of floating. */
const PANEL_CLASS =
  "plastic-texture rounded-2xl border border-white/10 border-b-black/80 bg-neutral-900 p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9),0_2px_6px_rgba(0,0,0,0.6)]";

/**
 * Image viewer. Opening zooms the image out of the thumbnail that was clicked; closing zooms
 * it back into the thumbnail of the image being shown. Arrows/swipe step through images.
 * With reduced motion it simply fades.
 */
export function SimpleLightbox({ images, initialIndex, isOpen, onClose, label = "Image viewer" }: SimpleLightboxProps) {
  // Reset to the requested image each time the viewer opens (render-time adjustment)
  const [index, setIndex] = useState(initialIndex);
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) setIndex(initialIndex);
  }

  if (!isOpen || !images[index]) return null;
  return createPortal(
    <Viewer images={images} index={index} setIndex={setIndex} onClose={onClose} label={label} />,
    document.body,
  );
}

function Viewer({
  images,
  index,
  setIndex,
  onClose,
  label,
}: {
  images: LightboxImage[];
  index: number;
  setIndex: React.Dispatch<React.SetStateAction<number>>;
  onClose: () => void;
  label: string;
}) {
  const reduceMotion = useReducedMotion();
  const [stageScope, animateStage] = useAnimate<HTMLDivElement>();
  const [backdropScope, animateBackdrop] = useAnimate<HTMLDivElement>();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<Element | null>(null);
  const closing = useRef(false);
  const hiddenThumb = useRef<HTMLImageElement | null>(null);
  const [direction, setDirection] = useState(0);
  const [isClosing, setIsClosing] = useState(false);

  const current = images[index];
  const [aspects, setAspects] = useState<Record<string, number>>({});
  // The page's already-loaded thumbnail file per image, shown under the full-size one while it loads
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const aspect = aspects[current.src] ?? 4 / 3;
  const [box, setBox] = useState(() => fitBox(aspect));

  // Learn image proportions (current + neighbours, which also preloads them)
  useEffect(() => {
    for (const i of [index, index - 1, index + 1]) {
      const img = images[(i + images.length) % images.length];
      if (!img || aspects[img.src]) continue;
      const probe = new Image();
      probe.onload = () =>
        probe.naturalWidth && setAspects((a) => ({ ...a, [img.src]: probe.naturalWidth / probe.naturalHeight }));
      probe.src = img.src;
    }
  }, [index, images, aspects]);

  // Keep the stage fitted to the image and viewport
  useEffect(() => {
    const fit = () => setBox(fitBox(aspect));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [aspect]);

  // The thumbnail of the image on screen hides while the viewer shows it
  const hideThumbFor = useCallback((src: string) => {
    if (hiddenThumb.current) hiddenThumb.current.style.visibility = "";
    const thumb = findThumbnail(src, rootRef.current);
    hiddenThumb.current = thumb;
    if (thumb) {
      thumb.style.visibility = "hidden";
      const preview = thumb.currentSrc || thumb.src;
      setPreviews((p) => (p[src] === preview ? p : { ...p, [src]: preview }));
    }
  }, []);
  useEffect(() => {
    hideThumbFor(current.src);
  }, [current.src, hideThumbFor]);

  // Open: zoom out of the clicked thumbnail
  useLayoutEffect(() => {
    returnFocusRef.current = document.activeElement;
    const unlockScroll = lockScroll();
    closeRef.current?.focus({ preventScroll: true });

    const thumb = findThumbnail(images[index].src, rootRef.current);
    const thumbAspect = thumb?.naturalWidth ? thumb.naturalWidth / thumb.naturalHeight : undefined;
    if (thumbAspect) {
      setAspects((a) => ({ ...a, [images[index].src]: thumbAspect }));
    }
    const startBox = fitBox(thumbAspect ?? aspect);
    setBox(startBox);

    animateBackdrop(backdropScope.current, { opacity: [0, 1] }, { duration: reduceMotion ? 0.15 : 0.3 });
    if (thumb && !reduceMotion) {
      const from = originFrom(thumb.getBoundingClientRect(), startBox);
      animateStage(stageScope.current, {
        x: [from.x, 0],
        y: [from.y, 0],
        scale: [from.scale, 1],
        clipPath: [from.clipPath, SETTLED.clipPath],
        opacity: [1, 1],
      }, ZOOM);
    } else {
      animateStage(stageScope.current, { opacity: [0, 1], scale: [0.97, 1] }, { duration: 0.2 });
    }

    return () => {
      unlockScroll();
      if (hiddenThumb.current) hiddenThumb.current.style.visibility = "";
    };
    // Runs once per opening
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close: zoom back into the current image's thumbnail, then unmount
  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    setIsClosing(true);
    const thumb = findThumbnail(current.src, rootRef.current);
    animateBackdrop(backdropScope.current, { opacity: 0 }, { duration: reduceMotion ? 0.15 : 0.28 });
    if (thumb && !reduceMotion) {
      const to = originFrom(thumb.getBoundingClientRect(), box);
      await animateStage(stageScope.current, to, ZOOM);
    } else {
      await animateStage(stageScope.current, { opacity: 0, scale: 0.97 }, { duration: 0.18 });
    }
    if (hiddenThumb.current) hiddenThumb.current.style.visibility = "";
    hiddenThumb.current = null;
    onClose();
    (returnFocusRef.current as HTMLElement | null)?.focus?.({ preventScroll: true });
  }, [animateBackdrop, animateStage, backdropScope, box, current.src, onClose, reduceMotion, stageScope]);

  const step = useCallback(
    (delta: 1 | -1) => {
      setDirection(delta);
      setIndex((i) => (i + delta + images.length) % images.length);
    },
    [images.length, setIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") void close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, step]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.y) > 120 || Math.abs(info.velocity.y) > 500) void close();
    else if (info.offset.x < -60 || info.velocity.x < -400) step(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) step(-1);
  };

  const many = images.length > 1;

  return (
    <div ref={rootRef} role="dialog" aria-modal="true" aria-label={label} className="fixed inset-0 z-300 select-none">
      {/* Backdrop: click to close */}
      <div
        ref={backdropScope}
        aria-hidden="true"
        onClick={() => void close()}
        className="absolute inset-0 bg-[#060607]/92 backdrop-blur-sm opacity-0"
      />

      {/* Stage: zooms in/out of the thumbnail; drag to step or dismiss */}
      <motion.div
        ref={stageScope}
        drag
        dragSnapToOrigin
        dragElastic={0.5}
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        onDragEnd={onDragEnd}
        className="absolute top-1/2 left-1/2 cursor-grab touch-none active:cursor-grabbing"
        style={{
          width: box.w,
          height: box.h,
          marginLeft: -box.w / 2,
          marginTop: -box.h / 2,
          transformOrigin: "50% 50%",
        }}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={current.src}
            custom={direction}
            variants={{
              enter: (d: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: d * 48 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: d * -48 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 overflow-hidden rounded-lg shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]"
            onContextMenu={handlePhotoContextMenu}
          >
            {previews[current.src] && (
              <img src={previews[current.src]} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 h-full w-full object-contain" />
            )}
            <img
              src={current.src}
              alt={current.alt}
              draggable={false}
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Close */}
      <motion.div
        className="absolute top-3 right-3 md:top-6 md:right-6"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.92 }}
        animate={
          isClosing
            ? reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -16, scale: 0.92, transition: { duration: 0.16 } }
            : { opacity: 1, y: 0, scale: 1, transition: { ...PANEL_SPRING, delay: reduceMotion ? 0 : 0.12 } }
        }
      >
        <div className={PANEL_CLASS}>
          <div className="relative z-10">
            <KeyCapButton ref={closeRef} size="icon" onClick={() => void close()} aria-label="Close">
              <X className="size-5" aria-hidden="true" />
            </KeyCapButton>
          </div>
        </div>
      </motion.div>

      {/* Previous, position, next */}
      {many && (
        <motion.div
          className="absolute inset-x-0 bottom-4 flex justify-center md:bottom-6 pointer-events-none"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.94 }}
          animate={
            isClosing
              ? reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 28, scale: 0.94, transition: { duration: 0.18 } }
              : { opacity: 1, y: 0, scale: 1, transition: { ...PANEL_SPRING, delay: reduceMotion ? 0 : 0.18 } }
          }
        >
          <div className={`${PANEL_CLASS} pointer-events-auto`}>
            <KeyCapSocket className="relative z-10 gap-1 p-1">
              <KeyCapButton withSocket={false} size="icon" onClick={() => step(-1)} aria-label="Previous image">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </KeyCapButton>
              {/* Counter readout: the number rolls in the direction of travel */}
              <span
                className="relative flex h-7 min-w-16 items-center justify-center overflow-hidden px-2 text-sm font-semibold tabular-nums text-neutral-300"
                aria-live="polite"
              >
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.span
                    key={index}
                    custom={direction}
                    variants={{
                      enter: (d: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, y: d * 14 }),
                      center: { opacity: 1, y: 0 },
                      exit: (d: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, y: d * -14 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {index + 1}
                  </motion.span>
                </AnimatePresence>
                <span className="mx-1 text-neutral-500">/</span>
                <span>{images.length}</span>
              </span>
              <KeyCapButton withSocket={false} size="icon" onClick={() => step(1)} aria-label="Next image">
                <ChevronRight className="size-5" aria-hidden="true" />
              </KeyCapButton>
            </KeyCapSocket>
          </div>
        </motion.div>
      )}
    </div>
  );
}
