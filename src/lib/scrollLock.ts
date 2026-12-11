/**
 * Page scroll lock for overlays (lightboxes, modals).
 *
 * Hiding the body's overflow removes the scrollbar, which widens the page and makes the whole
 * layout jump sideways. While locked, the body gets right padding equal to the scrollbar's width,
 * and `--scrollbar-compensation` on <html> carries the same value for fixed-position elements that
 * want to stay put too. Nested locks are reference-counted: the page unlocks when the last one is
 * released.
 */
let lockCount = 0;
let saved: { overflow: string; paddingRight: string } | null = null;

export function lockScroll(): () => void {
  if (lockCount === 0) {
    const { body, documentElement: html } = document;
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };

    if (scrollbarWidth > 0) {
      const basePadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${basePadding + scrollbarWidth}px`;
      html.style.setProperty("--scrollbar-compensation", `${scrollbarWidth}px`);
    }
    body.style.overflow = "hidden";
  }
  lockCount++;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount--;
    if (lockCount === 0 && saved) {
      document.body.style.overflow = saved.overflow;
      document.body.style.paddingRight = saved.paddingRight;
      document.documentElement.style.removeProperty("--scrollbar-compensation");
      saved = null;
    }
  };
}
