import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

/** A visual-only snapshot: the editable original stays mounted and owns all form state. */
export function FoldingLetter({
  source, width, height, panels, fold, curl,
}: {
  source: RefObject<HTMLDivElement | null>;
  width: number;
  height: number;
  panels: number;
  fold: number;
  curl: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const panelHeight = height / panels;

  useLayoutEffect(() => {
    const original = source.current;
    if (!original || !root.current) return;
    const slots = root.current.querySelectorAll<HTMLElement>("[data-paper-snapshot]");
    for (const slot of slots) {
      const snapshot = original.cloneNode(true) as HTMLDivElement;
      // DOM cloning does not reliably retain the live values of form controls.
      const inputs = original.querySelectorAll("input, textarea");
      snapshot.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((input, i) => {
        input.value = (inputs[i] as HTMLInputElement | HTMLTextAreaElement).value;
      });
      snapshot.removeAttribute("style");
      snapshot.removeAttribute("data-inquiry-letter");
      snapshot.removeAttribute("id");
      snapshot.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
      snapshot.style.width = `${width}px`;
      snapshot.style.boxShadow = "none";
      slot.replaceChildren(snapshot);
    }
    return () => slots.forEach((slot) => slot.replaceChildren());
  }, [source, width, height, panels]);

  const panel = (index: number): React.ReactNode => (
    <div
      key={index}
      data-paper-panel={index}
      style={{
        position: "absolute", width, height: panelHeight,
        top: index === 0 ? 0 : panelHeight,
        transformOrigin: "center top",
        transformStyle: "preserve-3d",
        transform: index === 0 ? undefined : `rotateX(${(index % 2 ? -180 : 180) * fold}deg)`,
      }}
    >
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", backfaceVisibility: "hidden", background: "#faf8f2" }}>
        <div data-paper-snapshot style={{ transform: `translateY(${-index * panelHeight}px)` }} />
      </div>
      <div style={{
        position: "absolute", inset: 0, backfaceVisibility: "hidden",
        transform: "rotateX(180deg)", background: "#faf8f2 url(/textures/paper/postcard.webp) repeat",
        backgroundSize: "320px", border: "1px solid #dfdacf",
        filter: "contrast(1.65) brightness(0.97)",
      }} />
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "linear-gradient(180deg, #3b302840, transparent 22%, transparent 80%, #3b302830)",
        opacity: Math.sin(Math.PI * fold) * 0.65,
        transform: "translateZ(0.1px)",
      }} />
      {index + 1 < panels && panel(index + 1)}
    </div>
  );

  const bow = 20 * curl * panelHeight / 120;
  return (
    <div ref={root} aria-hidden="true" inert style={{
      width, height, position: "relative", transformStyle: "preserve-3d",
      // Once folded, curve the exposed edges just like the lab's card outline.
      clipPath: curl > 0 ? `path('M0 0 Q${width / 2} ${bow} ${width} 0 L${width} ${panelHeight} Q${width / 2} ${panelHeight - bow} 0 ${panelHeight} Z')` : undefined,
    }}>
      {panel(0)}
      {curl > 0 && <div style={{
        position: "absolute", top: 0, width, height: panelHeight,
        background: "linear-gradient(90deg, #5558, transparent 20%, transparent 80%, #5558)",
        opacity: curl * 0.65,
      }} />}
    </div>
  );
}
