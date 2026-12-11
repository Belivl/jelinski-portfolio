import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** How long to wait for a lazy page to render the element a #hash points at. */
const HASH_WAIT_MS = 3000;

export function ScrollToTop() {
  const { pathname, hash, state } = useLocation();
  // Navigations that manage their own scroll (e.g. switching /art sections) pass { keepScroll: true }.
  const keepScroll = (state as { keepScroll?: boolean } | null)?.keepScroll === true;

  useEffect(() => {
    if (keepScroll) return;

    const id = decodeURIComponent(hash.slice(1));
    if (!id) {
      window.scrollTo(0, 0);
      return;
    }

    // /services#opinie, #calculator…: the target lives in a lazy page that may not be mounted
    // yet, so watch the DOM until it appears (or give up and stay at the top).
    const scrollToTarget = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      return Boolean(el);
    };
    if (scrollToTarget()) return;

    window.scrollTo(0, 0);
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) cleanup();
    });
    const timer = window.setTimeout(() => cleanup(), HASH_WAIT_MS);
    const cleanup = () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
    observer.observe(document.body, { childList: true, subtree: true });
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run on pathname/hash change only
  }, [pathname, hash]);

  return null;
}
