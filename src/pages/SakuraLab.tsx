import { useState, useCallback, useRef } from "react";
import {
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Leaf,
  Wind,
  MousePointer2,
  Zap,
  Layers,
  Magnet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SakuraRain2 } from "@/components/ui/SakuraRain2";
import type { SakuraTextureConfig } from "@/components/ui/SakuraRain2";
import { DevBackToHub, DevQuickSwitcher, useDevEscapeToHub } from "@/components/dev/DevNav";

// ─── Default config mirroring SAKURA_CONFIG inside SakuraRain2 ───────────────
const DEFAULTS = {
  totalCount: 210,
  flower_sizeMin: 1.85,
  flower_sizeMax: 2.45,
  flower_fallSpeedMin: 0.42,
  flower_fallSpeedMax: 0.62,
  flower_swayAmp: 1.2,
  leafMicro_sizeMin: 0.75,
  leafMicro_sizeMax: 1.1,
  leafMicro_fallSpeedMin: 0.52,
  leafMicro_fallSpeedMax: 0.82,
  leafMid_sizeMin: 1.1,
  leafMid_sizeMax: 1.55,
  leafMid_fallSpeedMin: 0.75,
  leafMid_fallSpeedMax: 1.1,
  leafHero_sizeMin: 1.55,
  leafHero_sizeMax: 2.1,
  leafHero_fallSpeedMin: 0.98,
  leafHero_fallSpeedMax: 1.38,
  wind_driftX: 0.55,
  wind_driftXVariance: 0.35,
  wind_driftZVariance: 0.2,
  cursor_repelRadius: 0.17,
  cursor_repelStrength: 20.0,
  cursor_updraftLift: 0.3,
  cursor_rotationalTorque: 7.0,
  damping_maxImpulseSpeed: 10.0,
  damping_maxUpwardSpeed: 1.0,
  damping_maxRotationalSpeed: 8.0,
  damping_baseDecayRate: 2.8,
  damping_highSpeedDrag: 2.2,
  col_radiusFactor: 0.52,
  col_repulsionForce: 4.0,
  col_faceOnCushion: 4.0,
  col_contactTorque: 7.0,
  group_enabled: true,
  group_attractDistance: 4.2,
  group_pullStrength: 0.55,
  group_downwardDraft: 0.25,
  group_swaySyncRate: 0.035,
  flowerCount: 50,
  leafWeight: 0.65,
};

type Params = typeof DEFAULTS;

function Slider({
  label, id, value, min, max, step, onChange, fmt,
}: {
  label: string; id: string; value: number; min: number; max: number;
  step: number; onChange: (v: number) => void; fmt?: (v: number) => string;
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const display = fmt
    ? fmt(value)
    : value.toFixed(step < 0.01 ? 3 : step < 0.1 ? 2 : step < 1 ? 1 : 0);
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[11px] font-sato">
        <label htmlFor={id} className="text-neutral-400 truncate pr-2">{label}</label>
        <span className="text-amber-300 shrink-0 tabular-nums">{display}</span>
      </div>
      <div className="relative h-5 flex items-center">
        <div className="absolute inset-x-0 h-[3px] rounded-full bg-white/10" />
        <div className="absolute left-0 h-[3px] rounded-full bg-gradient-to-r from-rose-500 to-amber-400" style={{ width: `${pct}%` }} />
        <input id={id} type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-5"
        />
        <div className="absolute w-3 h-3 rounded-full bg-amber-400 shadow border-2 border-amber-200 pointer-events-none"
          style={{ left: `calc(${pct}% - 6px)` }} />
      </div>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between text-[11px] font-sato py-0.5">
      <span className="text-neutral-400">{label}</span>
      <button onClick={() => onChange(!value)}
        className={cn("relative w-9 h-5 rounded-full transition-colors shrink-0", value ? "bg-amber-500" : "bg-white/10")}
      >
        <span className={cn("absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform", value ? "translate-x-4" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

function PanelSection({ icon: Icon, label, children }: { icon: React.ComponentType<{ className?: string }>; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-white/5 last:border-0">
      <button onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/[0.03] transition-colors"
      >
        <span className="flex items-center gap-2 text-[10px] font-sato font-bold uppercase tracking-widest text-neutral-400">
          <Icon className="w-3.5 h-3.5 text-amber-400" />
          {label}
        </span>
        <ChevronRight className={cn("w-3.5 h-3.5 text-neutral-600 transition-transform", open && "rotate-90")} />
      </button>
      {open && <div className="px-3 pb-3 space-y-3">{children}</div>}
    </div>
  );
}

function buildProps(p: Params, key: number): { key: string; textures: SakuraTextureConfig[]; totalParticles: number } {
  return {
    key: `sakura-${key}`,
    totalParticles: Math.round(p.totalCount),
    textures: [
      {
        id: "cherryleaf1",
        src: "gfx/cherryleaf1.webp",
        weight: p.leafWeight,
        bendType: "leaf" as const,
        mass: 0.5,
        tier: "autoLeaf" as const,
      },
      {
        id: "cherryflower1",
        src: "gfx/cherryflower1.webp",
        count: Math.round(p.flowerCount),
        bendType: "flower" as const,
        mass: 2.2,
        tier: "flower" as const,
      },
    ],
  };
}

export function SakuraLab() {
  useDevEscapeToHub();
  const [params, setParams] = useState<Params>(DEFAULTS);
  const [panelOpen, setPanelOpen] = useState(true);
  const [remountKey, setRemountKey] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const set = useCallback((key: keyof Params, value: number | boolean) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setRemountKey((k) => k + 1), 700);
  }, []);

  const reset = () => {
    setParams(DEFAULTS);
    setRemountKey((k) => k + 1);
  };

  const respawn = () => setRemountKey((k) => k + 1);

  const derived = buildProps(params, remountKey);

  return (
    <div className="fixed inset-0 bg-[#080810] text-neutral-200 overflow-hidden flex flex-col"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Canvas layer */}
      <div className="absolute inset-0 z-0">
        <SakuraRain2 key={derived.key} textures={derived.textures} totalParticles={derived.totalParticles} />
      </div>
      {/* Vignette */}
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.55) 100%)" }}
      />

      {/* TOP BAR */}
      <header className="relative z-20 flex items-center justify-between px-4 h-12 bg-black/70 backdrop-blur-lg border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <DevBackToHub />
          <DevQuickSwitcher />
          <div className="h-4 w-px bg-white/10 hidden sm:block" />
          <span className="text-xs sm:text-sm font-semibold flex items-center gap-1.5 text-white">
            <Leaf className="w-3.5 h-3.5 text-pink-400" />
            Sakura Lab
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={reset}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sato text-neutral-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button onClick={respawn}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-sato font-semibold transition-all active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Re-spawn</span>
          </button>
          <button onClick={() => setPanelOpen((o) => !o)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-sato text-neutral-400 hover:text-white transition-colors"
          >
            {panelOpen ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{panelOpen ? "Hide" : "Controls"}</span>
          </button>
        </div>
      </header>

      {/* WORKSPACE */}
      <div className="relative z-10 flex-1 flex overflow-hidden">
        {/* RIGHT PANEL */}
        <div
          className={cn(
            "ml-auto shrink-0 h-full border-l border-white/10 bg-black/80 backdrop-blur-xl flex flex-col overflow-hidden transition-all duration-300",
            panelOpen ? "w-72" : "w-0"
          )}
        >
          {panelOpen && (
            <>
              <div className="px-3 py-2 border-b border-white/10 text-[10px] font-sato text-neutral-500 uppercase tracking-widest shrink-0 flex items-center gap-1.5">
                Parameters
              </div>

              <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent" }}>
                <PanelSection icon={Leaf} label="Particles">
                  <Slider id="totalCount" label="Total count" value={params.totalCount} min={20} max={500} step={5} onChange={(v) => set("totalCount", v)} fmt={(v) => String(Math.round(v))} />
                  <Slider id="leafWeight" label="Leaf weight" value={params.leafWeight} min={0.05} max={3} step={0.05} onChange={(v) => set("leafWeight", v)} />
                  <Slider id="flowerCount" label="Flower count" value={params.flowerCount} min={0} max={150} step={1} onChange={(v) => set("flowerCount", v)} fmt={(v) => String(Math.round(v))} />
                </PanelSection>

                <PanelSection icon={Layers} label="Size & fall speed">
                  <p className="text-[10px] font-sato text-neutral-600 uppercase tracking-wider">Flower</p>
                  <Slider id="f_szMin" label="Size min" value={params.flower_sizeMin} min={0.3} max={5} step={0.05} onChange={(v) => set("flower_sizeMin", v)} />
                  <Slider id="f_szMax" label="Size max" value={params.flower_sizeMax} min={0.3} max={5} step={0.05} onChange={(v) => set("flower_sizeMax", v)} />
                  <Slider id="f_fsMin" label="Fall min" value={params.flower_fallSpeedMin} min={0.05} max={4} step={0.05} onChange={(v) => set("flower_fallSpeedMin", v)} />
                  <Slider id="f_fsMax" label="Fall max" value={params.flower_fallSpeedMax} min={0.05} max={4} step={0.05} onChange={(v) => set("flower_fallSpeedMax", v)} />
                  <Slider id="f_sw" label="Sway amp" value={params.flower_swayAmp} min={0} max={4} step={0.05} onChange={(v) => set("flower_swayAmp", v)} />
                  <p className="text-[10px] font-sato text-neutral-600 uppercase tracking-wider pt-1">Leaf, micro</p>
                  <Slider id="lm_szMin" label="Size min" value={params.leafMicro_sizeMin} min={0.1} max={3} step={0.05} onChange={(v) => set("leafMicro_sizeMin", v)} />
                  <Slider id="lm_szMax" label="Size max" value={params.leafMicro_sizeMax} min={0.1} max={3} step={0.05} onChange={(v) => set("leafMicro_sizeMax", v)} />
                  <Slider id="lm_fsMin" label="Fall min" value={params.leafMicro_fallSpeedMin} min={0.05} max={4} step={0.05} onChange={(v) => set("leafMicro_fallSpeedMin", v)} />
                  <Slider id="lm_fsMax" label="Fall max" value={params.leafMicro_fallSpeedMax} min={0.05} max={4} step={0.05} onChange={(v) => set("leafMicro_fallSpeedMax", v)} />
                  <p className="text-[10px] font-sato text-neutral-600 uppercase tracking-wider pt-1">Leaf, mid</p>
                  <Slider id="lmd_szMin" label="Size min" value={params.leafMid_sizeMin} min={0.1} max={3} step={0.05} onChange={(v) => set("leafMid_sizeMin", v)} />
                  <Slider id="lmd_szMax" label="Size max" value={params.leafMid_sizeMax} min={0.1} max={3} step={0.05} onChange={(v) => set("leafMid_sizeMax", v)} />
                  <Slider id="lmd_fsMin" label="Fall min" value={params.leafMid_fallSpeedMin} min={0.05} max={4} step={0.05} onChange={(v) => set("leafMid_fallSpeedMin", v)} />
                  <Slider id="lmd_fsMax" label="Fall max" value={params.leafMid_fallSpeedMax} min={0.05} max={4} step={0.05} onChange={(v) => set("leafMid_fallSpeedMax", v)} />
                  <p className="text-[10px] font-sato text-neutral-600 uppercase tracking-wider pt-1">Leaf, hero</p>
                  <Slider id="lh_szMin" label="Size min" value={params.leafHero_sizeMin} min={0.1} max={5} step={0.05} onChange={(v) => set("leafHero_sizeMin", v)} />
                  <Slider id="lh_szMax" label="Size max" value={params.leafHero_sizeMax} min={0.1} max={5} step={0.05} onChange={(v) => set("leafHero_sizeMax", v)} />
                  <Slider id="lh_fsMin" label="Fall min" value={params.leafHero_fallSpeedMin} min={0.05} max={5} step={0.05} onChange={(v) => set("leafHero_fallSpeedMin", v)} />
                  <Slider id="lh_fsMax" label="Fall max" value={params.leafHero_fallSpeedMax} min={0.05} max={5} step={0.05} onChange={(v) => set("leafHero_fallSpeedMax", v)} />
                </PanelSection>

                <PanelSection icon={Wind} label="Wind">
                  <Slider id="w_dx" label="Drift X (breeze)" value={params.wind_driftX} min={-2} max={3} step={0.05} onChange={(v) => set("wind_driftX", v)} />
                  <Slider id="w_dxv" label="X variance" value={params.wind_driftXVariance} min={0} max={2} step={0.05} onChange={(v) => set("wind_driftXVariance", v)} />
                  <Slider id="w_dzv" label="Depth variance Z" value={params.wind_driftZVariance} min={0} max={1} step={0.02} onChange={(v) => set("wind_driftZVariance", v)} />
                </PanelSection>

                <PanelSection icon={MousePointer2} label="Cursor repulsion">
                  <Slider id="c_rr" label="Repel radius" value={params.cursor_repelRadius} min={0.02} max={0.7} step={0.01} onChange={(v) => set("cursor_repelRadius", v)} />
                  <Slider id="c_rs" label="Repel strength" value={params.cursor_repelStrength} min={0} max={80} step={0.5} onChange={(v) => set("cursor_repelStrength", v)} />
                  <Slider id="c_ul" label="Updraft lift" value={params.cursor_updraftLift} min={0} max={3} step={0.05} onChange={(v) => set("cursor_updraftLift", v)} />
                  <Slider id="c_rt" label="Spin torque" value={params.cursor_rotationalTorque} min={0} max={40} step={0.5} onChange={(v) => set("cursor_rotationalTorque", v)} />
                </PanelSection>

                <PanelSection icon={Zap} label="Force damping">
                  <Slider id="d_mis" label="Max impulse speed" value={params.damping_maxImpulseSpeed} min={1} max={50} step={0.5} onChange={(v) => set("damping_maxImpulseSpeed", v)} />
                  <Slider id="d_mus" label="Max upward speed" value={params.damping_maxUpwardSpeed} min={0} max={6} step={0.1} onChange={(v) => set("damping_maxUpwardSpeed", v)} />
                  <Slider id="d_mrs" label="Max rotation speed" value={params.damping_maxRotationalSpeed} min={0.5} max={30} step={0.5} onChange={(v) => set("damping_maxRotationalSpeed", v)} />
                  <Slider id="d_bdr" label="Decay rate" value={params.damping_baseDecayRate} min={0.1} max={12} step={0.1} onChange={(v) => set("damping_baseDecayRate", v)} />
                  <Slider id="d_hsd" label="High-speed drag" value={params.damping_highSpeedDrag} min={0} max={10} step={0.1} onChange={(v) => set("damping_highSpeedDrag", v)} />
                </PanelSection>

                <PanelSection icon={Layers} label="Planar collision">
                  <Slider id="p_rf" label="Radius factor" value={params.col_radiusFactor} min={0.05} max={2.5} step={0.01} onChange={(v) => set("col_radiusFactor", v)} />
                  <Slider id="p_rep" label="Repulsion force" value={params.col_repulsionForce} min={0} max={25} step={0.25} onChange={(v) => set("col_repulsionForce", v)} />
                  <Slider id="p_foc" label="Face-on cushion" value={params.col_faceOnCushion} min={0} max={25} step={0.25} onChange={(v) => set("col_faceOnCushion", v)} />
                  <Slider id="p_ct" label="Contact torque" value={params.col_contactTorque} min={0} max={40} step={0.5} onChange={(v) => set("col_contactTorque", v)} />
                </PanelSection>

                <PanelSection icon={Magnet} label="Gravitational grouping">
                  <Toggle label="Enabled" value={params.group_enabled} onChange={(v) => set("group_enabled", v)} />
                  <Slider id="g_ad" label="Attract distance" value={params.group_attractDistance} min={0.5} max={20} step={0.1} onChange={(v) => set("group_attractDistance", v)} />
                  <Slider id="g_ps" label="Pull strength" value={params.group_pullStrength} min={0} max={4} step={0.05} onChange={(v) => set("group_pullStrength", v)} />
                  <Slider id="g_dd" label="Downward draft" value={params.group_downwardDraft} min={0} max={4} step={0.05} onChange={(v) => set("group_downwardDraft", v)} />
                  <Slider id="g_ssr" label="Sway sync rate" value={params.group_swaySyncRate} min={0} max={0.25} step={0.005} onChange={(v) => set("group_swaySyncRate", v)} />
                </PanelSection>
              </div>

              <div className="px-3 py-2 border-t border-white/5 text-[10px] font-sato text-neutral-600 shrink-0 flex items-center gap-2">
                Re-spawns 700 ms after the last change
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
