import React, { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Renderer, Program, Mesh, Triangle, Color } from "ogl";
import "./SpecularButton.css";

const PAD = 20;

const VERT = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es
precision highp float;

uniform vec2 uCenter;
uniform vec2 uHalfSize;
uniform float uRadius;
uniform float uAngle;
uniform float uPx;
uniform vec3 uLineColor;
uniform vec3 uBaseColor;
uniform float uIntensity;
uniform float uShineSize;
uniform float uShineFade;
uniform float uThickness;
uniform float uBaseWidth;

out vec4 fragColor;

float sdRoundedRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float shapeSDF(vec2 p) { return sdRoundedRect(p, uHalfSize, uRadius); }

float gaussianLine(float d, float sigma) {
  float x = d / (sigma + 1e-6);
  float k = mix(1.0, 1.6, smoothstep(0.0, 1.5, x));
  return exp(-k * x * x);
}

void main() {
  vec2 p = gl_FragCoord.xy - uCenter;
  float d = shapeSDF(p);
  vec2 L = vec2(cos(uAngle), sin(uAngle));

  // Base stroke hugging the edge for a sense of thickness
  float base = (1.0 - smoothstep(0.0, uBaseWidth, abs(d))) * 0.45;

  // Symmetric specular reflection along straight and rounded edges
  vec2 nEll = normalize(p / (uHalfSize * uHalfSize) + 1e-6);
  float phi = acos(clamp(abs(dot(nEll, L)), 0.0, 1.0));
  float rim = 1.0 - smoothstep(uShineSize - uShineFade, uShineSize + uShineFade + 1e-4, phi);
  float line = gaussianLine(d, uThickness);
  float edgeClamp = 1.0 - smoothstep(0.5 * uPx, 3.0 * uPx, abs(d));
  float hi = line * rim * edgeClamp * uIntensity;

  vec3 col = uBaseColor * base + uLineColor * hi;
  float a = clamp(base + hi, 0.0, 1.0);
  fragColor = vec4(col, a);
}
`;

export interface GoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  specular?: boolean;
  specularLineColor?: string;
  specularBaseColor?: string;
  specularIntensity?: number;
  specularThickness?: number;
  specularSpeed?: number;
}

export function GoldButton({
  children,
  className,
  specular = true,
  specularLineColor = "#FFF3B0",
  specularBaseColor = "#78350F",
  specularIntensity = 1.45,
  specularThickness = 1.35,
  specularSpeed = 0.38,
  ...props
}: GoldButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fxRef = useRef<HTMLSpanElement>(null);

  // Motion values for internal anisotropic metallic reflections
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const targetRotation = useMotionValue(0);

  // Smooth springs
  const smoothX = useSpring(mouseX, { stiffness: 100, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 100, damping: 20 });
  const smoothRotation = useSpring(targetRotation, {
    stiffness: 40,
    damping: 15,
  });

  const rotationStyle = useTransform(smoothRotation, (v) => `${v}deg`);
  const currentAngleRef = useRef(0);

  // Synchronize internal metallic reflection angles
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!buttonRef.current) return;

      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const clampedX = Math.max(0, Math.min(x, rect.width));
      const clampedY = Math.max(0, Math.min(y, rect.height));

      const viewportCenterX = window.innerWidth / 2;
      const viewportCenterY = window.innerHeight / 2;

      const rawAngle =
        Math.atan2(e.clientY - viewportCenterY, e.clientX - viewportCenterX) *
          (180 / Math.PI) +
        90;

      let delta = rawAngle - (currentAngleRef.current % 360);
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      const unwrappedAngle = currentAngleRef.current + delta;
      currentAngleRef.current = unwrappedAngle;

      mouseX.set(clampedX);
      mouseY.set(clampedY);
      targetRotation.set(unwrappedAngle);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY, targetRotation]);

  // Specular Border Glow WebGL Engine
  useEffect(() => {
    if (!specular) return;
    const btn = buttonRef.current;
    const fx = fxRef.current;
    if (!btn || !fx) return;

    const dpr = window.devicePixelRatio || 1;
    const renderer = new Renderer({
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      dpr,
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const geometry = new Triangle(gl);
    if ((geometry.attributes as { uv?: unknown }).uv) {
      delete (geometry.attributes as { uv?: unknown }).uv;
    }

    const lineC = new Color(specularLineColor);
    const baseC = new Color(specularBaseColor);

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uCenter: { value: [0, 0] },
        uHalfSize: { value: [1, 1] },
        uRadius: { value: 0 },
        uAngle: { value: 2.4 },
        uPx: { value: dpr },
        uLineColor: { value: [lineC.r, lineC.g, lineC.b] },
        uBaseColor: { value: [baseC.r, baseC.g, baseC.b] },
        uIntensity: { value: specularIntensity },
        uShineSize: { value: (14 * Math.PI) / 180 },
        uShineFade: { value: (45 * Math.PI) / 180 },
        uThickness: { value: specularThickness * dpr },
        uBaseWidth: { value: dpr },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });
    fx.appendChild(gl.canvas);

    const sizeRef = { w: 1, h: 1 };
    const resize = () => {
      const rect = btn.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      sizeRef.w = w;
      sizeRef.h = h;
      renderer.setSize(w + PAD * 2, h + PAD * 2);
      program.uniforms.uCenter.value = [
        (PAD + w / 2) * dpr,
        (PAD + h / 2) * dpr,
      ];
      program.uniforms.uHalfSize.value = [(w / 2) * dpr, (h / 2) * dpr];
    };

    const ro = new ResizeObserver(resize);
    ro.observe(btn);
    resize();

    let pointerAngle: number | null = null;
    let proximityT = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      if (dist === 0) {
        const nx = (e.clientX - cx) / (rect.width / 2);
        const ny = (cy - e.clientY) / (rect.height / 2);
        pointerAngle =
          Math.atan2(2 / rect.height, -2 / rect.width) + nx * 0.3 + ny * 0.15;
      } else {
        pointerAngle = Math.atan2(cy - e.clientY, e.clientX - cx);
      }
      const t = Math.max(0, 1 - dist / 320);
      proximityT = t * t * (3 - 2 * t);
    };
    window.addEventListener("pointermove", onPointerMove);

    let angle = 2.4;
    let idleAngle = 2.4;
    let bright = 0;
    let last = performance.now();
    let raf = 0;

    const update = (now: number) => {
      raf = requestAnimationFrame(update);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      idleAngle += specularSpeed * dt;
      const steer = pointerAngle != null;
      const target = steer && pointerAngle != null ? pointerAngle : idleAngle;
      const diff = ((target - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      angle += diff * (1 - Math.exp(-dt * 7));

      // Constant bright glow with hover intensification
      const brightTarget = 1;
      bright += (brightTarget - bright) * (1 - Math.exp(-dt * 8));

      const computedRadius =
        parseFloat(getComputedStyle(btn).borderRadius) || 8;

      lineC.set(specularLineColor);
      baseC.set(specularBaseColor);
      program.uniforms.uAngle.value = angle;
      program.uniforms.uRadius.value =
        Math.min(computedRadius, Math.min(sizeRef.w, sizeRef.h) / 2) * dpr;
      program.uniforms.uLineColor.value = [lineC.r, lineC.g, lineC.b];
      program.uniforms.uBaseColor.value = [baseC.r, baseC.g, baseC.b];
      program.uniforms.uIntensity.value =
        specularIntensity * bright * (1 + proximityT * 0.3);
      program.uniforms.uThickness.value = specularThickness * dpr;
      renderer.render({ scene: mesh });
    };
    raf = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (gl.canvas.parentNode === fx) fx.removeChild(gl.canvas);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [
    specular,
    specularLineColor,
    specularBaseColor,
    specularIntensity,
    specularThickness,
    specularSpeed,
  ]);

  return (
    <motion.button
      ref={buttonRef}
      className={cn(
        "relative rounded-md group transition-all duration-300 ease-out active:scale-95 hover:cursor-pointer hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background",
        "w-fit flex items-center justify-center px-8 py-3",
        className,
      )}
      style={{
        // @ts-ignore
        "--rotation": rotationStyle,
        "--mouse-x": useTransform(smoothX, (v) => `${v}px`),
        "--mouse-y": useTransform(smoothY, (v) => `${v}px`),
      }}
      {...props}
    >
      {/* Background Metallic Texture Layers (Clipped to button radius) */}
      <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
        {/* Layer 0: Base Gold */}
        <div className="absolute inset-0 bg-[#FBE5BB]" />

        {/* Layer 1: Radial Waves (Bump Map) */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            background: `
              repeating-radial-gradient(
                circle at center,
                transparent 0,
                #111 2px,
                transparent 4px
              )
            `,
          }}
        />

        {/* Layer 2: Radial Waves Gradient (Bump Map) */}
        <div
          className="absolute inset-0 opacity-50 mix-blend-soft-light"
          style={{
            background: `
              repeating-radial-gradient(
                circle at center,
                transparent 0,
                #111 2px,
                transparent 5px,
                #111 7px,
                transparent 8px,
                #111 11px,
                transparent 15px
              )
            `,
          }}
        />

        {/* Layer 3: Anisotropic Reflection (Rotating Conic Gradient) */}
        <div
          className="absolute inset-0 opacity-50 mix-blend-multiply"
          style={{
            background: `
              conic-gradient(
                from var(--rotation),
                #000000 0deg,
                rgba(255,255,255,0.8) 20deg,
                #000000 40deg,
                rgba(255,255,255,0.8) 160deg,
                #000000 200deg,
                rgba(255,255,255,0.8) 220deg,
                #000000 240deg,
                rgba(255,255,255,0.8) 340deg,
                #000000 360deg
              )
            `,
          }}
        />

        {/* Layer 4: Anisotropic Reflection 2 (Rotating Conic Gradient) */}
        <div
          className="absolute inset-0 opacity-50 mix-blend-multiply"
          style={{
            background: `
              conic-gradient(
                from var(--rotation),
                #000000 0deg,
                transparent 90deg,
                #000000 180deg,
                transparent 270deg,
                #000000 360deg
              )
            `,
          }}
        />

        {/* Layer 5: Gold Overlay */}
        <div
          className="absolute inset-0 mix-blend-soft-light pointer-events-none group-hover:bg-[#E6CB99]"
          style={{
            backgroundColor: "#D9B166",
            boxShadow: "inset 0 0 40px rgba(0,0,0,0.5)",
          }}
        />

        {/* Layer 6: Gold Tint/Shine */}
        <div
          className="absolute inset-0 mix-blend-soft-light pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), transparent 60%)",
          }}
        />

        {/* Layer 6.5: Static Bevel Effect */}
        <div
          className="absolute inset-0 pointer-events-none rounded-[inherit] mix-blend-soft-light"
          style={{
            borderLeft: "4px solid rgba(255, 255, 255, 0.6)",
            borderTop: "4px solid rgba(255, 255, 255, 0.8)",
            borderRight: "4px solid rgba(0, 0, 0, 0.4)",
            borderBottom: "4px solid rgba(0, 0, 0, 0.9)",
          }}
        />

        {/* Layer 7: Light Responsive Inner Border */}
        <div
          className="absolute inset-0 pointer-events-none rounded-[inherit] border-amber-900/40 border-2 mix-blend-soft-light"
          style={{
            background: `radial-gradient(150px circle at var(--mouse-x) var(--mouse-y), rgba(233, 202, 115, 0.9), rgba(0, 0, 0, 0.4) 100%)`,
            padding: "3px",
            mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
          }}
        />
      </div>

      {/* Specular Rim Glow Canvas (Bleeds outside edge for realistic glow) */}
      {specular && (
        <span
          ref={fxRef}
          className="specular-button__fx z-30"
          aria-hidden="true"
        />
      )}

      {/* Content */}
      <div className="textStrokeGOLD relative z-40">
        <div className="relative flex items-center font-black text-sm uppercase goldTxtStroke bg-gray-900 whitespace-nowrap">
          {children}
        </div>
      </div>
    </motion.button>
  );
}

export default GoldButton;
