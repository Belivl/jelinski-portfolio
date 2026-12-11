export type GearCategory = "prints" | "studio" | "lighting";
export type GearId = "canonSelphy" | "fujiInstax" | "mobileBackdrop" | "octaSoftbox" | "videoLamp" | "reporterFlash";

export interface GearSticker {
  src: string;
  rotate: number;
  width: number;
  peelDirection: number;
  peelBackHoverPct: number;
}

/** On-set gear offered as add-ons (prints, studio) or included (lighting). Copy lives in t.gearShowcase.items. */
export const GEAR: { id: GearId; category: GearCategory; sticker: GearSticker }[] = [
  { id: "canonSelphy", category: "prints", sticker: { src: "/gfx/printer.webp", rotate: 0, width: 110, peelDirection: 30, peelBackHoverPct: 15 } },
  { id: "fujiInstax", category: "prints", sticker: { src: "/gfx/instax.webp", rotate: 8, width: 105, peelDirection: 60, peelBackHoverPct: 15 } },
  { id: "mobileBackdrop", category: "studio", sticker: { src: "/gfx/background.webp", rotate: -4, width: 115, peelDirection: 75, peelBackHoverPct: 25 } },
  { id: "octaSoftbox", category: "lighting", sticker: { src: "/gfx/softbox.webp", rotate: 8, width: 115, peelDirection: 150, peelBackHoverPct: 15 } },
  { id: "videoLamp", category: "lighting", sticker: { src: "/gfx/lamp.webp", rotate: -5, width: 110, peelDirection: 120, peelBackHoverPct: 15 } },
  { id: "reporterFlash", category: "lighting", sticker: { src: "/gfx/flash.webp", rotate: -6, width: 110, peelDirection: -35, peelBackHoverPct: 15 } },
];

/** Corner glow tint: lighting gear reads slightly brighter than prints/studio. */
export const accentFor = (category: GearCategory) =>
  category === "lighting" ? "from-neutral-400/20 to-neutral-400/10" : "from-neutral-500/20 to-neutral-500/10";
