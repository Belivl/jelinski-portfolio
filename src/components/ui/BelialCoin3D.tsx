import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MetalStudio } from "./three/MetalStudio";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

/*
 * The Belial coin in three.js. Click (or Enter/Space) to toss it: it flies up and toward the
 * camera in an arc, tumbling a random number of turns with a random spin and wobble, and lands
 * heads or tails at random.
 *
 * The coin is the Blender model in /models/3DCoinBelial.obj (radius 1, axis Y, heads on +Y).
 * Its "Gold" material is the rim; "Logo" is the flat centre disc, UV-mapped 0..1 across it, so
 * /logo.png goes on as the colour map (gold B on blackened metal) and as a bump map for relief.
 * The back (tails) gets /jeli_logo.svg the same way, on a disc laid just over the model's back face.
 * The earlier procedural lathe coin is in _backup/src/components/ui/BelialCoin3D.procedural.tsx.
 */

const COIN_URL = "/models/3DCoinBelial.obj";
const LOGO_URL = "/logo.png";
const BACK_LOGO_URL = "/jeli_logo.svg";

/** The model's flat centre disc: its radius, and how far the back face sits below the middle. */
const FACE_R = 0.715;
const BACK_Z = -0.0527; // back face is at -0.0524; a hair outside it

/**
 * Tails artwork: the white jeli logo centred on the same near-black ground as /logo.png, so the
 * gold colour multiplies the same way on both faces.
 */
function backFaceTexture(img: HTMLImageElement) {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, size, size);
  const h = size * 0.5; // about as tall as the B on heads
  const w = (h * img.width) / img.height;
  ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// Coin + toss animation
// ---------------------------------------------------------------------------

interface Toss {
  start: number;
  duration: number;
  from: THREE.Euler;
  to: THREE.Euler;
  wobble: number; // peak mid-air tilt around Y
  height: number; // arc apex
  drift: number; // sideways drift
}

const TWO_PI = Math.PI * 2;
const rand = (min: number, max: number) => min + Math.random() * (max - min);
/** Spin decelerates a little as the coin falls. */
const easeSpin = (t: number) => 1 - Math.pow(1 - t, 1.6);

function Coin({ tossSignal, idle }: { tossSignal: number; idle: boolean }) {
  const idleRef = useRef<THREE.Group>(null);
  const coinRef = useRef<THREE.Group>(null);
  const toss = useRef<Toss | null>(null);
  const landedAt = useRef<number | null>(null);
  const clock = useRef(0);

  const model = useLoader(OBJLoader, COIN_URL);
  const logoMap = useLoader(THREE.TextureLoader, LOGO_URL);
  const backImage = useLoader(THREE.ImageLoader, BACK_LOGO_URL);

  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#e2b866",
        metalness: 1,
        roughness: 0.34,
        anisotropy: 1,
        clearcoat: 0.25,
        clearcoatRoughness: 0.2,
      }),
    [],
  );
  const face = useMemo(() => {
    const map = logoMap.clone();
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    // The model's UVs put the image upside down and mirrored on the heads face: turn it 180°.
    map.center.set(0.5, 0.5);
    map.rotation = Math.PI;
    map.needsUpdate = true;
    // Map multiplies the colour: the B stays bright gold, the dark ground reads as blackened metal.
    return new THREE.MeshPhysicalMaterial({
      color: "#f6d48c",
      map,
      bumpMap: map,
      bumpScale: 3,
      metalness: 1,
      roughness: 0.3,
    });
  }, [logoMap]);

  const back = useMemo(() => {
    const map = backFaceTexture(backImage);
    return new THREE.MeshPhysicalMaterial({
      color: "#f6d48c",
      map,
      bumpMap: map,
      bumpScale: 3,
      metalness: 1,
      roughness: 0.3,
      polygonOffset: true, // sits right on the model's back face: win the depth test cleanly
      polygonOffsetFactor: -1,
    });
  }, [backImage]);
  const backDisc = useMemo(() => new THREE.CircleGeometry(FACE_R, 128), []);

  // A copy of the loaded model with our materials, matched by the OBJ's usemtl names.
  const coin = useMemo(() => {
    const obj = model.clone();
    const pick = (m: THREE.Material) => (m.name === "Logo" ? face : gold);
    obj.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = Array.isArray(child.material) ? child.material.map(pick) : pick(child.material);
      }
    });
    return obj;
  }, [model, face, gold]);

  useEffect(
    () => () => {
      gold.dispose();
      face.map?.dispose();
      face.dispose();
      back.map?.dispose();
      back.dispose();
      backDisc.dispose();
    },
    [gold, face, back, backDisc],
  );

  // Start a toss whenever the signal increments.
  useEffect(() => {
    const coin = coinRef.current;
    if (!tossSignal || !coin || toss.current) return; // ignore clicks while it's in the air
    const from = coin.rotation.clone();
    // Normalize to the face that's currently up, so angles don't grow forever.
    const headsUp = Math.round(from.x / Math.PI) % 2 === 0;
    from.x = headsUp ? 0 : Math.PI;
    from.z = ((from.z % TWO_PI) + TWO_PI) % TWO_PI;
    const turns = 2 + Math.floor(Math.random() * 3); // 2–4 full tumbles
    const landHeads = Math.random() < 0.5;
    const to = new THREE.Euler(
      turns * TWO_PI + (landHeads ? 0 : Math.PI),
      0,
      from.z + rand(-1.3, 1.3), // random spin around the coin's own axis
    );
    toss.current = {
      start: clock.current,
      duration: 0.85 + turns * 0.13,
      from,
      to,
      wobble: rand(-0.9, 0.9),
      height: rand(1.9, 2.7),
      drift: rand(-0.5, 0.5),
    };
    landedAt.current = null;
  }, [tossSignal]);

  useFrame((_, delta) => {
    clock.current += Math.min(delta, 1 / 20);
    const now = clock.current;
    const coin = coinRef.current;
    const idleGroup = idleRef.current;
    if (!coin || !idleGroup) return;

    // Idle hover + sway (on a parent group, so it never fights the toss)
    if (idle) {
      idleGroup.position.y = Math.sin(now * 1.3) * 0.06;
      idleGroup.rotation.y = Math.sin(now * 0.7) * 0.22;
      idleGroup.rotation.x = Math.sin(now * 0.9) * 0.08;
    }

    const tossing = toss.current;
    if (tossing) {
      const t = Math.min((now - tossing.start) / tossing.duration, 1);
      const arc = 4 * t * (1 - t); // parabola: 0 → 1 → 0
      coin.position.set(Math.sin(Math.PI * t) * tossing.drift, arc * tossing.height, arc * 2.4);
      const s = easeSpin(t);
      coin.rotation.set(
        THREE.MathUtils.lerp(tossing.from.x, tossing.to.x, s),
        Math.sin(Math.PI * t) * tossing.wobble,
        THREE.MathUtils.lerp(tossing.from.z, tossing.to.z, s),
      );
      if (t >= 1) {
        coin.rotation.x = tossing.to.x % TWO_PI;
        toss.current = null;
        landedAt.current = now;
      }
    } else if (landedAt.current !== null) {
      // Settle: a quick damped rocking after landing
      const s = now - landedAt.current;
      const base = Math.round(coin.rotation.x / Math.PI) * Math.PI;
      coin.rotation.x = base + 0.14 * Math.exp(-7 * s) * Math.sin(28 * s);
      coin.position.y = -0.05 * Math.exp(-9 * s) * Math.abs(Math.sin(20 * s));
      if (s > 0.8) {
        coin.rotation.x = base;
        coin.position.y = 0;
        landedAt.current = null;
      }
    }
  });

  return (
    <group ref={idleRef}>
      <group ref={coinRef}>
        {/* Model axis is Y; turn it so the coin faces the camera (+Z = heads) */}
        <primitive object={coin} rotation={[Math.PI / 2, 0, 0]} />
        {/* Tails: flipped over X to face -Z, so it reads upright once the coin lands tails */}
        <mesh
          geometry={backDisc}
          material={back}
          position={[0, 0, BACK_Z]}
          rotation={[Math.PI, 0, 0]}
        />
      </group>
    </group>
  );
}

/**
 * Drop-in 3D coin. The canvas is larger than the coin (and ignores the pointer) so the toss
 * arc has room; the round button over the resting coin is the click/keyboard target.
 * Resize it with `scale`, not a CSS transform: the canvas measures itself with
 * getBoundingClientRect, so a transformed parent shrinks it twice and pushes it off-centre.
 */
export function BelialCoin3D({
  className,
  label = "Flip the coin",
  scale = 1,
}: {
  className?: string;
  label?: string;
  scale?: number;
}) {
  const reduceMotion = useReducedMotion();
  const [tossSignal, setTossSignal] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  // Don't render frames while scrolled away.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    // The wrapper (the click target) tracks the coin's size; 112px = size-28 at scale 1
    <div ref={wrapRef} className={cn("relative", className)} style={{ width: 112 * scale, height: 112 * scale }}>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[620px] w-[380px] -translate-x-1/2 -translate-y-1/2">
        <Canvas
          frameloop={inView ? "always" : "never"}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 16], fov: 30 }}
        >
          <MetalStudio tone="warm" />
          <directionalLight position={[3, 4, 6]} intensity={0.6} />
          {/* The model and logo load inside the canvas; nothing shows until both are in. */}
          <Suspense fallback={null}>
            <group scale={scale}>
              <Coin tossSignal={tossSignal} idle={!reduceMotion} />
            </group>
          </Suspense>
        </Canvas>
      </div>
      <button
        type="button"
        aria-label={label}
        onClick={() => setTossSignal((n) => n + 1)}
        className="absolute inset-0 rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 focus-visible:ring-offset-black"
      />
    </div>
  );
}
