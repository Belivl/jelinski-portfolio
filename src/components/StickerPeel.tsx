import { useRef, useEffect, useMemo, useId } from "react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import "./StickerPeel.css";

gsap.registerPlugin(Draggable);

export interface StickerPeelProps {
  imageSrc: string;
  rotate?: number;
  peelBackHoverPct?: number;
  peelBackActivePct?: number;
  peelEasing?: string;
  peelHoverEasing?: string;
  width?: number;
  shadowIntensity?: number;
  lightingIntensity?: number;
  initialPosition?: "center" | { x: number; y: number };
  peelDirection?: number;
  className?: string;
  draggable?: boolean;
  backColor?: string;
  withDieCutBorder?: boolean;
  style?: React.CSSProperties;
  bounds?: string | HTMLElement | false;
}

export const StickerPeel = ({
  imageSrc,
  rotate = 0,
  peelBackHoverPct = 30,
  peelBackActivePct = 45,
  peelEasing = "power3.out",
  peelHoverEasing = "power2.out",
  width = 120,
  shadowIntensity = 0.8,
  lightingIntensity = 0.07,
  initialPosition = "center",
  peelDirection = 0,
  className = "",
  draggable = true,
  backColor = "#e5e7eb",
  withDieCutBorder = true,
  style,
  bounds,
}: StickerPeelProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragTargetRef = useRef<HTMLDivElement>(null);
  const pointLightRef = useRef<SVGFEPointLightElement>(null);
  const pointLightFlippedRef = useRef<SVGFEPointLightElement>(null);
  const draggableInstanceRef = useRef<globalThis.Draggable | null>(null);

  const rawId = useId();
  const filterSuffix = useMemo(
    () => rawId.replace(/[^a-zA-Z0-9-_]/g, ""),
    [rawId],
  );

  const pointLightId = `pointLight-${filterSuffix}`;
  const pointLightFlippedId = `pointLightFlipped-${filterSuffix}`;
  const dropShadowId = `dropShadow-${filterSuffix}`;
  const expandAndFillId = `expandAndFill-${filterSuffix}`;

  useEffect(() => {
    const target = dragTargetRef.current;
    if (!target) return;

    if (initialPosition === "center") {
      return;
    }

    if (
      typeof initialPosition === "object" &&
      initialPosition.x !== undefined &&
      initialPosition.y !== undefined
    ) {
      gsap.set(target, { x: initialPosition.x, y: initialPosition.y });
    }
  }, [initialPosition]);

  useEffect(() => {
    if (!draggable) return;

    const target = dragTargetRef.current;
    if (!target) return;
    const boundsEl = target.parentElement;

    const instances = Draggable.create(target, {
      type: "x,y",
      bounds: bounds === false ? undefined : bounds || boundsEl || undefined,
      onDrag() {
        const rot = gsap.utils.clamp(-24, 24, this.deltaX * 0.4);
        gsap.to(target, { rotation: rot, duration: 0.15, ease: "power1.out" });
      },
      onDragEnd() {
        gsap.to(target, { rotation: 0, duration: 0.8, ease: "power2.out" });
      },
    });

    draggableInstanceRef.current = instances[0] || null;

    const handleResize = () => {
      if (draggableInstanceRef.current) {
        draggableInstanceRef.current.update();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      if (draggableInstanceRef.current) {
        draggableInstanceRef.current.kill();
      }
    };
  }, [draggable, bounds]);

  useEffect(() => {
    const updateLight = (e: MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (pointLightRef.current) {
        gsap.set(pointLightRef.current, { attr: { x, y } });
      }

      const normalizedAngle = Math.abs(peelDirection % 360);
      if (pointLightFlippedRef.current) {
        if (normalizedAngle !== 180) {
          gsap.set(pointLightFlippedRef.current, {
            attr: { x, y: rect.height - y },
          });
        } else {
          gsap.set(pointLightFlippedRef.current, {
            attr: { x: -1000, y: -1000 },
          });
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("mousemove", updateLight);
      return () => container.removeEventListener("mousemove", updateLight);
    }
  }, [peelDirection]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = () => {
      container.classList.add("touch-active");
    };

    const handleTouchEnd = () => {
      container.classList.remove("touch-active");
    };

    container.addEventListener("touchstart", handleTouchStart);
    container.addEventListener("touchend", handleTouchEnd);
    container.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchend", handleTouchEnd);
      container.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, []);

  const defaultPadding = Math.max(64, Math.round(width * 0.65));

  const cssVars = useMemo(
    () =>
      ({
        "--sticker-rotate": `${rotate}deg`,
        "--sticker-p": `${defaultPadding}px`,
        "--sticker-start": `-${defaultPadding}px`,
        "--sticker-end": `calc(100% + ${defaultPadding}px)`,
        "--sticker-start-x": `-${defaultPadding}px`,
        "--sticker-end-x": `calc(100% + ${defaultPadding}px)`,
        "--sticker-peelback-hover": `${peelBackHoverPct}%`,
        "--sticker-peelback-active": `${peelBackActivePct}%`,
        "--sticker-peel-easing": peelEasing,
        "--sticker-peel-hover-easing": peelHoverEasing,
        "--sticker-width": `${width}px`,
        "--sticker-shadow-opacity": shadowIntensity,
        "--sticker-lighting-constant": lightingIntensity,
        "--peel-direction": `${peelDirection}deg`,
      }) as React.CSSProperties,
    [
      rotate,
      defaultPadding,
      peelBackHoverPct,
      peelBackActivePct,
      peelEasing,
      peelHoverEasing,
      width,
      shadowIntensity,
      lightingIntensity,
      peelDirection,
    ],
  );

  const dieCutStyle: React.CSSProperties = withDieCutBorder
    ? {
        filter:
          "drop-shadow(0px -4px 0 #ffffff) drop-shadow(0px 4px 0 #ffffff) drop-shadow(-4px 0px 0 #ffffff) drop-shadow(4px 0px 0 #ffffff)",
      }
    : {};

  return (
    <div
      className={`draggable ${draggable ? "" : "not-draggable"} ${className}`}
      ref={dragTargetRef}
      style={{ ...cssVars, ...style }}
    >
      <svg
        width="0"
        height="0"
        className="absolute pointer-events-none"
        style={{ position: "absolute", width: 0, height: 0 }}
      >
        <defs>
          <filter id={pointLightId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feSpecularLighting
              result="spec"
              in="blur"
              specularExponent="100"
              specularConstant={lightingIntensity}
              lightingColor="white"
            >
              <fePointLight ref={pointLightRef} x="100" y="100" z="300" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceGraphic" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" />
          </filter>

          <filter id={pointLightFlippedId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feSpecularLighting
              result="spec"
              in="blur"
              specularExponent="100"
              specularConstant={lightingIntensity * 7}
              lightingColor="white"
            >
              <fePointLight
                ref={pointLightFlippedRef}
                x="100"
                y="100"
                z="300"
              />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceGraphic" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" />
          </filter>

          <filter id={dropShadowId} x="-60%" y="-60%" width="220%" height="220%">
            <feDropShadow
              dx="2"
              dy="5"
              stdDeviation={3.5 * shadowIntensity}
              floodColor="black"
              floodOpacity={shadowIntensity}
            />
          </filter>

          <filter id={expandAndFillId} x="-60%" y="-60%" width="220%" height="220%">
            <feMorphology
              operator={withDieCutBorder ? "dilate" : "erode"}
              radius={withDieCutBorder ? "1.5" : "0"}
              in="SourceAlpha"
              result="expanded"
            />
            <feOffset dx="0" dy="0" in="expanded" result="shape" />
            <feFlood floodColor={backColor} result="flood" />
            <feComposite operator="in" in="flood" in2="shape" />
          </filter>
        </defs>
      </svg>

      <div className="sticker-container" ref={containerRef}>
        <div
          className="sticker-main"
          style={{ filter: `url(#${dropShadowId})` }}
        >
          <div
            className="sticker-lighting"
            style={{ filter: `url(#${pointLightId})` }}
          >
            <img
              src={imageSrc}
              alt=""
              className="sticker-image"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              style={dieCutStyle}
              loading="lazy"
            />
          </div>
        </div>

        <div className="flap">
          <div
            className="flap-lighting"
            style={{ filter: `url(#${pointLightFlippedId})` }}
          >
            <img
              src={imageSrc}
              alt=""
              className="flap-image"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              style={{ filter: `url(#${expandAndFillId})` }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
