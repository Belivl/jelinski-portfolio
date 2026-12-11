import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cn } from "@/lib/utils";
import { MetalStudio } from "./three/MetalStudio";

/*
 * A small brushed-gold cube. Far from the pointer it drifts and turns slowly; as the pointer
 * comes within PROXIMITY px it blends into a pose that turns toward the cursor. A click gives
 * it a spin kick that briefly overrides the tracking. Dragging spins it in place by hand; on
 * release it keeps the throw's direction and speed, slows down, then eases back into the idle
 * spin. RoundedBoxGeometry keeps box-style
 * per-face UVs, so `anisotropy` brushes each face in one straight direction, and the narrow
 * bevels catch the light strips as thin glints along the edges.
 */

const PROXIMITY = 280; // px from the cube's edge where cursor tracking starts
const TRACK_ANGLE = 0.9; // max turn toward the cursor, radians
const BASE_POSE = new THREE.Euler(0.6, 0.75, 0); // corner-forward, so it reads as 3D at rest

const DRAG_RAD_PER_PX = 0.012; // how far a drag turns the cube
const MAX_SPIN = 28; // rad/s, cap on a throw
const SPIN_FRICTION = 1.5; // higher stops a throw sooner
const SETTLE_SPEED = 0.8; // rad/s; below this the cube starts easing back to its idle spin

type Pointer = { x: number; y: number } | null;

/** Drag state shared between the DOM handlers and the render loop. */
interface Drag {
  active: boolean;
  /** Rotation from pointer moves not yet applied, in radians around screen X and Y. */
  pendingX: number;
  pendingY: number;
  /** Measured angular velocity of the drag, rad/s. */
  vx: number;
  vy: number;
  /** Set on release: the velocity to throw the cube with. */
  thrown: boolean;
}

function Cube({
  kickRef,
  dragRef,
  pointerRef,
  wrapRef,
  animate,
}: {
  kickRef: React.RefObject<number>;
  dragRef: React.RefObject<Drag>;
  pointerRef: React.RefObject<Pointer>;
  wrapRef: React.RefObject<HTMLDivElement | null>;
  animate: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const spin = useRef(0); // extra angular velocity from clicks, decays to 0
  const idle = useRef({ x: BASE_POSE.x, y: BASE_POSE.y });
  const look = useRef({ x: 0, y: 0, weight: 0 }); // smoothed cursor direction + proximity
  const time = useRef(0);
  const throwSpin = useRef({ x: 0, y: 0 }); // angular velocity after a throw, rad/s
  const tmp = useMemo(
    () => ({
      handQ: new THREE.Quaternion(), // rotation added by hand, eased back to identity
      stepQ: new THREE.Quaternion(),
      axis: new THREE.Vector3(),
      identity: new THREE.Quaternion(),
      idleQ: new THREE.Quaternion(),
      lookQ: new THREE.Quaternion(),
      tiltQ: new THREE.Quaternion(),
      baseQ: new THREE.Quaternion().setFromEuler(BASE_POSE),
      euler: new THREE.Euler(),
    }),
    [],
  );

  const geometry = useMemo(() => new RoundedBoxGeometry(1.25, 1.25, 1.25, 4, 0.05), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#e2b866", // same gold as the Belial coin
        metalness: 1,
        roughness: 0.3,
        anisotropy: 0.85,
        anisotropyRotation: Math.PI / 2,
        clearcoat: 0.3,
        clearcoatRoughness: 0.2,
      }),
    [],
  );
  useEffect(() => () => (geometry.dispose(), material.dispose()), [geometry, material]);

  useFrame((_, rawDelta) => {
    const mesh = ref.current;
    const wrap = wrapRef.current;
    if (!mesh || !wrap) return;
    const delta = Math.min(rawDelta, 1 / 20);
    time.current += delta;

    if (kickRef.current) {
      spin.current += kickRef.current;
      kickRef.current = 0;
    }
    spin.current *= Math.exp(-2.4 * delta);

    // Idle tumble (plus any click spin)
    const omega = (animate ? 0.45 : 0) + spin.current;
    idle.current.y += omega * delta;
    idle.current.x += omega * 0.55 * delta;
    tmp.idleQ.setFromEuler(tmp.euler.set(idle.current.x, idle.current.y, 0));

    // Cursor direction and proximity, relative to the cube's on-screen centre
    const pointer = pointerRef.current;
    let tx = look.current.x;
    let ty = look.current.y;
    let targetWeight = 0;
    if (pointer) {
      const r = wrap.getBoundingClientRect();
      const dx = pointer.x - (r.left + r.width / 2);
      const dy = pointer.y - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      targetWeight = THREE.MathUtils.clamp(1 - (dist - r.width / 2) / PROXIMITY, 0, 1);
      tx = THREE.MathUtils.clamp(dx / PROXIMITY, -1, 1);
      ty = THREE.MathUtils.clamp(dy / PROXIMITY, -1, 1);
    }
    look.current.x = THREE.MathUtils.damp(look.current.x, tx, 6, delta);
    look.current.y = THREE.MathUtils.damp(look.current.y, ty, 6, delta);
    look.current.weight = THREE.MathUtils.damp(look.current.weight, targetWeight, 5, delta);

    // Look pose: the resting corner pose, turned toward the cursor
    // (+x turns the front face right, +y screen-down tilts it down).
    tmp.tiltQ.setFromEuler(tmp.euler.set(look.current.y * TRACK_ANGLE, look.current.x * TRACK_ANGLE, 0));
    tmp.lookQ.multiplyQuaternions(tmp.tiltQ, tmp.baseQ);

    // Hand spin: follow the drag, then coast with the throw's velocity and slow down
    const drag = dragRef.current;
    if (drag.thrown) {
      throwSpin.current = { x: drag.vx, y: drag.vy };
      drag.thrown = false;
    }
    let turnX = 0;
    let turnY = 0;
    if (drag.active) {
      turnX = drag.pendingX;
      turnY = drag.pendingY;
      drag.pendingX = drag.pendingY = 0;
      throwSpin.current = { x: 0, y: 0 };
    } else {
      const friction = Math.exp(-SPIN_FRICTION * delta);
      throwSpin.current.x *= friction;
      throwSpin.current.y *= friction;
      turnX = throwSpin.current.x * delta;
      turnY = throwSpin.current.y * delta;
    }
    const turn = Math.hypot(turnX, turnY);
    if (turn > 1e-6) {
      // Screen-space axis: dragging right turns around Y, dragging down around X
      tmp.axis.set(turnX, turnY, 0).normalize();
      tmp.stepQ.setFromAxisAngle(tmp.axis, turn);
      tmp.handQ.premultiply(tmp.stepQ);
    }
    const handSpeed = Math.hypot(throwSpin.current.x, throwSpin.current.y);
    if (!drag.active && handSpeed < SETTLE_SPEED) {
      tmp.handQ.slerp(tmp.identity, 1 - Math.exp(-2.2 * delta));
    }

    // A click spin or a hand spin briefly wins over tracking so you can see it
    const busy = drag.active ? 1 : Math.min(1, Math.max(Math.abs(spin.current) / 3, handSpeed / 3));
    const weight = look.current.weight * (1 - busy);
    mesh.quaternion.slerpQuaternions(tmp.idleQ, tmp.lookQ, weight).premultiply(tmp.handQ);

    mesh.position.y = animate ? Math.sin(time.current * 1.4) * 0.08 : 0;
  });

  return <mesh ref={ref} geometry={geometry} material={material} />;
}

export function MetalCube3D({
  size = 112,
  label,
  className,
}: {
  size?: number;
  /** Accessible name for the spin button. */
  label: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const kick = useRef(0);
  const drag = useRef<Drag>({ active: false, pendingX: 0, pendingY: 0, vx: 0, vy: 0, thrown: false });
  // Last pointer sample of the current press, and whether it moved enough to count as a drag
  const press = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const pointer = useRef<Pointer>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "150px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Track the pointer page-wide while the cube is on screen.
  useEffect(() => {
    if (!inView) return;
    const onMove = (e: PointerEvent) => (pointer.current = { x: e.clientX, y: e.clientY });
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) pointer.current = null; // left the window
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
    };
  }, [inView]);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    press.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = press.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.moved && Math.hypot(dx, dy) < 4) return; // still a click
    const d = drag.current;
    if (!p.moved) {
      p.moved = true;
      d.active = true;
      d.vx = d.vy = 0;
    }
    const dt = Math.max((e.timeStamp - p.t) / 1000, 1 / 240);
    const ax = dy * DRAG_RAD_PER_PX;
    const ay = dx * DRAG_RAD_PER_PX;
    d.pendingX += ax;
    d.pendingY += ay;
    // Smoothed velocity, so one jittery sample doesn't decide the throw
    d.vx = THREE.MathUtils.clamp(d.vx * 0.4 + (ax / dt) * 0.6, -MAX_SPIN, MAX_SPIN);
    d.vy = THREE.MathUtils.clamp(d.vy * 0.4 + (ay / dt) * 0.6, -MAX_SPIN, MAX_SPIN);
    press.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: true };
  };

  const endPress = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = press.current;
    press.current = null;
    if (!p?.moved) return;
    const d = drag.current;
    d.active = false;
    // Held still before letting go: no throw
    if (e.timeStamp - p.t > 90) d.vx = d.vy = 0;
    d.thrown = true;
    suppressClick.current = true; // the click that follows a drag is not a spin kick
  };

  return (
    <div
      ref={wrapRef}
      className={cn("relative", className)}
      style={{ width: size, height: size, filter: "drop-shadow(0 14px 16px rgba(0,0,0,0.45))" }}
    >
      <button
        type="button"
        aria-label={label}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          kick.current += 9;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPress}
        onPointerCancel={endPress}
        className="block size-full cursor-grab touch-none select-none active:cursor-grabbing rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 4.2], fov: 30 }}
          style={{ pointerEvents: "none" }}
        >
          <MetalStudio tone="warm" intensity={1.4} />
          <directionalLight position={[3, 4, 5]} intensity={0.5} />
          <Cube kickRef={kick} dragRef={drag} pointerRef={pointer} wrapRef={wrapRef} animate={!reduceMotion} />
        </Canvas>
      </button>
    </div>
  );
}
