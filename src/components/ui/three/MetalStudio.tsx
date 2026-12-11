import { Environment, Lightformer } from "@react-three/drei";

const TONES = {
  // Warm studio for gold
  warm: { key: "#fff4e0", left: "#ffe2b0", right: "#ffd7a0", floor: "#ff9a3c", fill: "#fff1d6", strip: "#ffe6c0" },
  // Neutral studio for steel / anodized colours
  neutral: { key: "#ffffff", left: "#e8eeff", right: "#f4f0ff", floor: "#7c5cff", fill: "#f2f2f7", strip: "#ffffff" },
};

/**
 * Studio light strips, generated in-scene (no HDR download), for anisotropic metal.
 * Metal is only as good as what it reflects: the panels behind the viewer are what a surface
 * facing the camera mirrors, and brushed (anisotropic) metal smears the upright strips into streaks.
 */
export function MetalStudio({
  tone = "warm",
  intensity = 1,
}: {
  tone?: keyof typeof TONES;
  /** Overall reflection brightness (scene.environmentIntensity). */
  intensity?: number;
}) {
  const c = TONES[tone];
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity}>
      <Lightformer form="rect" intensity={3} color={c.key} position={[0, 4, 3]} scale={[8, 1.2, 1]} />
      <Lightformer form="rect" intensity={2} color={c.left} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 1, 1]} />
      <Lightformer form="rect" intensity={1.6} color={c.right} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 0.8, 1]} />
      <Lightformer form="ring" intensity={2.5} color="#ffffff" position={[2, 3, 6]} scale={1.6} />
      <Lightformer form="rect" intensity={0.6} color={c.floor} position={[0, -5, 1]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={0.9} color={c.fill} position={[0, 0, 9]} scale={[7, 7, 1]} />
      <Lightformer form="rect" intensity={3.5} color="#ffffff" position={[-2.5, 0.5, 7]} scale={[0.5, 9, 1]} />
      <Lightformer form="rect" intensity={2.2} color={c.strip} position={[3, -0.5, 7]} scale={[0.35, 9, 1]} />
    </Environment>
  );
}
