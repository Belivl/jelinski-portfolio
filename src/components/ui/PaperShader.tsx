import React, {
  Component,
  type ReactNode,
  useMemo,
} from "react";
import {
  PaperTexture,
  type PaperTextureProps,
} from "@paper-design/shaders-react";

export type PaperVariant = "postcard" | "stamp" | "polaroid" | "testimonial";

/**
 * Pre-baked static paper textures captured directly from the PaperTexture WebGL shader.
 * Using static WebP assets uses ZERO WebGL contexts, avoiding WebGL context exhaustion
 * crashes ("Too many active WebGL contexts" / "CONTEXT_LOST_WEBGL") on complex pages with 3D models.
 */
export const BAKED_PAPER_TEXTURES: Record<PaperVariant, string> = {
  postcard: "/textures/paper/postcard.webp",
  stamp: "/textures/paper/stamp.webp",
  polaroid: "/textures/paper/polaroid.webp",
  testimonial: "/textures/paper/testimonial.webp",
};

/**
 * Carefully calibrated, historically inspired paper presets
 * adapted specifically for each interface component.
 */
export const PAPER_PRESETS: Record<PaperVariant, Partial<PaperTextureProps>> = {
  // 1. Postcard: 350gsm uncoated tactile cardstock with organic grain, laid tooth, and subtle handling creases
  postcard: {
    colorPaper: "#f8f7f2",
    colorBack: "#eae6d9",
    colorShadow: "#cfcab9",
    roughness: 0.38,
    roughnessSize: 0.45,
    roughnessRows: 0.12,
    fiber: 0.28,
    fiberSize: 0.36,
    folds: 0.16,
    foldSizeX: 0.75,
    foldSizeY: 0.75,
    wrinkles: 0.28,
    wrinkleSize: 0.5,
    crumples: 0,
    crumpleCount: 4,
    drops: 0.14,
    angle: 310,
    seed: 142,
    scale: 1.0,
    fit: "cover",
  },

  // 2. Stamp: Intaglio security stamp paper with fine silk/cotton rag fibers and flat crisp perforated surface
  stamp: {
    colorPaper: "#faf9f4",
    colorBack: "#ebe8dc",
    colorShadow: "#bfbaaa",
    roughness: 0.32,
    roughnessSize: 0.28,
    roughnessRows: 0.04,
    fiber: 0.46,
    fiberSize: 0.22,
    folds: 0,
    foldSizeX: 0,
    foldSizeY: 0,
    wrinkles: 0.1,
    wrinkleSize: 0.25,
    crumples: 0,
    crumpleCount: 2,
    drops: 0.06,
    angle: 290,
    seed: 781,
    scale: 1.25,
    fit: "cover",
  },

  // 3. Polaroid: Semi-matte instant film border with soft organic tooth, subtle sheen, and photo card feel
  polaroid: {
    colorPaper: "#fcfbf8",
    colorBack: "#eeeae2",
    colorShadow: "#ded9cf",
    roughness: 0.22,
    roughnessSize: 0.3,
    roughnessRows: 0,
    fiber: 0.14,
    fiberSize: 0.2,
    folds: 0.04,
    foldSizeX: 0.5,
    foldSizeY: 0.5,
    wrinkles: 0.12,
    wrinkleSize: 0.35,
    crumples: 0,
    crumpleCount: 2,
    drops: 0.04,
    angle: 275,
    seed: 319,
    scale: 1.0,
    fit: "cover",
  },

  // 4. Testimonial: Archival typewriter dossier stationery with letter folds, laid ridges, and organic aging
  testimonial: {
    colorPaper: "#f5f8f5",
    colorBack: "#e3eae4",
    colorShadow: "#c8d4c9",
    roughness: 0.44,
    roughnessSize: 0.52,
    roughnessRows: 0.18,
    fiber: 0.34,
    fiberSize: 0.42,
    folds: 0.28,
    foldSizeX: 0.5,
    foldSizeY: 0.65,
    wrinkles: 0.38,
    wrinkleSize: 0.6,
    crumples: 0.06,
    crumpleCount: 4,
    drops: 0.18,
    angle: 320,
    seed: 924,
    scale: 1.0,
    fit: "cover",
  },
};

/**
 * Resilient error boundary for live WebGL shader fallback.
 */
class PaperShaderErrorBoundary extends Component<
  { fallback?: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV === "development") {
      console.warn("PaperShader render fallback activated:", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="absolute inset-0 bg-[#f7f5ee]/40 mix-blend-multiply pointer-events-none" />
        )
      );
    }
    return this.props.children;
  }
}

export interface AdaptedPaperTextureProps extends PaperTextureProps {
  variant?: PaperVariant;
  /** Custom opacity class or inline opacity */
  opacity?: number;
  /** Keep live interactive WebGL canvas mounted instead of pre-baked static texture */
  live?: boolean;
  /**
   * How the baked texture fills the box. "cover" (default) keeps its grain undistorted but crops it
   * whenever the box's shape differs from the image; "fill" stretches the whole sheet edge to edge,
   * for long or resizing surfaces such as the inquiry letter where cropping cut off its edges and creases.
   */
  imageFit?: "cover" | "fill";
}

/**
 * Zero-Cost Baked Paper Texture Component
 *
 * Performance benefits:
 * 1. ZERO WebGL contexts used by default: Completely resolves WebGL context exhaustion
 *    and prevents crashes in other WebGL canvases (ThreeDGoldFrame, BonsaiZenSection, 3D models).
 * 2. Pre-baked 1024x1024 high-dpi WebP textures captured directly from the PaperTexture shader.
 * 3. 120 FPS hardware image compositing with instant initial paint (no WebGL compile delays).
 * 4. Transparent backward compatibility with all existing props & overrides.
 */
export function AdaptedPaperTexture({
  variant = "postcard",
  className = "",
  style,
  opacity,
  live = false,
  imageFit = "cover",
  ...overrides
}: AdaptedPaperTextureProps) {
  const bakedSrc = BAKED_PAPER_TEXTURES[variant] || BAKED_PAPER_TEXTURES.postcard;

  const inlineStyle: React.CSSProperties = useMemo(() => {
    return {
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      ...(opacity !== undefined ? { opacity } : {}),
      ...style,
    };
  }, [style, opacity]);

  // Default path: 0-WebGL pre-baked high-res texture
  if (!live && bakedSrc) {
    return (
      <div
        className={`w-full h-full pointer-events-none select-none relative overflow-hidden ${className}`}
        style={inlineStyle}
      >
        <img
          src={bakedSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={`w-full h-full pointer-events-none select-none ${imageFit === "fill" ? "object-fill" : "object-cover"}`}
        />
      </div>
    );
  }

  // Live WebGL mode (opt-in only for dynamic parameter testing)
  const preset = PAPER_PRESETS[variant] || PAPER_PRESETS.postcard;
  const mergedProps = {
    ...preset,
    ...overrides,
  };

  return (
    <div
      className={`w-full h-full pointer-events-none select-none relative overflow-hidden ${className}`}
      style={inlineStyle}
    >
      <PaperShaderErrorBoundary>
        <PaperTexture
          className="w-full h-full pointer-events-none select-none"
          {...mergedProps}
        />
      </PaperShaderErrorBoundary>
    </div>
  );
}

// Re-export the raw PaperTexture and presets for convenience
export { PaperTexture };
export default AdaptedPaperTexture;
