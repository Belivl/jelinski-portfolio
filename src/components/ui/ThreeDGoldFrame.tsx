import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface ThreeDGoldFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Rail thickness per Tailwind breakpoint (viewport width). Keep in step with the
 * padding and inset classes on the frame below: p-5 / sm:p-9 / md:p-[58px].
 */
const RAIL_PHONE = 20;
const RAIL_TABLET = 36;
const RAIL_DESKTOP = 58;

function railThickness(viewportWidth: number) {
  if (viewportWidth < 640) return RAIL_PHONE;
  if (viewportWidth < 768) return RAIL_TABLET;
  return RAIL_DESKTOP;
}

/**
 * Creates an authentic high-roughness, antique burnished gold leaf pattern
 * with micro-flake texture and hand-beaten pitting, completely seamless without dividing lines.
 */
function createRoughGoldPattern(): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // 1. Darker, richer antique gold gradient with high tonal contrast
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#b88616");
  grad.addColorStop(0.25, "#8f5e08");
  grad.addColorStop(0.5, "#d49e22");
  grad.addColorStop(0.75, "#6e4304");
  grad.addColorStop(1, "#a87510");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // 2. Tactile rough gold flakes and micro-pitting (seamless texture)
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 44;
    const flake = Math.random() > 0.93 ? (Math.random() - 0.5) * 65 : 0;

    data[i] = Math.min(255, Math.max(0, data[i] + noise * 0.9 + flake));
    data[i + 1] = Math.min(
      255,
      Math.max(0, data[i + 1] + noise * 0.85 + flake * 0.95),
    );
    data[i + 2] = Math.min(
      255,
      Math.max(0, data[i + 2] + noise * 0.35 + flake * 0.4),
    );
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

/**
 * Draws a high-contrast, multi-tiered baroque molded rail with continuous longitudinal moldings:
 * inner sight edge astragal, deep scotia crevice, grand convex ogee crown, cavetto shadow,
 * and outer torus roll. Continuous and seamless without transverse dividing cuts.
 */
function drawMoldedRail(
  ctx: CanvasRenderingContext2D,
  pattern: CanvasPattern,
  w: number,
  h: number,
  lightIntensity: number,
) {
  ctx.save();

  // Relief line widths are tuned for the desktop rail; thinner rails get finer lines.
  const lw = Math.max(0.5, h / RAIL_DESKTOP);

  // 1. Base antique gold leaf fill
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);

  // 2. High-contrast architectural molding profile from inner edge (y=0) to outer edge (y=h)
  const outerGrad = ctx.createLinearGradient(0, 0, 0, h);
  outerGrad.addColorStop(0, "rgba(18, 10, 2, 0.92)"); // deep sight edge shadow
  outerGrad.addColorStop(0.06, `rgba(255, 240, 155, ${0.75 * lightIntensity})`); // inner bead crest
  outerGrad.addColorStop(0.14, "rgba(50, 30, 4, 0.55)"); // astragal trough
  outerGrad.addColorStop(0.24, "rgba(16, 9, 1, 0.9)"); // deep scotia crevice (maximum contrast)
  outerGrad.addColorStop(0.4, `rgba(255, 240, 160, ${0.45 * lightIntensity})`); // ogee swell
  outerGrad.addColorStop(0.52, `rgba(255, 252, 205, ${0.9 * lightIntensity})`); // ogee specular ridge
  outerGrad.addColorStop(0.68, "rgba(38, 22, 3, 0.72)"); // cavetto crevice shadow
  outerGrad.addColorStop(0.84, `rgba(255, 238, 150, ${0.65 * lightIntensity})`); // outer torus roll
  outerGrad.addColorStop(0.95, `rgba(255, 248, 190, ${0.8 * lightIntensity})`); // outer bevel crest
  outerGrad.addColorStop(1, "rgba(22, 12, 2, 0.95)"); // outer wall drop shadow

  ctx.fillStyle = outerGrad;
  ctx.fillRect(0, 0, w, h);

  // 3. Continuous longitudinal architectural relief lines along rail length (w)
  // Scotia shadow incision line (for rich tactile depth and contrast)
  const scotiaY = h * 0.24;
  ctx.strokeStyle = "rgba(14, 7, 1, 0.85)";
  ctx.lineWidth = 2.5 * lw;
  ctx.beginPath();
  ctx.moveTo(0, scotiaY);
  ctx.lineTo(w, scotiaY);
  ctx.stroke();

  // Ogee crest specular glint line
  const ogeeY = h * 0.52;
  const ogeeGrad = ctx.createLinearGradient(0, ogeeY, w, ogeeY);
  ogeeGrad.addColorStop(0, `rgba(255, 242, 170, ${0.25 * lightIntensity})`);
  ogeeGrad.addColorStop(0.5, `rgba(255, 255, 220, ${0.95 * lightIntensity})`);
  ogeeGrad.addColorStop(1, `rgba(255, 242, 170, ${0.25 * lightIntensity})`);
  ctx.strokeStyle = ogeeGrad;
  ctx.lineWidth = 2 * lw;
  ctx.beginPath();
  ctx.moveTo(0, ogeeY);
  ctx.lineTo(w, ogeeY);
  ctx.stroke();

  // Inner sight edge highlight line
  const sightY = h * 0.06;
  ctx.strokeStyle = `rgba(255, 248, 190, ${0.8 * lightIntensity})`;
  ctx.lineWidth = 1.5 * lw;
  ctx.beginPath();
  ctx.moveTo(0, sightY);
  ctx.lineTo(w, sightY);
  ctx.stroke();

  // Cavetto shadow line
  const cavettoY = h * 0.68;
  ctx.strokeStyle = "rgba(25, 14, 2, 0.6)";
  ctx.lineWidth = 1.5 * lw;
  ctx.beginPath();
  ctx.moveTo(0, cavettoY);
  ctx.lineTo(w, cavettoY);
  ctx.stroke();

  // Outer bevel crest highlight line
  const outerRimY = h * 0.95;
  ctx.strokeStyle = `rgba(255, 245, 175, ${0.7 * lightIntensity})`;
  ctx.lineWidth = 1.5 * lw;
  ctx.beginPath();
  ctx.moveTo(0, outerRimY);
  ctx.lineTo(w, outerRimY);
  ctx.stroke();

  ctx.restore();
}

export function ThreeDGoldFrame({
  children,
  className = "",
}: ThreeDGoldFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Create high-roughness bright yellowish gold pattern
    const patternCanvas = createRoughGoldPattern();
    const pattern = ctx.createPattern(patternCanvas, "repeat");
    if (!pattern) return;

    let width = container.offsetWidth || 1000;
    let height = container.offsetHeight || 800;

    // Cursor tracking for realistic 3D specular light glints
    let targetLightX = width * 0.35;
    let targetLightY = height * 0.25;
    let currentLightX = targetLightX;
    let currentLightY = targetLightY;

    let lastClientX = targetLightX;
    let lastClientY = targetLightY;
    let hasMousePos = false;

    const updateLightPos = () => {
      if (!hasMousePos) return;
      const rect = container.getBoundingClientRect();
      targetLightX = lastClientX - rect.left;
      targetLightY = lastClientY - rect.top;
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      hasMousePos = true;
      updateLightPos();
      schedule();
    };

    const handleScroll = () => {
      if (!hasMousePos) return;
      updateLightPos();
      schedule();
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.offsetWidth;
      height = container.offsetHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateCanvasSize();

    // Draw on demand: a frame is requested only when something changed (size, or the cursor
    // moved the light) and while the frame is on screen. A continuous loop re-uploaded the whole
    // canvas every frame, which made other animations (e.g. the mobile menu) stutter on phones.
    let animId = 0;
    let onScreen = false;

    const schedule = () => {
      if (!animId && onScreen) animId = requestAnimationFrame(render);
    };

    const render = () => {
      animId = 0;

      // Smooth light movement; keep easing until the light settles on its target
      currentLightX += (targetLightX - currentLightX) * 0.08;
      currentLightY += (targetLightY - currentLightY) * 0.08;
      const settled =
        Math.abs(targetLightX - currentLightX) < 0.5 &&
        Math.abs(targetLightY - currentLightY) < 0.5;
      if (settled) {
        currentLightX = targetLightX;
        currentLightY = targetLightY;
      } else {
        schedule();
      }

      ctx.clearRect(0, 0, width, height);

      const thickness = railThickness(window.innerWidth);

      // Calculate specular highlight intensity based on cursor proximity
      const getLightFactor = (cx: number, cy: number) => {
        const dist = Math.hypot(currentLightX - cx, currentLightY - cy);
        return Math.max(0.85, Math.min(1.4, 1.45 - dist / 1100));
      };

      // 1. TOP RAIL (trapezoid clip: (0,0) -> (width,0) -> (width-thickness, thickness) -> (thickness, thickness))
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width - thickness, thickness);
      ctx.lineTo(thickness, thickness);
      ctx.closePath();
      ctx.clip();

      ctx.translate(0, thickness);
      ctx.scale(1, -1);
      drawMoldedRail(
        ctx,
        pattern,
        width,
        thickness,
        getLightFactor(width / 2, thickness / 2),
      );
      ctx.restore();

      // 2. BOTTOM RAIL (trapezoid clip: (thickness, height-thickness) -> (width-thickness, height-thickness) -> (width, height) -> (0, height))
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(thickness, height - thickness);
      ctx.lineTo(width - thickness, height - thickness);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();

      ctx.translate(0, height - thickness);
      drawMoldedRail(
        ctx,
        pattern,
        width,
        thickness,
        getLightFactor(width / 2, height - thickness / 2),
      );
      ctx.restore();

      // 3. LEFT RAIL (trapezoid clip: (0,0) -> (thickness, thickness) -> (thickness, height-thickness) -> (0, height))
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(thickness, thickness);
      ctx.lineTo(thickness, height - thickness);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();

      ctx.translate(thickness, 0);
      ctx.rotate(Math.PI / 2);
      drawMoldedRail(
        ctx,
        pattern,
        height,
        thickness,
        getLightFactor(thickness / 2, height / 2),
      );
      ctx.restore();

      // 4. RIGHT RAIL (trapezoid clip: (width-thickness, thickness) -> (width, 0) -> (width, height) -> (width-thickness, height-thickness))
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(width - thickness, thickness);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, height);
      ctx.lineTo(width - thickness, height - thickness);
      ctx.closePath();
      ctx.clip();

      ctx.translate(width - thickness, height);
      ctx.rotate(-Math.PI / 2);
      drawMoldedRail(
        ctx,
        pattern,
        height,
        thickness,
        getLightFactor(width - thickness / 2, height / 2),
      );
      ctx.restore();

      // 5. CORNER MITER JOINT SEAM LINES (fine diagonal incision with subtle highlight)
      const drawMiterJoint = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
      ) => {
        // Subtle deep shadow crevice
        ctx.strokeStyle = "rgba(18, 9, 2, 0.75)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Subtle specular highlight line next to crevice
        ctx.strokeStyle = "rgba(255, 245, 185, 0.35)";
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(x1 + 0.5, y1 - 0.5);
        ctx.lineTo(x2 + 0.5, y2 - 0.5);
        ctx.stroke();
      };

      // Top-Left Miter (0,0) -> (thickness, thickness)
      drawMiterJoint(0, 0, thickness, thickness);
      // Top-Right Miter (width, 0) -> (width - thickness, thickness)
      drawMiterJoint(width, 0, width - thickness, thickness);
      // Bottom-Left Miter (0, height) -> (thickness, height - thickness)
      drawMiterJoint(0, height, thickness, height - thickness);
      // Bottom-Right Miter (width, height) -> (width - thickness, height - thickness)
      drawMiterJoint(width, height, width - thickness, height - thickness);

      // 6. FINE INNER SIGHT EDGE BEZEL HIGHLIGHT
      const innerX = thickness;
      const innerY = thickness;
      const innerW = Math.max(10, width - thickness * 2);
      const innerH = Math.max(10, height - thickness * 2);

      ctx.strokeStyle = "rgba(255, 246, 185, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(innerX, innerY, innerW, innerH);
    };

    // Resizing clears the canvas, so redraw after every size change
    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
      schedule();
    });
    resizeObserver.observe(container);

    // Only draw while the frame is on screen
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    visibilityObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      visibilityObserver.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative bg-[#141211] p-5 sm:p-9 md:p-[58px] select-none",
        className,
      )}
    >
      {/* Outer Grand Wall Cast Shadow */}
      <div className="-z-10 absolute inset-4 shadow-[10px_60px_50px_rgba(0,0,0,0.9),0_20px_35px_rgba(0,0,0,0.85)] rounded-sm pointer-events-none" />

      {/* Grand Ornate Gilded Gold Frame Canvas (Zero WebGL contexts used, 100% stable!) */}
      <canvas
        ref={canvasRef}
        className="z-30 absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Deep Sight Edge Shadow cast down onto the corkboard interior */}
      <div className="z-20 absolute inset-5 sm:inset-9 md:inset-[58px] shadow-[inset_0_12px_28px_rgba(0,0,0,0.35)] dark:shadow-[inset_0_12px_28px_rgba(0,0,0,0.95)] border border-black/25 dark:border-black/60 pointer-events-none" />

      {/* The Corkboard Content (Untouched inside) */}
      <div className="z-10 relative">{children}</div>
    </div>
  );
}
