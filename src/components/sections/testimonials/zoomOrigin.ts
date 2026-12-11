import type { ArchivalCardData } from "./data";

/** Where the modal note zooms out of (and back into): the card's centre and size, relative to the viewport centre. */
export type ZoomOrigin = { x: number; y: number; scale: number };

/** Modal note max width (max-w-3xl) minus the overlay padding, used to scale from the card's width. */
export const MODAL_NOTE_WIDTH = 768;

export function measureCardOrigin(id: ArchivalCardData["id"]): ZoomOrigin | null {
  const el = document.querySelector<HTMLElement>(`[data-testimonial-card="${id}"]`);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const noteWidth = Math.min(MODAL_NOTE_WIDTH, window.innerWidth - 24);
  return {
    x: r.left + r.width / 2 - window.innerWidth / 2,
    y: r.top + r.height / 2 - window.innerHeight / 2,
    scale: r.width / noteWidth,
  };
}
