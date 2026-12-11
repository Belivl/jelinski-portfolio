import { RotateCcw, Sliders } from "lucide-react";
import { TINTS, type GlassMaterial } from "./presets";

type NumericKey = Exclude<keyof GlassMaterial, "color">;

const SLIDERS: { key: NumericKey; label: string; min: number; max: number; step: number; digits: number; hint?: string[] }[] = [
  { key: "ior", label: "Index of Refraction (IOR)", min: 1.0, max: 2.5, step: 0.01, digits: 2, hint: ["1.0 (Air)", "1.5 (Glass)", "2.4 (Diamond)"] },
  { key: "thickness", label: "Glass Thickness", min: 1, max: 25, step: 0.5, digits: 1 },
  { key: "chromaticAberration", label: "Chromatic Aberration (Dispersion)", min: 0, max: 0.5, step: 0.01, digits: 2 },
  { key: "anisotropy", label: "Anisotropic Distortion", min: 0, max: 0.5, step: 0.01, digits: 2 },
];
const PAIRED: typeof SLIDERS = [
  { key: "roughness", label: "Roughness", min: 0, max: 0.3, step: 0.01, digits: 2 },
  { key: "transmission", label: "Transmission", min: 0.5, max: 1.0, step: 0.01, digits: 2 },
];

function MaterialSlider({
  spec,
  value,
  onChange,
}: {
  spec: (typeof SLIDERS)[number];
  value: number;
  onChange: (value: number) => void;
}) {
  const id = `glass-${spec.key}`;
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs">
        <label htmlFor={id} className="text-neutral-300">
          {spec.label}
        </label>
        <span className="text-amber-400 font-bold">{value.toFixed(spec.digits)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
      />
      {spec.hint && (
        <div className="flex justify-between text-[10px] text-neutral-500">
          {spec.hint.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Sliders and tint swatches for every material property, plus a reset. */
export function MaterialControls({
  material,
  onChange,
  onReset,
}: {
  material: GlassMaterial;
  onChange: (patch: Partial<GlassMaterial>) => void;
  onReset: () => void;
}) {
  return (
    <div className="bg-[#090a0f] border border-white/10 rounded-3xl p-6 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-amber-400" /> Optical Parameters
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] text-neutral-400 hover:text-amber-400 flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {SLIDERS.map((spec) => (
        <MaterialSlider key={spec.key} spec={spec} value={material[spec.key]} onChange={(v) => onChange({ [spec.key]: v })} />
      ))}

      <div className="grid grid-cols-2 gap-4">
        {PAIRED.map((spec) => (
          <MaterialSlider key={spec.key} spec={spec} value={material[spec.key]} onChange={(v) => onChange({ [spec.key]: v })} />
        ))}
      </div>

      <div className="pt-2 border-t border-white/10 space-y-2">
        <span className="text-xs text-neutral-300 block">Glass Tint Color</span>
        <div className="flex items-center gap-2">
          {TINTS.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => onChange({ color: c.hex })}
              style={{ backgroundColor: c.hex }}
              aria-label={c.name}
              aria-pressed={material.color === c.hex}
              className={`w-7 h-7 rounded-full border transition-all ${
                material.color === c.hex
                  ? "border-amber-400 scale-110 shadow-lg shadow-amber-500/20 ring-2 ring-white/20"
                  : "border-white/20 hover:scale-105 opacity-80"
              }`}
              title={c.name}
            />
          ))}
          <input
            type="color"
            value={material.color}
            onChange={(e) => onChange({ color: e.target.value })}
            aria-label="Custom tint color"
            className="w-8 h-8 rounded-lg bg-transparent cursor-pointer border border-white/20 p-0 ml-auto"
            title="Custom Tint Color"
          />
        </div>
      </div>
    </div>
  );
}
