import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { cn } from "@/lib/utils";
import { SEASON_TREE, type ZenSeason, type ZenTreeConfig } from "../../../../convex/zenGarden";

/**
 * React wrapper for the `<pixel-play>` web component that ships with the Pixel Play asset
 * pack (public/pixel-play-animated-trees/play/pixel-play.js, FeralUI). The component owns
 * the tree: per-pixel wind physics, tap to shake, drag a branch, leaves blown off by storms.
 *
 * Its public API, which this wrapper drives:
 *   attributes  trees="cherry|maple|bush"  wind="calm|breezy|storm"  direction="left|right"
 *               sky="light|dark"  bones  controls
 *   method      regrow()
 *   event       "shake"  (detail.tree)
 *
 * The script is ~2 MB (≈450 kB gzipped; all three trees are embedded), so it is injected
 * only once the tree nears the viewport, and the element is detached again while far
 * off-screen because its render loop never pauses on its own.
 */

const SCRIPT_SRC = "/pixel-play-animated-trees/play/pixel-play.js";

type PixelPlayElement = HTMLElement & { regrow(): void };

export interface PixelPlayHandle {
  regrow(): void;
}

let loader: Promise<void> | null = null;
function loadPixelPlay(): Promise<void> {
  if (customElements.get("pixel-play")) return Promise.resolve();
  loader ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => void customElements.whenDefined("pixel-play").then(() => resolve());
    script.onerror = () => {
      loader = null; // allow a retry on the next mount
      script.remove();
      reject(new Error("Pixel Play failed to load"));
    };
    document.head.append(script);
  });
  return loader;
}

/**
 * Restyles the component's shadow DOM: no card background or rounding (the tree stands on
 * the page itself), leaves may fly past the box, and vertical swipes over the tree still
 * scroll the page on touch devices (the stock canvas blocks all touch gestures).
 */
const SHADOW_CSS = `
.pixel-play, .pixel-play[data-sky] { background: transparent; border-radius: 0; overflow: visible; }
.pixel-play-canvas { touch-action: pan-y; }
.pixel-play-canvas:focus-visible { outline: 2px solid #c26981; outline-offset: 6px; }
`;

function useDarkTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const root = document.documentElement;
    const mo = new MutationObserver(() => setDark(root.classList.contains("dark")));
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);
  return dark;
}

interface Props {
  /** Picks the tree: sakura → cherry, autumn → gold maple. */
  season: ZenSeason;
  /** Already-resolved tree settings (shuffle applied). */
  config: ZenTreeConfig;
  reducedMotion: boolean;
  /** Accessible name for the tree canvas (the component's own is English-only). */
  label?: string;
  /** Max width in CSS px; scale it by the tree's aspect so every tree draws at the same pixel size. */
  maxWidth?: number;
  className?: string;
  ref?: Ref<PixelPlayHandle>;
}

export function PixelPlayTree({ season, config, reducedMotion, label, maxWidth, className, ref }: Props) {
  const { tree, aspect } = SEASON_TREE[season];
  const hostRef = useRef<HTMLDivElement | null>(null);
  const elRef = useRef<PixelPlayElement | null>(null);
  const [near, setNear] = useState(false);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const dark = useDarkTheme();

  // Reduced motion: the tree holds still (calm) until someone taps or drags it.
  const wind = reducedMotion ? "calm" : config.wind;
  // Latest attributes for the element-creation effect below (declared first, so it runs first).
  const attrs = useRef({ wind, direction: config.direction, bones: config.bones, dark });
  useEffect(() => {
    attrs.current = { wind, direction: config.direction, bones: config.bones, dark };
  });

  useImperativeHandle(ref, () => ({ regrow: () => elRef.current?.regrow() }), []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "400px 0px",
    });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || status !== "idle") return;
    let cancelled = false;
    loadPixelPlay().then(
      () => !cancelled && setStatus("ready"),
      () => !cancelled && setStatus("failed"),
    );
    return () => {
      cancelled = true;
    };
  }, [near, status]);

  // Create the element while near the viewport; removing it stops its render loop.
  // A new season (tree) builds a fresh element rather than swapping the attribute.
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !near || status !== "ready") return;
    const el = document.createElement("pixel-play") as PixelPlayElement;
    const a = attrs.current;
    el.setAttribute("trees", tree);
    el.setAttribute("wind", a.wind);
    el.setAttribute("direction", a.direction);
    el.setAttribute("sky", a.dark ? "dark" : "light");
    el.toggleAttribute("bones", a.bones);
    el.style.setProperty("--pixel-play-radius", "0px");
    host.append(el); // connectedCallback builds the shadow root synchronously
    if (el.shadowRoot) {
      const style = document.createElement("style");
      style.textContent = SHADOW_CSS;
      el.shadowRoot.append(style);
    }
    elRef.current = el;
    return () => {
      el.remove();
      elRef.current = null;
    };
  }, [near, status, tree]);

  // The element exists exactly while this is true; effects below run after the one above.
  const mounted = near && status === "ready";

  // Live attribute updates; the component reacts to each one on its own.
  useEffect(() => {
    const el = elRef.current;
    if (!el || !mounted) return;
    el.setAttribute("wind", wind);
    el.setAttribute("direction", config.direction);
    el.setAttribute("sky", dark ? "dark" : "light");
    el.toggleAttribute("bones", config.bones);
  }, [mounted, wind, config.direction, config.bones, dark]);

  useEffect(() => {
    if (!mounted || !label) return;
    elRef.current?.shadowRoot?.querySelector("canvas")?.setAttribute("aria-label", label);
  }, [mounted, label, tree]); // `tree` → a new element was created

  // Leaves never come back by themselves (a storm can strip the tree bare).
  useEffect(() => {
    if (!mounted || config.regrowSec <= 0) return;
    const id = window.setInterval(() => elRef.current?.regrow(), config.regrowSec * 1000);
    return () => window.clearInterval(id);
  }, [mounted, config.regrowSec]);

  return (
    <div
      ref={hostRef}
      // Reserve the scene's shape (224 px tall per tree) so nothing shifts on load.
      style={{ aspectRatio: aspect, maxWidth }}
      className={cn("relative mx-auto w-full [&>pixel-play]:block", className)}
    >
      {status === "failed" && (
        <img
          src={`/pixel-play-animated-trees/${tree}/${tree}_idle.png`}
          alt=""
          className="absolute inset-x-0 bottom-0 mx-auto w-[86%] [image-rendering:pixelated]"
        />
      )}
    </div>
  );
}
