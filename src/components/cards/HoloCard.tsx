import { useState, useRef, useEffect, useMemo, type PointerEvent as ReactPointerEvent } from "react";
import type { CollectionCard } from "../../../convex/cardModel";
import "./binder.css";
import "./holo.css";

interface HoloCardProps {
  card: CollectionCard;
  onClick?: () => void;
  label?: string;
  isModal?: boolean;
  isPreview?: boolean;
  viewTransitionName?: string;
  slotIndex?: number;
}

export function HoloCard({
  card,
  onClick,
  label,
  isModal = false,
  isPreview = false,
  viewTransitionName,
  slotIndex = 0,
}: HoloCardProps) {
  const hitboxRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // Deterministic cosmos star pattern offset based on card ID
  const cosmosBg = useMemo(() => {
    const seed = card.id || card.name || "default";
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const rx = Math.abs(hash % 734);
    const ry = Math.abs((hash >> 3) % 1280);
    return `${rx}px ${ry}px`;
  }, [card.id, card.name]);

  const hasStaticOpacity = isModal || isPreview;

  // Spring/lerp animation targets & current values
  const target = useRef({
    rx: 0,
    ry: 0,
    px: 50,
    py: 50,
    fromLeft: 0.5,
    fromTop: 0.5,
    fromCenter: 0,
    opacity: hasStaticOpacity ? 0.75 : 0,
  });

  const current = useRef({
    rx: 0,
    ry: 0,
    px: 50,
    py: 50,
    fromLeft: 0.5,
    fromTop: 0.5,
    fromCenter: 0,
    opacity: hasStaticOpacity ? 0.75 : 0,
  });

  const rafId = useRef<number | null>(null);
  const isInteracting = useRef(false);

  const startAnimation = () => {
    if (rafId.current !== null) return;

    const tick = () => {
      const el = cardRef.current;
      if (!el) {
        rafId.current = null;
        return;
      }

      // Smooth spring lerp factor: 0.12 gives physical weight without lag
      const factor = 0.12;
      current.current.rx += (target.current.rx - current.current.rx) * factor;
      current.current.ry += (target.current.ry - current.current.ry) * factor;
      current.current.px += (target.current.px - current.current.px) * factor;
      current.current.py += (target.current.py - current.current.py) * factor;
      current.current.fromLeft += (target.current.fromLeft - current.current.fromLeft) * factor;
      current.current.fromTop += (target.current.fromTop - current.current.fromTop) * factor;
      current.current.fromCenter += (target.current.fromCenter - current.current.fromCenter) * factor;
      current.current.opacity += (target.current.opacity - current.current.opacity) * factor;

      el.style.setProperty("--rotate-x", `${current.current.ry.toFixed(2)}deg`);
      el.style.setProperty("--rotate-y", `${current.current.rx.toFixed(2)}deg`);
      el.style.setProperty("--pointer-x", `${current.current.px.toFixed(2)}%`);
      el.style.setProperty("--pointer-y", `${current.current.py.toFixed(2)}%`);
      el.style.setProperty("--pointer-from-left", `${current.current.fromLeft.toFixed(3)}`);
      el.style.setProperty("--pointer-from-top", `${current.current.fromTop.toFixed(3)}`);
      el.style.setProperty("--pointer-from-center", `${current.current.fromCenter.toFixed(3)}`);
      el.style.setProperty("--card-opacity", `${current.current.opacity.toFixed(2)}`);

      // Check if animation has settled close enough to target
      const delta =
        Math.abs(target.current.rx - current.current.rx) +
        Math.abs(target.current.ry - current.current.ry) +
        Math.abs(target.current.px - current.current.px) +
        Math.abs(target.current.py - current.current.py) +
        Math.abs(target.current.opacity - current.current.opacity);

      if (delta > 0.05 || isInteracting.current) {
        rafId.current = requestAnimationFrame(tick);
      } else {
        rafId.current = null;
      }
    };

    rafId.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = cardRef.current;
    if (el) {
      el.style.setProperty("--cosmosbg", cosmosBg);
      if (card.foilMaskImage) {
        el.style.setProperty("--foil-mask", `url("${card.foilMaskImage}")`);
      } else {
        el.style.removeProperty("--foil-mask");
      }
      if (isModal) {
        el.style.setProperty("--card-opacity", "0.85");
      }
    }
    return () => {
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
      }
    };
  }, [cosmosBg, isModal, card.foilMaskImage]);

  const handlePointerMove = (e: ReactPointerEvent) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hitbox = hitboxRef.current;
    if (!hitbox) return;

    // Measured on the stationary, non-rotating hitbox to avoid any feedback oscillation
    const rect = hitbox.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

    const center = { x: x - 50, y: y - 50 };
    const maxTilt = isModal ? 22 : 15;

    target.current.rx = -((center.y / 50) * maxTilt);
    target.current.ry = (center.x / 50) * maxTilt;
    target.current.px = x;
    target.current.py = y;
    target.current.fromLeft = x / 100;
    target.current.fromTop = y / 100;
    target.current.fromCenter = Math.min(1, Math.hypot(center.x, center.y) / 50);
    target.current.opacity = isModal ? 1 : 0.95;

    if (cardRef.current) {
      cardRef.current.classList.add("interacting");
    }

    startAnimation();
  };

  const handlePointerEnter = (e: ReactPointerEvent) => {
    isInteracting.current = true;
    handlePointerMove(e);
  };

  const handlePointerDown = (e: ReactPointerEvent) => {
    isInteracting.current = true;
    if (isModal) {
      try {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
    }
    handlePointerMove(e);
  };

  const handlePointerLeave = () => {
    isInteracting.current = false;
    if (cardRef.current) {
      cardRef.current.classList.remove("interacting");
    }

    target.current.rx = 0;
    target.current.ry = 0;
    target.current.px = 50;
    target.current.py = 50;
    target.current.fromLeft = 0.5;
    target.current.fromTop = 0.5;
    target.current.fromCenter = 0;
    target.current.opacity = isModal ? 0.85 : 0;

    startAnimation();
  };

  const handlePointerUp = (e: ReactPointerEvent) => {
    if (isModal || isPreview) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }
    }
    handlePointerLeave();
  };

  const effectiveFoil = card.foil && card.foilStyle !== "none";
  const foilStyle = card.foilStyle ?? "cosmos";
  const hasFoilMask = Boolean(card.foilMaskImage && card.foilMaskImage.trim().length > 0);
  const foilArea = card.foilArea ?? (hasFoilMask ? "mask" : "art");
  const rarity = effectiveFoil ? `rare holo ${foilStyle}` : "normal";

  const cardClasses = [
    "binder-card",
    isModal ? "binder-card--modal" : "",
    isPreview ? "binder-card--preview" : "",
    effectiveFoil ? "is-foil" : "",
    hasFoilMask ? "has-foil-mask masked" : "",
    `card-clip-${foilArea}`,
  ]
    .filter(Boolean)
    .join(" ");

  const hasImage = Boolean(card.image && card.image.trim().length > 0);

  const cardContent = (
    <div className="card__translater">
      <div className="card__rotator">
        {failed || !hasImage ? (
          <span className="binder-card-fallback flex flex-col items-center justify-center p-4 text-center">
            <span className="font-semibold text-sm text-neutral-200">
              {card.name || "Select or lookup a card"}
            </span>
            <small className="text-xs text-neutral-400 mt-1">
              {card.game || "Pokémon"}
            </small>
            {!hasImage && (
              <span className="text-[10px] uppercase tracking-wider text-amber-400/80 mt-2 px-2 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
                Awaiting Card Art
              </span>
            )}
          </span>
        ) : (
          <img
            key={card.image}
            src={card.image}
            alt={card.name}
            loading={isModal || isPreview ? "eager" : "lazy"}
            onError={() => setFailed(true)}
            draggable={false}
            className="card__image"
          />
        )}
        {!failed && hasImage && (
          <>
            {effectiveFoil && (
              <span className="card__shine" />
            )}
            <span className="card__glare" />
          </>
        )}
      </div>
    </div>
  );

  const isInteractive = !isModal && !isPreview;

  const handleCardActivate = () => {
    if (!onClick) return;
    isInteracting.current = false;
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current);
      rafId.current = null;
    }
    target.current.rx = 0;
    target.current.ry = 0;
    target.current.opacity = 0;
    current.current.rx = 0;
    current.current.ry = 0;
    current.current.opacity = 0;
    const el = cardRef.current;
    if (el) {
      el.classList.remove("interacting");
      el.style.setProperty("--rotate-x", "0deg");
      el.style.setProperty("--rotate-y", "0deg");
      el.style.setProperty("--card-opacity", "0");
    }
    onClick();
  };

  return (
    <div
      ref={hitboxRef}
      className={`binder-card-hitbox ${isModal ? "binder-card-hitbox--modal" : ""} ${isPreview ? "binder-card-hitbox--preview" : ""}`}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={label ?? card.name}
      onClick={isInteractive ? handleCardActivate : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardActivate();
              }
            }
          : undefined
      }
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        ref={cardRef}
        className={cardClasses}
        data-rarity={rarity}
        style={{
          ["--slot-index" as string]: slotIndex,
          ...(viewTransitionName ? { viewTransitionName } : {}),
        }}
      >
        {cardContent}
      </div>
    </div>
  );
}
