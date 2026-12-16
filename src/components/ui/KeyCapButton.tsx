import React, { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { playKeyPress } from "@/lib/mechanicalAudio";
import { track, type TrackData } from "@/lib/analytics";
import { KEYCAP_SOCKET, keycapBezel, keycapFace } from "./keycap/styles";
import "./SpecularButton.css";
import { usePerfLite } from "@/lib/performance";

const PAD = 20;

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform float uRadius;
uniform float uAngle;
uniform float uPx;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform float uShineSize;
uniform float uShineFade;
uniform float uThickness;
uniform float uBaseWidth;

out vec4 fragColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float shapeSDF(vec2 p) { return sdRoundedRect(p, uHalfSize, uRadius); }

float gaussianLine(float d, float sigma) {
  float x = d / (sigma + 1e-6);
  float k = mix(1.0, 1.6, smoothstep(0.0, 1.5, x));
  return exp(-k * x * x);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = shapeSDF(p);
  vec2 L = vec2(cos(uAngle), sin(uAngle));

  // Base stroke hugging the edge for a sense of thickness
  float base = (1.0 - smoothstep(0.0, uBaseWidth, abs(d))) * 0.45;

  // Symmetric specular reflection along straight and rounded edges
  vec2 nEll = normalize(p / (uHalfSize * uHalfSize) + 1e-6);
  float phi = acos(clamp(abs(dot(nEll, L)), 0.0, 1.0));
  float rim = 1.0 - smoothstep(uShineSize - uShineFade, uShineSize + uShineFade + 1e-4, phi);
  float line = gaussianLine(d, uThickness);
  float edgeClamp = 1.0 - smoothstep(0.5 * uPx, 3.0 * uPx, abs(d));
  float hi = line * rim * edgeClamp * uIntensity;

  vec3 col = uBaseColor * base + uLineColor * hi;
  float a = clamp(base + hi, 0.0, 1.0);
  fragColor = vec4(col, a);
}
`;

export type KeyCapVariant = "dark" | "gold" | "active";
export type KeyCapSize =
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "icon"
  | "icon-sm"
  | "auto";

export interface KeyCapButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "size"
> {
  /** Visual variant */
  variant?: KeyCapVariant;
  /** Button sizing preset */
  size?: KeyCapSize;
  /** Active / pressed-in toggle state */
  active?: boolean;
  /** Whether to nest inside an individual KeyCapSocket well */
  withSocket?: boolean;
  /** Custom classes for the socket housing when withSocket is true */
  socketClassName?: string;
  /** Custom classes for the outer button */
  className?: string;
  /** Custom classes for the bezel chassis */
  bezelClassName?: string;
  /** Custom classes for the inner keycap face */
  innerClassName?: string;
  /** Navigation destination (renders React Router Link) */
  to?: string;
  /** External link destination (renders <a>) */
  href?: string;
  /** Target attribute for links */
  target?: string;
  /** Rel attribute for links */
  rel?: string;
  /** Disable the mechanical click audio feedback */
  disableSound?: boolean;
  /** Specular border glow (WebGL OGL Engine) */
  specular?: boolean;
  specularLineColor?: string;
  specularBaseColor?: string;
  specularIntensity?: number;
  specularThickness?: number;
  specularSpeed?: number;
  /** Click handler */
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
  /** Umami event sent on click (see src/lib/analytics.ts for the event list) */
  trackEvent?: string;
  trackData?: TrackData;
  children?: React.ReactNode;
}

const SIZE_STYLES: Record<KeyCapSize, { wrapper: string; face: string }> = {
  sm: {
    wrapper: "h-7 text-[11px] rounded-[7px]",
    face: "px-2.5 rounded-[5px] text-[11px]",
  },
  md: {
    wrapper: "h-9 text-xs rounded-[9px]",
    face: "px-4 rounded-[6px] text-xs font-medium tracking-wider uppercase",
  },
  lg: {
    wrapper: "h-10 text-xs rounded-[9px]",
    face: "px-5 rounded-[6px] text-xs font-medium tracking-wider uppercase",
  },
  xl: {
    wrapper: "h-11 text-sm rounded-[10px]",
    face: "px-6 rounded-[7px] text-sm font-semibold tracking-wider",
  },
  "icon-sm": {
    wrapper: "w-7 h-7 rounded-[7px]",
    face: "w-full h-full p-0 rounded-[5px]",
  },
  icon: {
    wrapper: "w-9 h-9 rounded-[9px]",
    face: "w-full h-full p-0 rounded-[6px]",
  },
  auto: {
    wrapper: "rounded-[9px]",
    face: "rounded-[6px]",
  },
};

const MotionLink = motion.create(Link);

/**
 * Universal tactile KeyCap Button component.
 * Features realistic mechanical travel, chamfered metallic bezel chassis,
 * recessed socket well housing, multi-layer gold or dark metallic finishes,
 * rotating border specular (WebGL), mouse-following anisotropic reflections,
 * and integrated mechanical click audio feedback.
 */
/**
 * True while a fullscreen overlay (the photo lightbox) covers the page. Gold keycaps underneath
 * skip their mouse-follow shine and glow rendering then, since nobody can see them.
 */
function isPageCovered() {
  return document.documentElement.hasAttribute("data-overlay-open");
}

export const KeyCapButton = React.forwardRef<any, KeyCapButtonProps>(
  (
    {
      variant = "dark",
      size = "md",
      active = false,
      withSocket = true,
      socketClassName,
      className,
      bezelClassName,
      innerClassName,
      to,
      href,
      target,
      rel,
      type = "button",
      disabled = false,
      disableSound = false,
      specular,
      specularLineColor = "#FFF3B0",
      specularBaseColor = "#78350F",
      specularIntensity = 1.45,
      specularThickness = 1.35,
      specularSpeed = 0.38,
      onClick,
      trackEvent,
      trackData,
      children,
      ...props
    },
    ref,
  ) => {
    const isGold = variant === "gold";
    const isPressed = active || variant === "active";
    const sizeConfig = SIZE_STYLES[size] || SIZE_STYLES.md;
    const isSmall = size === "sm" || size === "icon-sm";
    // Lite mode (weak devices) skips the WebGL glow: it renders every frame while on screen.
    const perfLite = usePerfLite();
    const enableSpecular =
      !perfLite && (specular !== undefined ? specular : isGold && !isSmall);

    const innerRef = useRef<any>(null);
    const fxRef = useRef<HTMLSpanElement>(null);

    // Forward the ref
    useEffect(() => {
      if (!ref) return;
      if (typeof ref === "function") {
        ref(innerRef.current);
      } else {
        (ref as React.MutableRefObject<any>).current = innerRef.current;
      }
    }, [ref]);

    // Motion values for internal anisotropic metallic reflections
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const targetRotation = useMotionValue(0);

    const smoothX = useSpring(mouseX, { stiffness: 100, damping: 20 });
    const smoothY = useSpring(mouseY, { stiffness: 100, damping: 20 });
    const smoothRotation = useSpring(targetRotation, {
      stiffness: 40,
      damping: 15,
    });

    const rotationStyle = useTransform(smoothRotation, (v) => `${v}deg`);
    const mouseXStyle = useTransform(smoothX, (v) => `${v}px`);
    const mouseYStyle = useTransform(smoothY, (v) => `${v}px`);
    const currentAngleRef = useRef(0);

    // Mouse movement tracking for anisotropic highlights and rotation
    useEffect(() => {
      if (!isGold) return;

      const handleMouseMove = (e: MouseEvent) => {
        if (!innerRef.current || isPageCovered()) return;

        const rect = innerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const clampedX = Math.max(0, Math.min(x, rect.width));
        const clampedY = Math.max(0, Math.min(y, rect.height));

        const viewportCenterX = window.innerWidth / 2;
        const viewportCenterY = window.innerHeight / 2;

        const rawAngle =
          Math.atan2(e.clientY - viewportCenterY, e.clientX - viewportCenterX) *
            (180 / Math.PI) +
          90;

        let delta = rawAngle - (currentAngleRef.current % 360);
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;

        const unwrappedAngle = currentAngleRef.current + delta;
        currentAngleRef.current = unwrappedAngle;

        mouseX.set(clampedX);
        mouseY.set(clampedY);
        targetRotation.set(unwrappedAngle);
      };

      window.addEventListener("mousemove", handleMouseMove);
      return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [isGold, mouseX, mouseY, targetRotation]);

    // Specular Border Glow WebGL Engine.
    // Each gold keycap owns a WebGL context and a rAF loop, and the navbar renders one on every
    // page. So: load ogl and build the context only once the button first scrolls into view, and
    // run the loop only while it is on screen and the tab is visible.
    useEffect(() => {
      if (!isGold || !enableSpecular || disabled) return;
      const btn = innerRef.current;
      const fx = fxRef.current;
      if (!btn || !fx) return;

      let cancelled = false;
      let teardown: (() => void) | null = null;
      let started = false;

      const start = async () => {
        const { Renderer, Program, Mesh, Triangle, Color } =
          await import("ogl");
        if (cancelled) return;

        const dpr = window.devicePixelRatio || 1;
        const renderer = new Renderer({
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          dpr,
        });
        const gl = renderer.gl;
        gl.clearColor(0, 0, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const geometry = new Triangle(gl);
        if ((geometry.attributes as { uv?: unknown }).uv) {
          delete (geometry.attributes as { uv?: unknown }).uv;
        }

        const lineC = new Color(specularLineColor);
        const baseC = new Color(specularBaseColor);

        const program = new Program(gl, {
          vertex: VERT,
          fragment: FRAG,
          uniforms: {
            uCenter: { value: [0, 0] },
            uHalfSize: { value: [1, 1] },
            uRadius: { value: 0 },
            uAngle: { value: 2.4 },
            uPx: { value: dpr },
            uLineColor: { value: [lineC.r, lineC.g, lineC.b] },
            uBaseColor: { value: [baseC.r, baseC.g, baseC.b] },
            uIntensity: { value: specularIntensity },
            uShineSize: { value: (14 * Math.PI) / 180 },
            uShineFade: { value: (45 * Math.PI) / 180 },
            uThickness: { value: specularThickness * dpr },
            uBaseWidth: { value: dpr },
          },
        });

        const mesh = new Mesh(gl, { geometry, program });
        gl.canvas.style.pointerEvents = "none";
        fx.appendChild(gl.canvas);

        const sizeRef = { w: 1, h: 1, radius: 8 };
        const resize = () => {
          const rect = btn.getBoundingClientRect();
          const w = rect.width;
          const h = rect.height;
          sizeRef.w = w;
          sizeRef.h = h;
          // Read once per resize, not every frame: getComputedStyle in the rAF loop forced a style recalc each frame
          sizeRef.radius = parseFloat(getComputedStyle(btn).borderRadius) || 8;
          renderer.setSize(w + PAD * 2, h + PAD * 2);
          program.uniforms.uCenter.value = [
            (PAD + w / 2) * dpr,
            (PAD + h / 2) * dpr,
          ];
          program.uniforms.uHalfSize.value = [(w / 2) * dpr, (h / 2) * dpr];
        };

        const ro = new ResizeObserver(resize);
        ro.observe(btn);
        resize();

        let pointerAngle: number | null = null;
        let proximityT = 0;
        const onPointerMove = (e: PointerEvent) => {
          const rect = btn.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
          const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
          const dist = Math.hypot(dx, dy);

          if (dist === 0) {
            const nx = (e.clientX - cx) / (rect.width / 2);
            const ny = (cy - e.clientY) / (rect.height / 2);
            pointerAngle =
              Math.atan2(2 / rect.height, -2 / rect.width) +
              nx * 0.3 +
              ny * 0.15;
          } else {
            pointerAngle = Math.atan2(cy - e.clientY, e.clientX - cx);
          }
          const t = Math.max(0, 1 - dist / 320);
          proximityT = t * t * (3 - 2 * t);
        };
        window.addEventListener("pointermove", onPointerMove);

        let angle = 2.4;
        let idleAngle = 2.4;
        let bright = 0;
        let last = performance.now();
        let raf = 0;

        const update = (now: number) => {
          raf = requestAnimationFrame(update);
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          if (isPageCovered()) return; // hidden under a fullscreen overlay (e.g. the photo lightbox)

          idleAngle += specularSpeed * dt;
          const steer = pointerAngle != null;
          const target =
            steer && pointerAngle != null ? pointerAngle : idleAngle;
          const diff =
            ((target - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          angle += diff * (1 - Math.exp(-dt * 7));

          const brightTarget = 1;
          bright += (brightTarget - bright) * (1 - Math.exp(-dt * 8));

          const computedRadius = sizeRef.radius;

          lineC.set(specularLineColor);
          baseC.set(specularBaseColor);
          program.uniforms.uAngle.value = angle;
          program.uniforms.uRadius.value =
            Math.min(computedRadius, Math.min(sizeRef.w, sizeRef.h) / 2) * dpr;
          program.uniforms.uLineColor.value = [lineC.r, lineC.g, lineC.b];
          program.uniforms.uBaseColor.value = [baseC.r, baseC.g, baseC.b];
          program.uniforms.uIntensity.value =
            specularIntensity * bright * (1 + proximityT * 0.3);
          program.uniforms.uThickness.value = specularThickness * dpr;
          renderer.render({ scene: mesh });
        };
        const play = () => {
          if (raf || !onScreen || document.hidden) return;
          last = performance.now(); // no time jump after a pause
          raf = requestAnimationFrame(update);
        };
        const pause = () => {
          cancelAnimationFrame(raf);
          raf = 0;
        };
        resumeLoop = () => (onScreen && !document.hidden ? play() : pause());
        resumeLoop();

        teardown = () => {
          pause();
          ro.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          if (gl.canvas.parentNode === fx) fx.removeChild(gl.canvas);
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
      };

      let onScreen = false;
      let resumeLoop: () => void = () => {};
      const io = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen && !started) {
            started = true;
            void start();
          }
          resumeLoop();
        },
        { rootMargin: "100px" },
      );
      io.observe(btn);
      const onVisibility = () => resumeLoop();
      document.addEventListener("visibilitychange", onVisibility);

      return () => {
        cancelled = true;
        io.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        teardown?.();
      };
    }, [
      isGold,
      specular,
      enableSpecular,
      disabled,
      specularLineColor,
      specularBaseColor,
      specularIntensity,
      specularThickness,
      specularSpeed,
    ]);

    const handleClick = (e: React.MouseEvent<HTMLElement>) => {
      if (disabled) {
        e.preventDefault();
        return;
      }
      if (!disableSound) {
        playKeyPress();
      }
      if (trackEvent) track(trackEvent, trackData);
      onClick?.(e);
    };

    // Outer interactive element classes
    const wrapperClasses = cn(
      "relative flex items-center justify-center select-none transition-all duration-150 group",
      sizeConfig.wrapper,
      isGold &&
        "hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background",
      disabled
        ? "cursor-not-allowed opacity-40 translate-y-0.5 pointer-events-none shadow-none"
        : isPressed
          ? "cursor-pointer translate-y-0.5 shadow-(--key-cast-press)"
          : // Resting key stands tall: a long soft shadow cast into the socket plus a tight contact shadow.
            // Hover and press step down from it, so the travel reads as the key sinking.
            "cursor-pointer hover:translate-y-px active:translate-y-0.5 shadow-(--key-cast-rest) hover:shadow-(--key-cast-hover) active:shadow-(--key-cast-press)",
      className,
    );

    // Bezel Chassis styling
    const bezelClasses = cn(
      "flex items-center justify-center w-full h-full rounded-lg p-px transition-all duration-150 pointer-events-none",
      disabled
        ? "bg-linear-to-b from-(--key-disabled-bezel-from) to-(--key-disabled-bezel-to) shadow-(--key-bezel-press-shadow)"
        : isGold
          ? isPressed
            ? "bg-linear-to-b from-[#593d0e] via-[#3b2808] to-[#1f1403] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]"
            : "bg-linear-to-b from-[#d8b467] via-[#8c6520] to-[#3d2908] shadow-[0_2px_4px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,250,220,0.65)] group-hover:from-[#ebd08d] group-hover:via-[#a37829] group-hover:to-[#4f360b] group-active:from-[#593d0e] group-active:via-[#3b2808] group-active:to-[#1f1403] group-active:shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]"
          : isPressed
            ? keycapBezel(true)
            : `${keycapBezel(false)} group-active:from-(--key-bezel-press-from) group-active:to-(--key-bezel-press-to) group-active:shadow-(--key-bezel-press-shadow)`,
      bezelClassName,
    );

    // Inner Face styling
    const innerFaceClasses = cn(
      "flex items-center justify-center w-full h-full transition-all duration-150 pointer-events-none",
      sizeConfig.face,
      disabled
        ? "bg-linear-to-b from-(--key-disabled-face-from) to-(--key-disabled-face-to) text-neutral-500 shadow-(--key-face-press-shadow)"
        : isGold
          ? isPressed
            ? "relative overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)]"
            : "relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] group-active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.85)]"
          : isPressed
            ? // No weight change when pressed: a bolder face widens the label and shifts sibling keys
              keycapFace(true)
            : `${keycapFace(false)} group-hover:text-(--key-text-hover) group-active:from-(--key-face-press-from) group-active:to-(--key-face-press-to) group-active:shadow-(--key-face-press-shadow)`,
      innerClassName,
    );

    const motionStyle = isGold
      ? {
          // @ts-ignore
          "--rotation": rotationStyle,
          "--mouse-x": mouseXStyle,
          "--mouse-y": mouseYStyle,
        }
      : undefined;

    // Gold Multi-Layer Specular Metallic Face Content
    const renderInnerContent = () => {
      if (isGold && !disabled) {
        return (
          <motion.div className={innerFaceClasses} style={motionStyle as any}>
            {/* Background Metallic Texture Layers (Exact GoldButton stack, clipped to inner keycap face radius) */}
            <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
              {/* Layer 0: Base Gold */}
              <div className="absolute inset-0 bg-[#FBE5BB]" />

              {/* Layer 1: Radial Waves (Bump Map) */}
              <div
                className="absolute inset-0 opacity-[0.05]"
                style={{
                  background: `
                    repeating-radial-gradient(
                      circle at center,
                      transparent 0,
                      #111 2px,
                      transparent 4px
                    )
                  `,
                }}
              />

              {/* Layer 2: Radial Waves Gradient (Bump Map) */}
              <div
                className="absolute inset-0 opacity-50 mix-blend-soft-light"
                style={{
                  background: `
                    repeating-radial-gradient(
                      circle at center,
                      transparent 0,
                      #111 2px,
                      transparent 5px,
                      #111 7px,
                      transparent 8px,
                      #111 11px,
                      transparent 15px
                    )
                  `,
                }}
              />

              {/* Layer 3: Anisotropic Reflection (Rotating Conic Gradient - Follows Mouse) */}
              <div
                className="absolute inset-0 opacity-50 mix-blend-multiply"
                style={{
                  background: `
                    conic-gradient(
                      from var(--rotation),
                      #000000 0deg,
                      rgba(255,255,255,0.8) 20deg,
                      #000000 40deg,
                      rgba(255,255,255,0.8) 160deg,
                      #000000 200deg,
                      rgba(255,255,255,0.8) 220deg,
                      #000000 240deg,
                      rgba(255,255,255,0.8) 340deg,
                      #000000 360deg
                    )
                  `,
                }}
              />

              {/* Layer 4: Anisotropic Reflection 2 (Rotating Conic Gradient - Follows Mouse) */}
              <div
                className="absolute inset-0 opacity-50 mix-blend-multiply"
                style={{
                  background: `
                    conic-gradient(
                      from var(--rotation),
                      #000000 0deg,
                      transparent 90deg,
                      #000000 180deg,
                      transparent 270deg,
                      #000000 360deg
                    )
                  `,
                }}
              />

              {/* Layer 5: Gold Overlay */}
              <div
                className="absolute inset-0 mix-blend-soft-light pointer-events-none group-hover:bg-[#E6CB99]"
                style={{
                  backgroundColor: "#D9B166",
                  boxShadow: "inset 0 0 30px rgba(0,0,0,0.5)",
                }}
              />

              {/* Layer 6: Gold Tint/Shine */}
              <div
                className="absolute inset-0 mix-blend-soft-light pointer-events-none"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), transparent 60%)",
                }}
              />

              {/* Layer 6.5: Static Bevel Effect */}
              <div
                className="absolute inset-0 pointer-events-none rounded-[inherit] mix-blend-soft-light"
                style={{
                  borderLeft: "2px solid rgba(255, 255, 255, 0.6)",
                  borderTop: "2px solid rgba(255, 255, 255, 0.8)",
                  borderRight: "2px solid rgba(0, 0, 0, 0.4)",
                  borderBottom: "2px solid rgba(0, 0, 0, 0.9)",
                }}
              />

              {/* Layer 7: Light Responsive Inner Border (Follows --mouse-x and --mouse-y) */}
              <div
                className="absolute inset-0 pointer-events-none rounded-[inherit] border-amber-900/40 border-2 mix-blend-soft-light"
                style={{
                  background: `radial-gradient(150px circle at var(--mouse-x) var(--mouse-y), rgba(233, 202, 115, 0.9), rgba(0, 0, 0, 0.4) 100%)`,
                  padding: "2px",
                  mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  WebkitMask:
                    "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                  maskComposite: "exclude",
                  WebkitMaskComposite: "xor",
                }}
              />
            </div>

            {/* Etched Typography with dark contrast */}
            <div className="textStrokeGOLD relative z-40 flex items-center justify-center gap-2">
              <div className="relative flex items-center justify-center gap-1.5 font-black text-md uppercase goldTxtStroke bg-gray-900 whitespace-nowrap">
                {children}
              </div>
            </div>
          </motion.div>
        );
      }

      return <div className={innerFaceClasses}>{children}</div>;
    };

    // Interactive button or link
    let keycapElement: React.ReactElement;

    if (to) {
      keycapElement = (
        <MotionLink
          ref={innerRef}
          to={to}
          target={target}
          rel={rel}
          onClick={handleClick}
          className={wrapperClasses}
          style={motionStyle as any}
          {...(props as any)}
        >
          <div className={bezelClasses}>{renderInnerContent()}</div>
          {isGold && enableSpecular && !disabled && (
            <span
              ref={fxRef}
              className="specular-button__fx !z-30 pointer-events-none"
              aria-hidden="true"
            />
          )}
        </MotionLink>
      );
    } else if (href) {
      keycapElement = (
        <motion.a
          ref={innerRef}
          href={href}
          target={target}
          rel={rel}
          onClick={handleClick}
          className={wrapperClasses}
          style={motionStyle as any}
          {...(props as any)}
        >
          <div className={bezelClasses}>{renderInnerContent()}</div>
          {isGold && enableSpecular && !disabled && (
            <span
              ref={fxRef}
              className="specular-button__fx !z-30 pointer-events-none"
              aria-hidden="true"
            />
          )}
        </motion.a>
      );
    } else {
      keycapElement = (
        <motion.button
          ref={innerRef}
          type={type}
          disabled={disabled}
          onClick={handleClick}
          className={wrapperClasses}
          style={motionStyle as any}
          {...(props as any)}
        >
          <div className={bezelClasses}>{renderInnerContent()}</div>
          {isGold && enableSpecular && !disabled && (
            <span
              ref={fxRef}
              className="specular-button__fx !z-30 pointer-events-none"
              aria-hidden="true"
            />
          )}
        </motion.button>
      );
    }

    if (withSocket) {
      return (
        <KeyCapSocket className={socketClassName}>{keycapElement}</KeyCapSocket>
      );
    }

    return keycapElement;
  },
);

KeyCapButton.displayName = "KeyCapButton";

/**
 * Outer recessed socket well housing for grouping tactile KeyCaps.
 */
export function KeyCapSocket({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center p-1.5 gap-2 rounded-xl select-none transition-all duration-300",
        KEYCAP_SOCKET,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default KeyCapButton;
