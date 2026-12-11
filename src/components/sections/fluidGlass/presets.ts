export type GlassMode = "bar" | "lens" | "cube";

/** Physical material of the FluidGlass object. */
export interface GlassMaterial {
  ior: number;
  thickness: number;
  chromaticAberration: number;
  anisotropy: number;
  roughness: number;
  transmission: number;
  color: string;
}

export interface GlassPreset {
  id: string;
  name: string;
  desc: string;
  badge: string;
  props: GlassMaterial;
}

export const PRESETS: GlassPreset[] = [
  {
    id: "apple-vision",
    name: "Apple Vision Pro",
    desc: "Clean, ultra-pure physical glass with subtle dispersion",
    badge: "Default",
    props: {
      ior: 1.15,
      thickness: 10,
      chromaticAberration: 0.08,
      anisotropy: 0.02,
      roughness: 0.0,
      transmission: 1.0,
      color: "#ffffff",
    },
  },
  {
    id: "prismatic-diamond",
    name: "Prismatic Diamond",
    desc: "High refractive index with vivid rainbow caustics",
    badge: "Vivid",
    props: {
      ior: 1.65,
      thickness: 16,
      chromaticAberration: 0.32,
      anisotropy: 0.18,
      roughness: 0.02,
      transmission: 0.98,
      color: "#ffffff",
    },
  },
  {
    id: "gold-champagne",
    name: "Gold Champagne",
    desc: "Warm luxury optics matching portfolio gold accents",
    badge: "Luxury",
    props: {
      ior: 1.35,
      thickness: 8,
      chromaticAberration: 0.14,
      anisotropy: 0.05,
      roughness: 0.04,
      transmission: 0.95,
      color: "#fbbf24",
    },
  },
  {
    id: "cyber-neon",
    name: "Tokyo Cyberpunk",
    desc: "Cold cyan refraction with high anisotropic stretch",
    badge: "Sci-Fi",
    props: {
      ior: 1.25,
      thickness: 12,
      chromaticAberration: 0.28,
      anisotropy: 0.3,
      roughness: 0.01,
      transmission: 1.0,
      color: "#38bdf8",
    },
  },
  {
    id: "smoked-obsidian",
    name: "Smoked Obsidian",
    desc: "Dark tinted optical glass with deep shadows",
    badge: "Stealth",
    props: {
      ior: 1.45,
      thickness: 6,
      chromaticAberration: 0.06,
      anisotropy: 0.01,
      roughness: 0.08,
      transmission: 0.88,
      color: "#94a3b8",
    },
  },
];

export const DEFAULT_NAV_ITEMS = [
  { label: "Home", link: "#" },
  { label: "Gallery", link: "#" },
  { label: "Projects", link: "#" },
  { label: "Services", link: "#" },
  { label: "About", link: "#" },
  { label: "Contact", link: "#" },
];


export const TINTS = [
  { hex: "#ffffff", name: "Pure Crystal" },
  { hex: "#fbbf24", name: "Amber Gold" },
  { hex: "#38bdf8", name: "Cyan Neon" },
  { hex: "#a855f7", name: "Amethyst" },
  { hex: "#94a3b8", name: "Smoked Silver" },
];

/** The JSX snippet for the current setup, as shown by "Copy JSX". */
export function buildFluidGlassJsx(mode: GlassMode, m: GlassMaterial): string {
  return `<div style={{ height: '650px', position: 'relative' }}>
  <FluidGlass
    mode="${mode}"
    ${mode}Props={{
      ior: ${m.ior},
      thickness: ${m.thickness},
      chromaticAberration: ${m.chromaticAberration},
      anisotropy: ${m.anisotropy},
      roughness: ${m.roughness},
      transmission: ${m.transmission},
      color: "${m.color}",
      ${
        mode === "bar"
          ? `navItems: [
        { label: 'Home', link: '/' },
        { label: 'Gallery', link: '/gallery' },
        { label: 'Projects', link: '/art/projects' },
        { label: 'Services', link: '/services' },
        { label: 'About', link: '/about' },
        { label: 'Contact', link: '/contact' },
      ],`
          : ""
      }
    }}
  />
</div>`;
}
