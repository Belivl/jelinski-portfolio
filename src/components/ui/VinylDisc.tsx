import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * A record you can spin by hand. It turns slowly on its own like a platter. Dragging turns it
 * around its centre, and on release it keeps the throw's speed and slows back to the idle spin.
 * A click, Enter or Space gives it a kick.
 *
 * The groove sheen is a conic gradient that does not rotate with the disc: on a real record the
 * anisotropic highlight stays put relative to the light while the vinyl turns under it. It shows
 * as two opposing bright wedges, masked to the grooved ring, and swings toward the cursor when it
 * comes within PROXIMITY px. Everything runs in one rAF loop writing to CSS variables, so React
 * never re-renders while it spins, and the loop pauses while the disc is off screen.
 */

const PROXIMITY = 260; // px from the disc's edge where the light starts following the cursor
const IDLE_SPEED = 24; // deg/s, the platter's resting spin
const KICK = 720; // deg/s added by a click or key press
const MAX_SPEED = 1800; // deg/s, cap on a throw
const FRICTION = 1.1; // higher returns to the idle spin sooner
const REST_LIGHT = 300; // deg, light from the upper left when the cursor is far away
const TAP_SLOP = 4; // px of movement under which a press counts as a click

/** Shortest signed difference between two angles, in degrees. */
function angleDelta(from: number, to: number) {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

export function VinylDisc({
  src,
  size,
  label,
  className,
  style,
}: {
  src: string;
  size: number;
  /** Accessible name, e.g. "Spin the record". */
  label: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLButtonElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  // Shared between the pointer handlers and the render loop
  const state = useRef({
    rotation: 0,
    speed: 0,
    light: REST_LIGHT,
    lightWeight: 0,
    pointer: null as { x: number; y: number } | null,
    drag: null as null | {
      id: number;
      lastAngle: number;
      lastTime: number;
      moved: number;
      startX: number;
      startY: number;
    },
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    const disc = discRef.current;
    const sheen = sheenRef.current;
    if (!wrap || !disc || !sheen) return;

    const s = state.current;
    const idle = reduced ? 0 : IDLE_SPEED;
    if (!reduced) s.speed = idle;

    let raf = 0;
    let last = performance.now();
    let visible = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!s.drag) {
        s.speed += (idle - s.speed) * (1 - Math.exp(-dt * FRICTION));
        s.rotation = (s.rotation + s.speed * dt) % 360;
      }

      // Light direction: toward the cursor when it is close, otherwise the resting angle
      const rect = wrap.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let targetWeight = 0;
      let targetLight = REST_LIGHT;
      if (s.pointer) {
        const dx = s.pointer.x - cx;
        const dy = s.pointer.y - cy;
        const edgeDist = Math.max(0, Math.hypot(dx, dy) - rect.width / 2);
        const t = Math.max(0, 1 - edgeDist / PROXIMITY);
        targetWeight = t * t * (3 - 2 * t);
        targetLight = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0deg = up, like conic-gradient
      }
      s.lightWeight += (targetWeight - s.lightWeight) * (1 - Math.exp(-dt * 6));
      const goal =
        REST_LIGHT + angleDelta(REST_LIGHT, targetLight) * s.lightWeight;
      s.light += angleDelta(s.light, goal) * (1 - Math.exp(-dt * 8));

      // A fast spin smears the grooves a little brighter
      const boost = Math.min(Math.abs(s.speed) / MAX_SPEED, 1);

      disc.style.transform = `rotate(${s.rotation}deg)`;
      sheen.style.setProperty("--light", `${s.light}deg`);
      sheen.style.setProperty(
        "--sheen",
        String(0.32 + 0.18 * s.lightWeight + 0.2 * boost),
      );
    };

    const start = () => {
      if (visible) return;
      visible = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      visible = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? start() : stop(),
    );
    io.observe(wrap);

    const onMove = (e: PointerEvent) => {
      s.pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => {
      s.pointer = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [reduced]);

  const pointerAngle = (e: React.PointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    return (
      (Math.atan2(
        e.clientY - (rect.top + rect.height / 2),
        e.clientX - (rect.left + rect.width / 2),
      ) *
        180) /
      Math.PI
    );
  };

  const kick = () => {
    const s = state.current;
    s.speed = Math.min(s.speed + KICK, MAX_SPEED);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    state.current.drag = {
      id: e.pointerId,
      lastAngle: pointerAngle(e),
      lastTime: performance.now(),
      moved: 0,
      startX: e.clientX,
      startY: e.clientY,
    };
    state.current.speed = 0; // a hand on the record stops it
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    const now = performance.now();
    const angle = pointerAngle(e);
    const delta = angleDelta(d.lastAngle, angle);
    const dt = Math.max((now - d.lastTime) / 1000, 1 / 240);
    s.rotation = (s.rotation + delta) % 360;
    // Smoothed hand speed, used as the throw velocity on release
    s.speed += (delta / dt - s.speed) * 0.35;
    d.lastAngle = angle;
    d.lastTime = now;
    d.moved = Math.max(
      d.moved,
      Math.hypot(e.clientX - d.startX, e.clientY - d.startY),
    );
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const s = state.current;
    const d = s.drag;
    if (!d || d.id !== e.pointerId) return;
    s.drag = null;
    if (d.moved < TAP_SLOP) {
      kick();
      return;
    }
    // A hand held still before letting go drops the record, not throws it
    if (performance.now() - d.lastTime > 80) s.speed = 0;
    s.speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, s.speed));
  };

  return (
    <button
      ref={wrapRef}
      type="button"
      aria-label={label}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          kick();
        }
      }}
      className={cn(
        "absolute cursor-grab touch-none select-none rounded-full outline-none active:cursor-grabbing",
        "drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)] focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2",
        className,
      )}
      style={{ ...style, width: size, height: size }}
    >
      <div ref={discRef} className="size-full will-change-transform">
        <img
          src={src}
          alt=""
          draggable={false}
          className="pointer-events-none size-full"
        />
      </div>
      {/* Fixed light: two opposing wedges on the grooves, clear of the label and the rim */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full mix-blend-screen"
        style={
          {
            "--light": `${REST_LIGHT}deg`,
            "--sheen": "0.32",
            opacity: "var(--sheen)",
            background: `conic-gradient(from calc(var(--light) - 28deg),
              transparent 0deg,
              rgba(255,240,220,0.55) 18deg,
              #fff 28deg,
              rgba(255,240,220,0.55) 38deg,
              transparent 56deg,
              transparent 180deg,
              rgba(255,240,220,0.4) 198deg,
              rgba(255,255,255,0.85) 208deg,
              rgba(255,240,220,0.4) 218deg,
              transparent 236deg,
              transparent 360deg)`,
            maskImage:
              "radial-gradient(circle closest-side, transparent 34%, #000 38%, #000 93%, transparent 96%)",
            WebkitMaskImage:
              "radial-gradient(circle closest-side, transparent 34%, #000 38%, #000 93%, transparent 96%)",
          } as React.CSSProperties
        }
      />
      {/* Hairline groove rings catch a faint, steady glint across the whole surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-25 mix-blend-screen"
        style={{
          background:
            "repeating-radial-gradient(circle closest-side, transparent 0 1.2%, rgba(255,255,255,0.12) 1.35%, transparent 1.6%)",
          maskImage:
            "radial-gradient(circle closest-side, transparent 34%, #000 38%, #000 93%, transparent 96%)",
          WebkitMaskImage:
            "radial-gradient(circle closest-side, transparent 34%, #000 38%, #000 93%, transparent 96%)",
        }}
      />
    </button>
  );
}
