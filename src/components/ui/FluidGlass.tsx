/* eslint-disable react/no-unknown-property */
import * as THREE from "three";
import { useRef, useState, useEffect, memo, Suspense, type ReactNode } from "react";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import {
  useFBO,
  useScroll,
  Image,
  Scroll,
  Preload,
  ScrollControls,
  MeshTransmissionMaterial,
  Text,
  RoundedBox,
} from "@react-three/drei";
import { easing } from "maath";

export interface FluidGlassProps {
  mode?: "lens" | "bar" | "cube";
  lensProps?: Record<string, any>;
  barProps?: Record<string, any>;
  cubeProps?: Record<string, any>;
  ior?: number;
  thickness?: number;
  chromaticAberration?: number;
  anisotropy?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function FluidGlass({
  mode = "bar",
  lensProps = {},
  barProps = {},
  cubeProps = {},
}: FluidGlassProps) {
  const rawOverrides =
    mode === "bar" ? barProps : mode === "cube" ? cubeProps : lensProps;

  const {
    navItems = [
      { label: "Home", link: "#" },
      { label: "Gallery", link: "#" },
      { label: "Projects", link: "#" },
      { label: "Services", link: "#" },
      { label: "About", link: "#" },
      { label: "Contact", link: "#" },
    ],
    ...modeProps
  } = rawOverrides;

  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        camera={{ position: [0, 0, 18], fov: 24 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[5, 8, 12]} intensity={2.5} />
        <directionalLight position={[-6, -4, 8]} intensity={1.8} color="#fbbf24" />
        <pointLight position={[0, -2, 10]} intensity={2} color="#38bdf8" />

        <Suspense fallback={null}>
          <ScrollControls damping={0.2} pages={2.5} distance={0.5}>
            {mode === "bar" && <NavItems items={navItems} />}
            <SceneContent mode={mode} modeProps={modeProps}>
              <Scroll>
                <Typography />
                <GalleryBackdrop />
              </Scroll>
              <Scroll html />
              <Preload />
            </SceneContent>
          </ScrollControls>
        </Suspense>
      </Canvas>
    </div>
  );
}

/* =========================================================
   Core Mode Wrapper with FBO Multi-pass Refraction
   ========================================================= */

const SceneContent = memo(function SceneContent({
  children,
  mode = "bar",
  modeProps = {},
}: {
  children?: ReactNode;
  mode?: "lens" | "bar" | "cube";
  modeProps?: Record<string, any>;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const buffer = useFBO({
    samples: 4,
  });
  const { viewport: vp } = useThree();
  const [fboScene] = useState(() => new THREE.Scene());

  const {
    ior = 1.25,
    thickness = 8,
    anisotropy = 0.05,
    chromaticAberration = 0.15,
    roughness = 0.0,
    transmission = 1.0,
    color = "#ffffff",
    attenuationColor = "#ffffff",
    attenuationDistance = 0.5,
    ...extraMat
  } = modeProps;

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const { gl, viewport, pointer, camera } = state;
    const v = viewport.getCurrentViewport(camera, [0, 0, 12]);

    if (mode === "bar") {
      // Locked near bottom with subtle mouse parallax
      const targetX = (pointer.x * v.width) * 0.08;
      const targetY = -v.height / 2 + 1.2;
      easing.damp3(meshRef.current.position, [targetX, targetY, 12], 0.15, delta);
      easing.dampE(meshRef.current.rotation, [0, pointer.x * 0.05, 0], 0.15, delta);
    } else if (mode === "lens") {
      // Follows mouse pointer smoothly
      const destX = (pointer.x * v.width) / 2;
      const destY = (pointer.y * v.height) / 2;
      easing.damp3(meshRef.current.position, [destX, destY, 12], 0.15, delta);
      easing.dampE(meshRef.current.rotation, [Math.PI / 2, 0, pointer.x * 0.2], 0.15, delta);
    } else if (mode === "cube") {
      // Floating rotating facet
      const destX = (pointer.x * v.width) * 0.25;
      const destY = (pointer.y * v.height) * 0.25;
      easing.damp3(meshRef.current.position, [destX, destY, 12], 0.15, delta);
      meshRef.current.rotation.x += delta * 0.4;
      meshRef.current.rotation.y += delta * 0.5;
    }

    // Render backdrop to FBO texture for physical refraction
    gl.setRenderTarget(buffer);
    gl.render(fboScene, camera);
    gl.setRenderTarget(null);
  });

  return (
    <>
      {/* Offscreen Scene Portalled into FBO */}
      {createPortal(children, fboScene)}

      {/* Screen Backdrop Quad showing FBO texture */}
      <mesh position={[0, 0, 0]} scale={[vp.width, vp.height, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={buffer.texture} transparent />
      </mesh>

      {/* 3D Physical Glass Refraction Mesh */}
      <mesh ref={meshRef} position={[0, 0, 12]}>
        {mode === "bar" && (
          <RoundedBox args={[6.2, 1.1, 0.4]} radius={0.35} smoothness={8}>
            <MeshTransmissionMaterial
              buffer={buffer.texture}
              ior={ior}
              thickness={thickness}
              anisotropy={anisotropy}
              chromaticAberration={chromaticAberration}
              roughness={roughness}
              transmission={transmission}
              color={color}
              attenuationColor={attenuationColor}
              attenuationDistance={attenuationDistance}
              samples={8}
              resolution={512}
              backside
              {...extraMat}
            />
          </RoundedBox>
        )}

        {mode === "lens" && (
          <cylinderGeometry args={[2.0, 2.0, 0.35, 64]} />
        )}

        {mode === "cube" && (
          <RoundedBox args={[2.4, 2.4, 2.4]} radius={0.25} smoothness={6}>
            <MeshTransmissionMaterial
              buffer={buffer.texture}
              ior={ior}
              thickness={thickness}
              anisotropy={anisotropy}
              chromaticAberration={chromaticAberration}
              roughness={roughness}
              transmission={transmission}
              color={color}
              attenuationColor={attenuationColor}
              attenuationDistance={attenuationDistance}
              samples={8}
              resolution={512}
              backside
              {...extraMat}
            />
          </RoundedBox>
        )}

        {mode === "lens" && (
          <MeshTransmissionMaterial
            buffer={buffer.texture}
            ior={ior}
            thickness={thickness}
            anisotropy={anisotropy}
            chromaticAberration={chromaticAberration}
            roughness={roughness}
            transmission={transmission}
            color={color}
            attenuationColor={attenuationColor}
            attenuationDistance={attenuationDistance}
            samples={8}
            resolution={512}
            backside
            {...extraMat}
          />
        )}
      </mesh>
    </>
  );
});

/* =========================================================
   Interactive Navigation Items inside Glass Dock
   ========================================================= */

function NavItems({ items }: { items: Array<{ label: string; link: string }> }) {
  const group = useRef<THREE.Group>(null!);
  const { viewport, camera } = useThree();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const DEVICE: Record<"mobile" | "tablet" | "desktop", { max: number; spacing: number; fontSize: number }> = {
    mobile: { max: 639, spacing: 0.75, fontSize: 0.16 },
    tablet: { max: 1023, spacing: 0.88, fontSize: 0.18 },
    desktop: { max: Infinity, spacing: 0.95, fontSize: 0.2 },
  };

  const getDevice = (): "mobile" | "tablet" | "desktop" => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    return w <= DEVICE.mobile.max
      ? "mobile"
      : w <= DEVICE.tablet.max
      ? "tablet"
      : "desktop";
  };

  const [device, setDevice] = useState<"mobile" | "tablet" | "desktop">(getDevice());

  useEffect(() => {
    const onResize = () => setDevice(getDevice());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { spacing, fontSize } = DEVICE[device];

  useFrame((state, delta) => {
    if (!group.current) return;
    const v = viewport.getCurrentViewport(camera, [0, 0, 12.3]);
    const targetX = (state.pointer.x * v.width) * 0.08;
    const targetY = -v.height / 2 + 1.2;
    easing.damp3(group.current.position, [targetX, targetY, 12.3], 0.15, delta);

    group.current.children.forEach((child, i) => {
      const targetPosX = (i - (items.length - 1) / 2) * spacing;
      easing.damp(child.position, "x", targetPosX, 0.15, delta);
    });
  });

  return (
    <group ref={group} renderOrder={20}>
      {items.map(({ label }, idx) => {
        const isHovered = hoveredIdx === idx;
        return (
          <Text
            key={label}
            fontSize={fontSize}
            letterSpacing={0.02}
            color={isHovered ? "#fbbf24" : "#ffffff"}
            anchorX="center"
            anchorY="middle"
            renderOrder={20}
            onPointerOver={() => {
              setHoveredIdx(idx);
              if (typeof document !== "undefined") document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              if (typeof document !== "undefined") document.body.style.cursor = "auto";
            }}
          >
            {label}
          </Text>
        );
      })}
    </group>
  );
}

/* =========================================================
   Vibrant Photography Cards & Geometry for Refraction
   ========================================================= */

function GalleryBackdrop() {
  const group = useRef<THREE.Group>(null!);
  const data = useScroll();
  const { height } = useThree((s) => s.viewport);

  useFrame(() => {
    if (!group.current) return;
    const offset = data.offset;
    group.current.position.y = offset * height * 1.4;
  });

  const h = height || 12;

  return (
    <group ref={group} position={[0, 0, -2]}>
      {/* Top Layer Cards */}
      <Image
        position={[-3.2, 0.5, 0]}
        scale={[4.2, 5.2]}
        url="https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif"
      />
      <Image
        position={[3.2, -0.5, 1]}
        scale={[4.2, 5.2]}
        url="https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24/JEL-01621_TcF_jjytB.avif"
      />

      {/* Mid Layer Cards */}
      <Image
        position={[-3.4, -h * 0.8, 2]}
        scale={[3.8, 4.8]}
        url="https://ik.imagekit.io/j3l1n5k1/photography/2023/04-22/JEL00592-Edit_0LpjHoSlN.avif"
      />
      <Image
        position={[3.2, -h * 0.9, 1.5]}
        scale={[3.8, 4.8]}
        url="https://ik.imagekit.io/j3l1n5k1/photography/2023/05-21/JEL02394_wrU-VA-Mw.avif"
      />

      {/* Ambient glowing discs to create colorful refractive prisms */}
      <mesh position={[-2, 1.5, -4]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[2.5, -h * 0.4, -4]}>
        <sphereGeometry args={[2.2, 32, 32]} />
        <meshStandardMaterial color="#06b6d4" emissive="#0891b2" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[-2.5, -h * 1.2, -4]}>
        <sphereGeometry args={[2.8, 32, 32]} />
        <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

/* =========================================================
   Bold Editorial Typography in 3D Canvas
   ========================================================= */

function Typography() {
  return (
    <group position={[0, 0, 1]}>
      <Text
        position={[0, 2.2, 2]}
        fontSize={0.85}
        letterSpacing={-0.03}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        MICHAL JELINSKI
      </Text>

      <Text
        position={[0, 1.4, 2]}
        fontSize={0.28}
        letterSpacing={0.15}
        color="#fbbf24"
        anchorX="center"
        anchorY="middle"
      >
        CINEMATIC PHOTOGRAPHY & DIRECTION
      </Text>
    </group>
  );
}

/* =========================================================
   3D Transmission Fluid Glass Overlay for Buttons & Displays
   (Exact FBO Multi-Pass Physical Optics from Glass Lab)
   ========================================================= */

function BackdropContent({
  type = "generic",
  isPlaying = false,
  isRecording = false,
  timecode = "0.09.07",
}: {
  type?: "play" | "reverse" | "forward" | "stop" | "rec" | "display" | "generic";
  isPlaying?: boolean;
  isRecording?: boolean;
  timecode?: string;
}) {
  return (
    <group position={[0, 0, -0.6]}>
      {/* Studio ambient caustic colored spheres that create rich optical spectrum */}
      <mesh position={[-1.2, 1.2, -1.2]}>
        <sphereGeometry args={[1.4, 16, 16]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.45} />
      </mesh>
      <mesh position={[1.2, -1.0, -1.2]}>
        <sphereGeometry args={[1.4, 16, 16]} />
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, 1.5, -1.4]}>
        <sphereGeometry args={[1.1, 16, 16]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.35} />
      </mesh>

      {/* 1. PLAY / PAUSE BUTTON CONTENT */}
      {type === "play" && (
        <group position={[0, 0, 0]}>
          {isPlaying ? (
            <group position={[0, 0, 0]}>
              <mesh position={[-0.24, 0, 0]}>
                <boxGeometry args={[0.18, 0.72, 0.08]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
              </mesh>
              <mesh position={[0.24, 0, 0]}>
                <boxGeometry args={[0.18, 0.72, 0.08]} />
                <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
              </mesh>
            </group>
          ) : (
            <mesh position={[0.08, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.55, 0.8, 3]} />
              <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
            </mesh>
          )}
        </group>
      )}

      {/* 2. REVERSE BUTTON CONTENT */}
      {type === "reverse" && (
        <group position={[0, 0, 0]}>
          <Text
            position={[0, 0.02, 0]}
            fontSize={0.58}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.02}
          >
            {"R ◀"}
          </Text>
        </group>
      )}

      {/* 3. FORWARD BUTTON CONTENT */}
      {type === "forward" && (
        <group position={[0, 0, 0]}>
          <Text
            position={[0, 0.02, 0]}
            fontSize={0.58}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            letterSpacing={-0.03}
          >
            {"▶▶"}
          </Text>
        </group>
      )}

      {/* 4. STOP BUTTON CONTENT */}
      {type === "stop" && (
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.62, 0.62, 0.08]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {/* 5. REC / PAUSE BUTTON CONTENT */}
      {type === "rec" && (
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.45, 32, 32]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#dc2626"
              emissiveIntensity={isRecording ? 1.8 : 0.9}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0, 0, -0.08]}>
            <circleGeometry args={[0.78, 32]} />
            <meshBasicMaterial color="#b91c1c" transparent opacity={isRecording ? 0.7 : 0.3} />
          </mesh>
        </group>
      )}

      {/* 6. OLED DISPLAY SCREEN CONTENT */}
      {type === "display" && (
        <group position={[0, 0, 0]}>
          {/* Header */}
          <Text
            position={[-1.4, 0.75, 0]}
            fontSize={0.18}
            color={isRecording ? "#ef4444" : "#38bdf8"}
            anchorX="left"
            anchorY="middle"
          >
            {isRecording ? "● REC" : isPlaying ? "● PLAY" : "● STBY"}
          </Text>
          <Text
            position={[-0.2, 0.75, 0]}
            fontSize={0.18}
            color="#cbd5e1"
            anchorX="left"
            anchorY="middle"
          >
            250705_01.WAV
          </Text>

          {/* Large glowing digital timecode */}
          <Text
            position={[0, -0.02, 0]}
            fontSize={0.82}
            color="#e0f2fe"
            anchorX="center"
            anchorY="middle"
            letterSpacing={0.04}
          >
            {timecode || "0.09.07"}
          </Text>

          {/* Footer */}
          <Text
            position={[-1.4, -0.75, 0]}
            fontSize={0.15}
            color="#64748b"
            anchorX="left"
            anchorY="middle"
          >
            STEREO 96k
          </Text>
          <Text
            position={[1.4, -0.75, 0]}
            fontSize={0.15}
            color="#38bdf8"
            anchorX="right"
            anchorY="middle"
          >
            -2H
          </Text>
        </group>
      )}
    </group>
  );
}

function FboGlassOverlayMesh({
  type = "generic",
  shape = "box",
  mousePos,
  isHovered,
  ior = 1.36,
  thickness = 9.0,
  chromaticAberration = 0.22,
  tintColor = "#ffffff",
  isPlaying = false,
  isRecording = false,
  timecode = "0.09.07",
}: {
  type?: "play" | "reverse" | "forward" | "stop" | "rec" | "display" | "generic";
  shape?: "box" | "circle";
  mousePos: { x: number; y: number };
  isHovered: boolean;
  ior?: number;
  thickness?: number;
  chromaticAberration?: number;
  tintColor?: string;
  isPlaying?: boolean;
  isRecording?: boolean;
  timecode?: string;
}) {
  const meshRef = useRef<THREE.Group>(null!);
  const buffer = useFBO({ samples: 4 });
  const { viewport: vp } = useThree();
  const [fboScene] = useState(() => new THREE.Scene());

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const { gl, camera } = state;

    // Smooth physical mouse tilt
    const targetX = (mousePos.x - 0.5) * 0.35;
    const targetY = -(mousePos.y - 0.5) * 0.28;
    const targetZ = isHovered ? 0.25 : 0.08;
    const targetRotX = (mousePos.y - 0.5) * 0.35;
    const targetRotY = (mousePos.x - 0.5) * 0.4;

    easing.damp3(meshRef.current.position, [targetX, targetY, targetZ], 0.18, delta);
    easing.dampE(meshRef.current.rotation, [targetRotX, targetRotY, 0], 0.18, delta);

    // Multi-pass FBO render: captures internal 3D scene into buffer texture
    gl.setRenderTarget(buffer);
    gl.render(fboScene, camera);
    gl.setRenderTarget(null);
  });

  return (
    <>
      {/* Offscreen Scene Portalled into FBO */}
      {createPortal(
        <BackdropContent
          type={type}
          isPlaying={isPlaying}
          isRecording={isRecording}
          timecode={timecode}
        />,
        fboScene
      )}

      {/* Screen Backdrop Quad displaying the rendered FBO texture */}
      <mesh position={[0, 0, -0.2]} scale={[vp.width, vp.height, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={buffer.texture} transparent opacity={0.95} />
      </mesh>

      {/* 3D Physical Optical Glass Refraction Mesh */}
      <group ref={meshRef} position={[0, 0, 0.1]}>
        <mesh rotation={shape === "circle" ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
          {shape === "circle" ? (
            <cylinderGeometry args={[1.45, 1.55, 0.45, 64]} />
          ) : (
            <RoundedBox args={[3.8, 2.2, 0.38]} radius={0.25} smoothness={8} />
          )}
          <MeshTransmissionMaterial
            buffer={buffer.texture}
            ior={ior}
            thickness={thickness}
            chromaticAberration={chromaticAberration}
            anisotropy={0.18}
            distortion={0.35}
            temporalDistortion={0.15}
            roughness={0.02}
            transmission={0.98}
            samples={8}
            resolution={512}
            color={tintColor}
            attenuationColor={tintColor}
            attenuationDistance={0.5}
            backside
          />
        </mesh>
      </group>
    </>
  );
}

export interface FluidGlassOverlayProps {
  type?: "play" | "reverse" | "forward" | "stop" | "rec" | "display" | "generic";
  shape?: "box" | "circle";
  trackMouse?: boolean;
  mousePos?: { x: number; y: number };
  isHovered?: boolean;
  className?: string;
  ior?: number;
  thickness?: number;
  chromaticAberration?: number;
  tintColor?: string;
  style?: React.CSSProperties;
  isPlaying?: boolean;
  isRecording?: boolean;
  timecode?: string;
}

export function FluidGlassOverlay({
  type = "generic",
  shape = "box",
  trackMouse = true,
  mousePos: externalMousePos,
  isHovered: externalIsHovered,
  className = "",
  ior,
  thickness,
  chromaticAberration,
  tintColor = "#ffffff",
  style,
  isPlaying,
  isRecording,
  timecode,
}: FluidGlassOverlayProps) {
  const [internalHover, setInternalHover] = useState(false);
  const [internalMouse, setInternalMouse] = useState({ x: 0.5, y: 0.5 });
  const containerRef = useRef<HTMLDivElement>(null);

  const isHovered = externalIsHovered !== undefined ? externalIsHovered : internalHover;
  const mousePos = externalMousePos !== undefined ? externalMousePos : internalMouse;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!trackMouse || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setInternalMouse({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });
  };

  // Defaults matching the 3D Optical Glass Lab
  const resolvedIor = ior ?? (shape === "circle" ? 1.38 : 1.25);
  const resolvedThickness = thickness ?? (shape === "circle" ? 9.5 : 7.5);
  const resolvedDispersion = chromaticAberration ?? (shape === "circle" ? 0.22 : 0.12);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setInternalHover(true)}
      onMouseLeave={() => {
        setInternalHover(false);
        setInternalMouse({ x: 0.5, y: 0.5 });
      }}
      onMouseMove={handleMouseMove}
      style={style}
      className={`absolute inset-0 pointer-events-none overflow-hidden z-15 transition-opacity duration-300 ${
        isHovered ? "opacity-100" : "opacity-95"
      } ${className}`}
    >
      <Canvas
        camera={{ position: [0, 0, 4.0], fov: 32 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        dpr={[1, 1.5]}
        style={{ pointerEvents: "none", width: "100%", height: "100%" }}
      >
        <ambientLight intensity={1.8} />
        <directionalLight position={[5, 8, 12]} intensity={2.8} />
        <directionalLight position={[-6, -4, 8]} intensity={1.8} color="#fbbf24" />
        <pointLight position={[0, -2, 8]} intensity={2.2} color="#38bdf8" />
        <pointLight position={[0, 3, 5]} intensity={1.5} color="#ffffff" />
        <Suspense fallback={null}>
          <FboGlassOverlayMesh
            type={type}
            shape={shape}
            mousePos={mousePos}
            isHovered={isHovered}
            ior={resolvedIor}
            thickness={resolvedThickness}
            chromaticAberration={resolvedDispersion}
            tintColor={tintColor}
            isPlaying={isPlaying}
            isRecording={isRecording}
            timecode={timecode}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default FluidGlass;
