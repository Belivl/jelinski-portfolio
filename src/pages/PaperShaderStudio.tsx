import { useState, useRef, useCallback } from "react";
import {
  RotateCcw,
  Download,
  Copy,
  Check,
  Dices,
  Sparkles,
  Eye,
  Image as ImageIcon,
  Type,
  ZoomIn,
  ZoomOut,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { PaperTexture } from "@paper-design/shaders-react";
import {
  PAPER_PRESETS,
  type PaperVariant,
} from "@/components/ui/PaperShader";
import {
  DevBackToHub,
  DevQuickSwitcher,
  useDevEscapeToHub,
} from "@/components/dev/DevNav";
import { PostageStamp } from "@/components/ui/PostageStamp";

type ComponentPreviewMode = "sheet" | "postcard" | "testimonial" | "polaroid" | "stamp";
type PostcardSide = "front" | "back";
type StageBackground = "cork" | "dark" | "light";

interface ShaderParams {
  colorPaper: string;
  colorBack: string;
  colorShadow: string;
  roughness: number;
  roughnessSize: number;
  roughnessRows: number;
  fiber: number;
  fiberSize: number;
  folds: number;
  foldSizeX: number;
  foldSizeY: number;
  wrinkles: number;
  wrinkleSize: number;
  crumples: number;
  crumpleCount: number;
  drops: number;
  angle: number;
  seed: number;
  scale: number;
}

const DEFAULT_PARAMS_MAP: Record<PaperVariant, ShaderParams> = {
  postcard: {
    colorPaper: PAPER_PRESETS.postcard.colorPaper || "#f8f7f2",
    colorBack: PAPER_PRESETS.postcard.colorBack || "#eae6d9",
    colorShadow: PAPER_PRESETS.postcard.colorShadow || "#cfcab9",
    roughness: PAPER_PRESETS.postcard.roughness ?? 0.38,
    roughnessSize: PAPER_PRESETS.postcard.roughnessSize ?? 0.45,
    roughnessRows: PAPER_PRESETS.postcard.roughnessRows ?? 0.12,
    fiber: PAPER_PRESETS.postcard.fiber ?? 0.28,
    fiberSize: PAPER_PRESETS.postcard.fiberSize ?? 0.36,
    folds: PAPER_PRESETS.postcard.folds ?? 0.16,
    foldSizeX: PAPER_PRESETS.postcard.foldSizeX ?? 0.75,
    foldSizeY: PAPER_PRESETS.postcard.foldSizeY ?? 0.75,
    wrinkles: PAPER_PRESETS.postcard.wrinkles ?? 0.28,
    wrinkleSize: PAPER_PRESETS.postcard.wrinkleSize ?? 0.5,
    crumples: PAPER_PRESETS.postcard.crumples ?? 0,
    crumpleCount: PAPER_PRESETS.postcard.crumpleCount ?? 4,
    drops: PAPER_PRESETS.postcard.drops ?? 0.14,
    angle: PAPER_PRESETS.postcard.angle ?? 310,
    seed: PAPER_PRESETS.postcard.seed ?? 142,
    scale: PAPER_PRESETS.postcard.scale ?? 1.0,
  },
  stamp: {
    colorPaper: PAPER_PRESETS.stamp.colorPaper || "#faf9f4",
    colorBack: PAPER_PRESETS.stamp.colorBack || "#ebe8dc",
    colorShadow: PAPER_PRESETS.stamp.colorShadow || "#bfbaaa",
    roughness: PAPER_PRESETS.stamp.roughness ?? 0.32,
    roughnessSize: PAPER_PRESETS.stamp.roughnessSize ?? 0.28,
    roughnessRows: PAPER_PRESETS.stamp.roughnessRows ?? 0.04,
    fiber: PAPER_PRESETS.stamp.fiber ?? 0.46,
    fiberSize: PAPER_PRESETS.stamp.fiberSize ?? 0.22,
    folds: PAPER_PRESETS.stamp.folds ?? 0,
    foldSizeX: PAPER_PRESETS.stamp.foldSizeX ?? 0,
    foldSizeY: PAPER_PRESETS.stamp.foldSizeY ?? 0,
    wrinkles: PAPER_PRESETS.stamp.wrinkles ?? 0.1,
    wrinkleSize: PAPER_PRESETS.stamp.wrinkleSize ?? 0.25,
    crumples: PAPER_PRESETS.stamp.crumples ?? 0,
    crumpleCount: PAPER_PRESETS.stamp.crumpleCount ?? 2,
    drops: PAPER_PRESETS.stamp.drops ?? 0.06,
    angle: PAPER_PRESETS.stamp.angle ?? 290,
    seed: PAPER_PRESETS.stamp.seed ?? 781,
    scale: PAPER_PRESETS.stamp.scale ?? 1.25,
  },
  polaroid: {
    colorPaper: PAPER_PRESETS.polaroid.colorPaper || "#fcfbf8",
    colorBack: PAPER_PRESETS.polaroid.colorBack || "#eeeae2",
    colorShadow: PAPER_PRESETS.polaroid.colorShadow || "#ded9cf",
    roughness: PAPER_PRESETS.polaroid.roughness ?? 0.22,
    roughnessSize: PAPER_PRESETS.polaroid.roughnessSize ?? 0.3,
    roughnessRows: PAPER_PRESETS.polaroid.roughnessRows ?? 0,
    fiber: PAPER_PRESETS.polaroid.fiber ?? 0.14,
    fiberSize: PAPER_PRESETS.polaroid.fiberSize ?? 0.2,
    folds: PAPER_PRESETS.polaroid.folds ?? 0.04,
    foldSizeX: PAPER_PRESETS.polaroid.foldSizeX ?? 0.5,
    foldSizeY: PAPER_PRESETS.polaroid.foldSizeY ?? 0.5,
    wrinkles: PAPER_PRESETS.polaroid.wrinkles ?? 0.12,
    wrinkleSize: PAPER_PRESETS.polaroid.wrinkleSize ?? 0.35,
    crumples: PAPER_PRESETS.polaroid.crumples ?? 0,
    crumpleCount: PAPER_PRESETS.polaroid.crumpleCount ?? 2,
    drops: PAPER_PRESETS.polaroid.drops ?? 0.04,
    angle: PAPER_PRESETS.polaroid.angle ?? 275,
    seed: PAPER_PRESETS.polaroid.seed ?? 319,
    scale: PAPER_PRESETS.polaroid.scale ?? 1.0,
  },
  testimonial: {
    colorPaper: PAPER_PRESETS.testimonial.colorPaper || "#f5f8f5",
    colorBack: PAPER_PRESETS.testimonial.colorBack || "#e3eae4",
    colorShadow: PAPER_PRESETS.testimonial.colorShadow || "#c8d4c9",
    roughness: PAPER_PRESETS.testimonial.roughness ?? 0.44,
    roughnessSize: PAPER_PRESETS.testimonial.roughnessSize ?? 0.52,
    roughnessRows: PAPER_PRESETS.testimonial.roughnessRows ?? 0.18,
    fiber: PAPER_PRESETS.testimonial.fiber ?? 0.34,
    fiberSize: PAPER_PRESETS.testimonial.fiberSize ?? 0.42,
    folds: PAPER_PRESETS.testimonial.folds ?? 0.28,
    foldSizeX: PAPER_PRESETS.testimonial.foldSizeX ?? 0.5,
    foldSizeY: PAPER_PRESETS.testimonial.foldSizeY ?? 0.65,
    wrinkles: PAPER_PRESETS.testimonial.wrinkles ?? 0.38,
    wrinkleSize: PAPER_PRESETS.testimonial.wrinkleSize ?? 0.6,
    crumples: PAPER_PRESETS.testimonial.crumples ?? 0.06,
    crumpleCount: PAPER_PRESETS.testimonial.crumpleCount ?? 4,
    drops: PAPER_PRESETS.testimonial.drops ?? 0.18,
    angle: PAPER_PRESETS.testimonial.angle ?? 320,
    seed: PAPER_PRESETS.testimonial.seed ?? 924,
    scale: PAPER_PRESETS.testimonial.scale ?? 1.0,
  },
};

function SliderField({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  unit = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
  unit?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-xs font-sato">
        <span className="text-neutral-400">{label}</span>
        <span className="text-amber-400 tabular-nums">
          {step >= 1 ? value : value.toFixed(2)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-amber-400 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs font-sato">
      <span className="text-neutral-400">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent p-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-20 px-2 py-0.5 bg-neutral-900 border border-white/10 rounded text-neutral-300 font-sato text-[11px]"
        />
      </div>
    </div>
  );
}

export function PaperShaderStudio() {
  useDevEscapeToHub();

  const [activeVariant, setActiveVariant] = useState<PaperVariant>("postcard");
  const [params, setParams] = useState<ShaderParams>(() => ({
    ...DEFAULT_PARAMS_MAP.postcard,
  }));
  const [previewMode, setPreviewMode] = useState<ComponentPreviewMode>("postcard");
  const [postcardSide, setPostcardSide] = useState<PostcardSide>("front");
  const [stageBg, setStageBg] = useState<StageBackground>("cork");
  const [showImages, setShowImages] = useState<boolean>(true);
  const [showText, setShowText] = useState<boolean>(true);
  const [inkPrintOverlay, setInkPrintOverlay] = useState<boolean>(true);
  const [inkPrintOpacity, setInkPrintOpacity] = useState<number>(0.75);
  const [componentScale, setComponentScale] = useState<number>(1.0);
  const [copied, setCopied] = useState(false);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const handleSelectVariant = (variant: PaperVariant) => {
    setActiveVariant(variant);
    setParams({ ...DEFAULT_PARAMS_MAP[variant] });
    // Automatically match the component preview mode to the selected preset
    if (variant === "postcard") setPreviewMode("postcard");
    else if (variant === "stamp") setPreviewMode("stamp");
    else if (variant === "polaroid") setPreviewMode("polaroid");
    else if (variant === "testimonial") setPreviewMode("testimonial");
  };

  const handleResetDefaults = () => {
    setParams({ ...DEFAULT_PARAMS_MAP[activeVariant] });
    toast.info(`Reset to default ${activeVariant} preset`);
  };

  const updateParam = useCallback(
    <K extends keyof ShaderParams>(key: K, value: ShaderParams[K]) => {
      setParams((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleRandomizeSeed = () => {
    const newSeed = Math.floor(Math.random() * 1000);
    updateParam("seed", newSeed);
    toast.success(`New seed: ${newSeed}`);
  };

  const handleCopyCode = async () => {
    const code = `${activeVariant}: {
  colorPaper: "${params.colorPaper}",
  colorBack: "${params.colorBack}",
  colorShadow: "${params.colorShadow}",
  roughness: ${params.roughness},
  roughnessSize: ${params.roughnessSize},
  roughnessRows: ${params.roughnessRows},
  fiber: ${params.fiber},
  fiberSize: ${params.fiberSize},
  folds: ${params.folds},
  foldSizeX: ${params.foldSizeX},
  foldSizeY: ${params.foldSizeY},
  wrinkles: ${params.wrinkles},
  wrinkleSize: ${params.wrinkleSize},
  crumples: ${params.crumples},
  crumpleCount: ${params.crumpleCount},
  drops: ${params.drops},
  angle: ${params.angle},
  seed: ${params.seed},
  scale: ${params.scale},
  fit: "cover",
},`;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Preset code copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy code to clipboard");
    }
  };

  const handleDownloadWebP = () => {
    const container = canvasContainerRef.current;
    if (!container) return;

    const canvas = container.querySelector("canvas");
    if (!canvas) {
      toast.error("Shader canvas not found or still rendering");
      return;
    }

    try {
      const dataUrl = canvas.toDataURL("image/webp", 0.95);
      const link = document.createElement("a");
      link.download = `${activeVariant}.webp`;
      link.href = dataUrl;
      link.click();
      toast.success(`Downloaded ${activeVariant}.webp (${Math.round(dataUrl.length / 1024)} KB)`);
    } catch (err) {
      toast.error(`Download error: ${String(err)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070a] text-white flex flex-col select-none">
      {/* Top Header */}
      <header className="border-b border-white/10 bg-[#0c0c10] px-4 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <DevBackToHub />
          <div className="h-4 w-px bg-white/10" />
          <h1 className="font-sato text-xs font-bold uppercase tracking-wider text-amber-400">
            Paper shader
          </h1>
        </div>

        {/* Preset Selector Tabs */}
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
          {(["postcard", "stamp", "polaroid", "testimonial"] as PaperVariant[]).map((v) => (
            <button
              key={v}
              onClick={() => handleSelectVariant(v)}
              className={`px-3 py-1 rounded-lg text-xs font-sato font-medium transition-all ${
                activeVariant === v
                  ? "bg-amber-400 text-black shadow-xs font-bold"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {v.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefaults}
            className="px-2.5 py-1.5 rounded-lg border border-white/10 text-neutral-300 hover:text-white hover:bg-white/5 font-sato text-xs inline-flex items-center gap-1.5 transition-colors"
            title="Reset preset to defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            onClick={handleCopyCode}
            className="px-2.5 py-1.5 rounded-lg border border-white/10 text-neutral-300 hover:text-white hover:bg-white/5 font-sato text-xs inline-flex items-center gap-1.5 transition-colors"
            title="Copy the TypeScript preset"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? "Copied" : "Copy TS"}</span>
          </button>
          <button
            onClick={handleDownloadWebP}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-black font-sato text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-xs"
            title="Export and download baked WebP file"
          >
            <Download className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Bake WebP</span>
          </button>
          <div className="h-4 w-px bg-white/10 mx-1" />
          <DevQuickSwitcher />
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left: Stage Area (7 cols on lg, 8 on xl) */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-r border-white/10 bg-[#09090c]">
          {/* Stage Controls Sub-bar */}
          <div className="px-4 py-2 border-b border-white/10 bg-[#0d0d12] flex flex-wrap items-center justify-between gap-3 text-xs font-sato">
            {/* Component Preview Mode Switcher */}
            <div className="flex items-center gap-1">
              <span className="text-neutral-500 mr-1 flex items-center gap-1">
                <Eye className="w-3 h-3" /> View:
              </span>
              {(
                [
                  { id: "sheet", label: "Raw Sheet" },
                  { id: "postcard", label: "PostCard" },
                  { id: "testimonial", label: "Testimonial Note" },
                  { id: "polaroid", label: "Polaroid" },
                  { id: "stamp", label: "Postage Stamp" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPreviewMode(m.id)}
                  className={`px-2.5 py-1 rounded text-[11px] transition-colors ${
                    previewMode === m.id
                      ? "bg-white/15 text-white font-bold shadow-xs border border-white/15"
                      : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Sub-toggle: Postcard Flip Side (Front / Back) */}
            {previewMode === "postcard" && (
              <div className="flex items-center gap-1 bg-amber-400/10 p-0.5 rounded-lg border border-amber-400/20">
                <button
                  onClick={() => setPostcardSide("front")}
                  className={`px-2 py-0.5 rounded text-[10px] font-sato transition-colors inline-flex items-center gap-1 ${
                    postcardSide === "front"
                      ? "bg-amber-400 text-black font-bold"
                      : "text-amber-300 hover:text-white"
                  }`}
                >
                  <ImageIcon className="w-3 h-3" /> Front Cover
                </button>
                <button
                  onClick={() => setPostcardSide("back")}
                  className={`px-2 py-0.5 rounded text-[10px] font-sato transition-colors inline-flex items-center gap-1 ${
                    postcardSide === "back"
                      ? "bg-amber-400 text-black font-bold"
                      : "text-amber-300 hover:text-white"
                  }`}
                >
                  <Mail className="w-3 h-3" /> Carte Postale (Back)
                </button>
              </div>
            )}

            {/* Right Stage Controls: Image/Text visibility, Zoom scale, Background */}
            <div className="flex items-center gap-3">
              {/* Content Overlay Toggles (Images & Text) */}
              <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10">
                <button
                  onClick={() => setShowImages(!showImages)}
                  className={`px-2 py-0.5 rounded text-[10px] inline-flex items-center gap-1 transition-colors ${
                    showImages
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "text-neutral-500 hover:text-neutral-300 line-through"
                  }`}
                  title="Toggle photos & sample artwork visibility"
                >
                  <ImageIcon className="w-3 h-3" /> Images
                </button>
                <button
                  onClick={() => setShowText(!showText)}
                  className={`px-2 py-0.5 rounded text-[10px] inline-flex items-center gap-1 transition-colors ${
                    showText
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                      : "text-neutral-500 hover:text-neutral-300 line-through"
                  }`}
                  title="Toggle quote, titles & handwritten typography visibility"
                >
                  <Type className="w-3 h-3" /> Text
                </button>
                <div className="h-3 w-px bg-white/10 mx-0.5" />
                <button
                  onClick={() => setInkPrintOverlay(!inkPrintOverlay)}
                  className={`px-2 py-0.5 rounded text-[10px] inline-flex items-center gap-1 transition-colors ${
                    inkPrintOverlay
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold"
                      : "text-neutral-500 hover:text-neutral-300 line-through"
                  }`}
                  title="Print the paper texture over the images"
                >
                  <Sparkles className="w-3 h-3" /> Ink Print
                </button>
                {inkPrintOverlay && (
                  <div className="flex items-center gap-0.5 pl-1 border-l border-white/10 text-[9px] font-sato text-purple-300">
                    {[0.5, 0.75, 0.95].map((op) => (
                      <button
                        key={op}
                        onClick={() => setInkPrintOpacity(op)}
                        className={`px-1 rounded ${
                          inkPrintOpacity === op
                            ? "bg-purple-500 text-white font-bold"
                            : "hover:text-white text-neutral-400"
                        }`}
                        title={`Set ink print opacity to ${Math.round(op * 100)}%`}
                      >
                        {Math.round(op * 100)}%
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Component Size / Zoom Controls */}
              <div className="flex items-center gap-1.5 bg-white/5 px-2 py-0.5 rounded-lg border border-white/10">
                <button
                  onClick={() => setComponentScale((s) => Math.max(0.5, parseFloat((s - 0.15).toFixed(2))))}
                  className="text-neutral-400 hover:text-white"
                  title="Zoom out"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>
                <span className="text-[11px] font-sato text-amber-400 w-10 text-center tabular-nums">
                  {Math.round(componentScale * 100)}%
                </span>
                <button
                  onClick={() => setComponentScale((s) => Math.min(2.0, parseFloat((s + 0.15).toFixed(2))))}
                  className="text-neutral-400 hover:text-white"
                  title="Zoom in"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
                {componentScale !== 1.0 && (
                  <button
                    onClick={() => setComponentScale(1.0)}
                    className="ml-1 text-[9px] text-neutral-400 hover:text-amber-300 uppercase underline"
                  >
                    1x
                  </button>
                )}
              </div>

              {/* Background Ambience */}
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "cork", label: "Cork" },
                    { id: "dark", label: "Dark" },
                    { id: "light", label: "Light" },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setStageBg(b.id)}
                    className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
                      stageBg === b.id
                        ? "bg-amber-400/20 text-amber-300 font-bold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Preview Canvas Stage */}
          <div
            className={`flex-1 relative flex items-center justify-center p-6 sm:p-12 overflow-auto transition-colors ${
              stageBg === "cork"
                ? "bg-[#141211]"
                : stageBg === "dark"
                ? "bg-[#09090b]"
                : "bg-[#e8e6df]"
            }`}
          >
            {/* Background textures if cork */}
            {stageBg === "cork" && (
              <>
                <div className="absolute inset-0 bg-[radial-gradient(#272320_2px,transparent_2px)] opacity-80 bg-size-[14px_14px] pointer-events-none" />
                <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-30 brightness-75 contrast-200 pointer-events-none" />
              </>
            )}

            {/* Scalable Container for the Live Rendered Component */}
            <div
              className="relative z-10 flex items-center justify-center transition-transform duration-200"
              style={{
                transform: `scale(${componentScale})`,
                transformOrigin: "center center",
              }}
            >
              {/* 1. Raw Sheet View */}
              {previewMode === "sheet" && (
                <div
                  ref={canvasContainerRef}
                  className="w-[480px] sm:w-[580px] aspect-4/3 rounded shadow-[0_25px_60px_rgba(0,0,0,0.65)] relative overflow-hidden border border-white/10"
                >
                  <PaperTexture
                    className="w-full h-full pointer-events-none"
                    webGlContextAttributes={{ preserveDrawingBuffer: true }}
                    {...params}
                  />
                  {showText && (
                    <div className="absolute bottom-3 left-4 text-[10px] font-sato text-neutral-500 uppercase tracking-widest pointer-events-none">
                      RAW UNCOATED CARDSTOCK SPECIMEN
                    </div>
                  )}
                </div>
              )}

              {/* 2. PostCard View (Front Cover or Backside Carte Postale) */}
              {previewMode === "postcard" && (
                <div className="relative w-[520px] sm:w-[600px] shadow-[0_30px_70px_rgba(0,0,0,0.65)] rounded-[3px] overflow-hidden select-none">
                  {postcardSide === "front" ? (
                    /* Postcard Front: Photo Cover with Cardstock Frame & Stamp */
                    <div
                      className="relative p-3.5 pb-3 sm:p-5 sm:pb-4 rounded-[3px] border border-black/15 flex flex-col justify-between"
                      style={{ backgroundColor: params.colorPaper || "#f8f7f2" }}
                    >
                      {/* Live Paper Texture Overlay on the Postcard */}
                      <div
                        ref={canvasContainerRef}
                        className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[3px]"
                      >
                        <PaperTexture
                          className="w-full h-full opacity-80 mix-blend-multiply"
                          webGlContextAttributes={{ preserveDrawingBuffer: true }}
                          {...params}
                        />
                      </div>

                      {/* Main Image Stage */}
                      <div className="relative z-10 w-full aspect-16/10 bg-neutral-900 rounded-[2px] overflow-hidden border border-black/10 shadow-[inset_0_2px_6px_rgba(0,0,0,0.7)] flex items-center justify-center">
                        {showImages ? (
                          <>
                            <img
                              src="https://ik.imagekit.io/j3l1n5k1/photography/2026/07-18/JEL-01063_f5M6cxIy7.avif?updatedAt=1787331670835&tr=q-80"
                              alt="Postcard Front Artwork"
                              className="w-full h-full object-cover saturate-105 contrast-105"
                            />

                            {/* Authentic In-Paper Ink Print Texture Overlay */}
                            {inkPrintOverlay && (
                              <>
                                <div
                                  className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-multiply"
                                  style={{ opacity: inkPrintOpacity }}
                                >
                                  <PaperTexture
                                    className="w-full h-full pointer-events-none"
                                    webGlContextAttributes={{ preserveDrawingBuffer: true }}
                                    {...params}
                                  />
                                </div>
                                <div
                                  className="absolute inset-0 pointer-events-none z-10 mix-blend-color opacity-25"
                                  style={{ backgroundColor: params.colorPaper || "#f8f7f2" }}
                                />
                              </>
                            )}
                          </>
                        ) : (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center text-center p-6"
                            style={{ backgroundColor: params.colorBack || "#eae6d9" }}
                          >
                            <span className="font-sato text-xs text-neutral-500 uppercase tracking-widest">
                              [Photo Canvas Area Hidden]
                            </span>
                            <span className="font-sato text-[10px] text-neutral-400 mt-1">
                              Cardstock surface exposed for tactile shader inspection
                            </span>
                          </div>
                        )}

                        {/* Title text overlaid at bottom-left */}
                        {showText && (
                          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/40 to-transparent p-4 pt-8">
                            <h3 className="font-['Pirata_One',cursive] text-2xl sm:text-3xl text-white font-bold leading-none tracking-wide text-shadow">
                              Brutalist Studio Architecture
                            </h3>
                            <span className="font-sato text-[10px] text-amber-300 uppercase tracking-widest mt-0.5 block">
                              Warszawa • July 2026
                            </span>
                          </div>
                        )}

                        {/* Physical Postage Stamp in top-right corner of front photo */}
                        <div className="absolute top-2.5 right-2.5 z-20 rotate-2">
                          <PostageStamp
                            place="Warszawa"
                            city="Poland"
                            title="Architecture"
                            size="md"
                          />
                        </div>
                      </div>

                      {/* Postcard Front Bottom Margin */}
                      <div className="relative z-10 flex justify-between items-center pt-2.5 px-0.5">
                        {showText ? (
                          <>
                            <span className="font-sato text-[9px] uppercase tracking-[0.25em] text-neutral-600 font-semibold">
                              COLLECTION SPECIMEN #JEL-01063
                            </span>
                            <span className="font-sato text-[9px] uppercase tracking-wider text-neutral-500">
                              35MM ILFORD HP5+ • 400 ISO
                            </span>
                          </>
                        ) : (
                          <span className="h-2.5" />
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Postcard Back: Authentic Carte Postale Layout */
                    <div
                      className="relative p-5 sm:p-7 rounded-[3px] border border-neutral-300 flex flex-col justify-between aspect-16/10"
                      style={{ backgroundColor: params.colorPaper || "#ffffff" }}
                    >
                      {/* Live Paper Texture Overlay on Back */}
                      <div
                        ref={canvasContainerRef}
                        className="absolute inset-0 pointer-events-none z-0 overflow-hidden rounded-[3px]"
                      >
                        <PaperTexture
                          className="w-full h-full opacity-80 mix-blend-multiply"
                          webGlContextAttributes={{ preserveDrawingBuffer: true }}
                          {...params}
                        />
                      </div>

                      {/* Header bar */}
                      <div className="relative z-10 flex justify-between items-center border-b-2 border-neutral-800/80 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-sato text-xs sm:text-sm tracking-[0.3em] font-extrabold uppercase text-neutral-900">
                            POST CARD
                          </span>
                          <span className="hidden sm:inline-block text-[9px] font-sato text-neutral-600 uppercase tracking-widest">
                            • CARTE POSTALE
                          </span>
                        </div>
                        <div className="font-sato text-[9px] text-neutral-600 uppercase tracking-wider">
                          ARCHIVE SPECIMEN #2026-WAR
                        </div>
                      </div>

                      {/* Body: Two-column vintage postal layout */}
                      <div className="relative z-10 grid grid-cols-2 gap-6 flex-1 items-stretch">
                        {/* Left column: Handwritten Letter */}
                        <div className="pr-3 flex flex-col justify-between border-r border-dashed border-neutral-400/80">
                          {showText ? (
                            <div className="font-['Caveat',cursive] text-neutral-800 text-sm sm:text-base leading-snug space-y-1.5 font-medium">
                              <p className="font-bold text-base sm:text-lg text-neutral-900">
                                Greetings from Warszawa!
                              </p>
                              <p>
                                Documenting brutalist concrete geometries under early morning natural light.
                                The tactile texture of analog film brings timeless presence to every print.
                              </p>
                              <p className="text-neutral-600 text-xs sm:text-sm pt-1">
                                Warm regards,
                                <span className="block font-bold text-base text-neutral-900">
                                  Michał Jeliński
                                </span>
                              </p>
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center text-neutral-400 font-sato text-[10px] uppercase tracking-wider">
                              [Letter Text Hidden]
                            </div>
                          )}
                        </div>

                        {/* Right column: Stamp, Postmark & Address Guide Lines */}
                        <div className="pl-2 flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                            {/* Vintage circular cancel postmark */}
                            <div className="w-12 h-12 rounded-full border border-neutral-800/40 p-1 flex flex-col items-center justify-center text-center -rotate-6">
                              <span className="font-sato text-[6px] uppercase tracking-tighter text-neutral-700">
                                WARSZAWA
                              </span>
                              <span className="font-sato text-[7px] font-bold text-neutral-900">
                                14.10.26
                              </span>
                              <span className="font-sato text-[5px] text-neutral-600">POLSKA</span>
                            </div>

                            {/* Postage Stamp */}
                            <div className="rotate-1">
                              <PostageStamp
                                place="Warszawa"
                                city="Poland"
                                title="Architecture"
                                size="md"
                              />
                            </div>
                          </div>

                          {/* Address Guide Lines */}
                          <div className="space-y-3.5 pt-4">
                            <div className="border-b border-neutral-400/80 w-full h-1" />
                            <div className="border-b border-neutral-400/80 w-full h-1" />
                            <div className="border-b border-neutral-400/80 w-full h-1" />
                            <div className="border-b border-neutral-400/80 w-3/4 h-1" />
                          </div>

                          {/* Postal Barcode Stamp at bottom */}
                          <div className="pt-2 flex justify-between items-center text-neutral-500 font-sato text-[8px]">
                            <span>||| | | |||| || | ||||| |||</span>
                            <span>AIR MAIL • LOTNICZA</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. Testimonial Archival Card View */}
              {previewMode === "testimonial" && (
                <div
                  className="relative w-[360px] sm:w-[460px] shadow-[0_25px_55px_rgba(0,0,0,0.55)] p-6 pt-7 pb-8 border border-[#d2dfd4] rounded-[3px] overflow-hidden"
                  style={{ backgroundColor: params.colorPaper || "#f4f7f4" }}
                >
                  {/* Paper Shader Layer */}
                  <div
                    ref={canvasContainerRef}
                    className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                  >
                    <PaperTexture
                      className="w-full h-full opacity-70 mix-blend-multiply"
                      webGlContextAttributes={{ preserveDrawingBuffer: true }}
                      {...params}
                    />
                  </div>

                  {/* Simulated Card Content */}
                  <div className="relative z-10 flex flex-col justify-between">
                    <div>
                      {showText ? (
                        <div className="flex justify-between items-center mb-3">
                          <span className="bg-[#D95082] px-1.5 py-0.5 rounded-[2px] font-sato font-bold text-[10px] text-white tracking-wider">
                            REVIEW
                          </span>
                          <span className="font-sato font-bold text-[11px] text-neutral-800 tracking-wider">
                            FRAME-8492
                          </span>
                        </div>
                      ) : (
                        <div className="h-4 mb-3" />
                      )}

                      {showText && (
                        <p className="font-sato text-neutral-800 text-xs sm:text-sm my-4 leading-relaxed">
                          "Working with Belial was an ethereal experience. Every shot captured not
                          just light, but pure narrative emotion. The film scans carry an analog
                          depth that digital cameras simply cannot reproduce."
                        </p>
                      )}
                    </div>

                    <div className="border-t border-[#dfe8e0] pt-4 mt-2 flex justify-between items-end">
                      {showText ? (
                        <div>
                          <span className="block font-['Caveat',cursive] font-bold text-neutral-900 text-2xl">
                            Elena Rostova
                          </span>
                          <span className="font-sato text-[10px] text-neutral-500 uppercase tracking-widest">
                            Creative Director @ Vogue
                          </span>
                        </div>
                      ) : (
                        <div className="h-6" />
                      )}

                      {/* Polaroid Sticker on card corner */}
                      <div className="w-18 sm:w-20 bg-white p-1 pb-2 shadow-md border border-neutral-300 rounded-[1px] rotate-3">
                        <div className="aspect-square bg-neutral-900 overflow-hidden relative">
                          {showImages ? (
                            <>
                              <img
                                src="https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01605-Ilford_P7jy53lG7.avif?updatedAt=1784903273885&tr=q-80"
                                alt="Client"
                                className="w-full h-full object-cover"
                              />
                              {inkPrintOverlay && (
                                <>
                                  <div
                                    className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-multiply"
                                    style={{ opacity: inkPrintOpacity }}
                                  >
                                    <PaperTexture
                                      className="w-full h-full pointer-events-none"
                                      webGlContextAttributes={{ preserveDrawingBuffer: true }}
                                      {...params}
                                    />
                                  </div>
                                  <div
                                    className="absolute inset-0 pointer-events-none z-10 mix-blend-color opacity-25"
                                    style={{ backgroundColor: params.colorPaper || "#faf9f4" }}
                                  />
                                </>
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full bg-neutral-200" />
                          )}
                        </div>
                        {showText && (
                          <div className="font-sato text-[6px] text-neutral-600 text-center uppercase tracking-wider mt-0.5">
                            Warsaw '24
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Polaroid Frame View */}
              {previewMode === "polaroid" && (
                <div
                  className="relative shadow-[0_25px_50px_rgba(0,0,0,0.6)] p-3 pb-8 border border-neutral-300 rounded-[2px] w-[280px] sm:w-[340px] overflow-hidden rotate-1"
                  style={{ backgroundColor: params.colorPaper || "#fcfbf8" }}
                >
                  {/* Paper Shader on the Polaroid card border */}
                  <div
                    ref={canvasContainerRef}
                    className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                  >
                    <PaperTexture
                      className="w-full h-full opacity-65 mix-blend-multiply"
                      webGlContextAttributes={{ preserveDrawingBuffer: true }}
                      {...params}
                    />
                  </div>

                  {/* Inner Photo Window */}
                  <div className="relative z-10 aspect-4/5 bg-neutral-900 rounded-[1px] overflow-hidden flex items-center justify-center border border-black/10">
                    {showImages ? (
                      <>
                        <img
                          src="https://ik.imagekit.io/j3l1n5k1/photography/2026/07-21/JEL-01605-Ilford_P7jy53lG7.avif?updatedAt=1784903273885&tr=q-80"
                          alt="Polaroid Sample"
                          className="w-full h-full object-cover saturate-110 contrast-105"
                        />
                        {/* Authentic In-Paper Ink Print Texture Overlay */}
                        {inkPrintOverlay && (
                          <>
                            <div
                              className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-multiply"
                              style={{ opacity: inkPrintOpacity }}
                            >
                              <PaperTexture
                                className="w-full h-full pointer-events-none"
                                webGlContextAttributes={{ preserveDrawingBuffer: true }}
                                {...params}
                              />
                            </div>
                            <div
                              className="absolute inset-0 pointer-events-none z-10 mix-blend-color opacity-20"
                              style={{ backgroundColor: params.colorPaper || "#fcfbf8" }}
                            />
                          </>
                        )}
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 bg-neutral-800 text-neutral-400">
                        <ImageIcon className="w-6 h-6 opacity-30 mb-2" />
                        <span className="font-sato text-[10px] uppercase tracking-wider">
                          [Photo Image Hidden]
                        </span>
                      </div>
                    )}
                  </div>
                  {showText ? (
                    <div className="relative z-10 mt-3 font-sato text-[9px] text-neutral-600 text-center uppercase tracking-widest font-semibold">
                      Elena R. — Warsaw Fashion Week '24
                    </div>
                  ) : (
                    <div className="h-3 mt-3" />
                  )}
                </div>
              )}

              {/* 5. Postage Stamp View */}
              {previewMode === "stamp" && (
                <div
                  className="relative shadow-[0_25px_50px_rgba(0,0,0,0.55)] p-3 rounded-[2px] border-2 border-dashed border-amber-900/40 w-[240px] sm:w-[280px] overflow-hidden"
                  style={{ backgroundColor: params.colorPaper || "#faf9f4" }}
                >
                  <div
                    ref={canvasContainerRef}
                    className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                  >
                    <PaperTexture
                      className="w-full h-full opacity-65 mix-blend-multiply"
                      webGlContextAttributes={{ preserveDrawingBuffer: true }}
                      {...params}
                    />
                  </div>
                  <div className="relative z-10 border-2 border-amber-950/40 p-3.5 flex flex-col items-center text-center">
                    {showText ? (
                      <span className="font-sato text-[10px] text-amber-900 tracking-[0.25em] font-bold uppercase">
                        POLSKA POCZTA
                      </span>
                    ) : (
                      <div className="h-3" />
                    )}

                    <div className="w-20 h-24 my-2.5 bg-neutral-900 rounded-[1px] overflow-hidden shadow-inner flex items-center justify-center relative">
                      {showImages ? (
                        <>
                          <img
                            src="https://ik.imagekit.io/j3l1n5k1/photography/2026/07-18/JEL-01063_f5M6cxIy7.avif?updatedAt=1787331670835&tr=q-80"
                            alt="Stamp Portrait"
                            className="w-full h-full object-cover"
                          />
                          {inkPrintOverlay && (
                            <>
                              <div
                                className="absolute inset-0 pointer-events-none z-10 overflow-hidden mix-blend-multiply"
                                style={{ opacity: inkPrintOpacity }}
                              >
                                <PaperTexture
                                  className="w-full h-full pointer-events-none"
                                  webGlContextAttributes={{ preserveDrawingBuffer: true }}
                                  {...params}
                                />
                              </div>
                              <div
                                className="absolute inset-0 pointer-events-none z-10 mix-blend-color opacity-25"
                                style={{ backgroundColor: params.colorPaper || "#faf9f4" }}
                              />
                            </>
                          )}
                        </>
                      ) : (
                        <div className="text-neutral-500 text-[9px] font-sato">[Hidden]</div>
                      )}
                    </div>

                    {showText ? (
                      <span className="font-['Pirata_One',cursive] text-2xl text-amber-950 font-bold leading-none">
                        45 GR
                      </span>
                    ) : (
                      <div className="h-5" />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Parameter Sliders Sidebar (5 cols on lg, 4 on xl) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-[#0a0a0e] overflow-y-auto max-h-[calc(100vh-53px)] p-5 space-y-6">
          {/* Section 1: Paper Color Palette */}
          <div className="space-y-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              Color and tint
            </div>
            <div className="space-y-2.5">
              <ColorField
                label="Paper color"
                value={params.colorPaper}
                onChange={(v) => updateParam("colorPaper", v)}
              />
              <ColorField
                label="Backdrop shade"
                value={params.colorBack}
                onChange={(v) => updateParam("colorBack", v)}
              />
              <ColorField
                label="Deep shadow"
                value={params.colorShadow}
                onChange={(v) => updateParam("colorShadow", v)}
              />
            </div>
          </div>

          {/* Section 2: Surface Grain & Tooth */}
          <div className="space-y-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              Grain
            </div>
            <div className="space-y-3">
              <SliderField
                label="Roughness density"
                value={params.roughness}
                min={0}
                max={1}
                onChange={(v) => updateParam("roughness", v)}
              />
              <SliderField
                label="Roughness grain size"
                value={params.roughnessSize}
                min={0}
                max={1}
                onChange={(v) => updateParam("roughnessSize", v)}
              />
              <SliderField
                label="Laid paper rows"
                value={params.roughnessRows}
                min={0}
                max={1}
                onChange={(v) => updateParam("roughnessRows", v)}
              />
            </div>
          </div>

          {/* Section 3: Cotton & Silk Fibers */}
          <div className="space-y-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              Fibers
            </div>
            <div className="space-y-3">
              <SliderField
                label="Fiber amount"
                value={params.fiber}
                min={0}
                max={1}
                onChange={(v) => updateParam("fiber", v)}
              />
              <SliderField
                label="Fiber length & size"
                value={params.fiberSize}
                min={0}
                max={1}
                onChange={(v) => updateParam("fiberSize", v)}
              />
            </div>
          </div>

          {/* Section 4: Letter Folds & Creases */}
          <div className="space-y-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              Folds and wrinkles
            </div>
            <div className="space-y-3">
              <SliderField
                label="Major letter folds"
                value={params.folds}
                min={0}
                max={1}
                onChange={(v) => updateParam("folds", v)}
              />
              <SliderField
                label="Fold grid width (X)"
                value={params.foldSizeX}
                min={0}
                max={1}
                onChange={(v) => updateParam("foldSizeX", v)}
              />
              <SliderField
                label="Fold grid height (Y)"
                value={params.foldSizeY}
                min={0}
                max={1}
                onChange={(v) => updateParam("foldSizeY", v)}
              />
              <SliderField
                label="Micro wrinkles"
                value={params.wrinkles}
                min={0}
                max={1}
                onChange={(v) => updateParam("wrinkles", v)}
              />
              <SliderField
                label="Wrinkle size"
                value={params.wrinkleSize}
                min={0}
                max={1}
                onChange={(v) => updateParam("wrinkleSize", v)}
              />
            </div>
          </div>

          {/* Section 5: Crumples & Age Drops */}
          <div className="space-y-3 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              Crumples and drops
            </div>
            <div className="space-y-3">
              <SliderField
                label="Crumple depth"
                value={params.crumples}
                min={0}
                max={1}
                onChange={(v) => updateParam("crumples", v)}
              />
              <SliderField
                label="Crumple frequency count"
                value={params.crumpleCount}
                min={1}
                max={15}
                step={1}
                onChange={(v) => updateParam("crumpleCount", v)}
              />
              <SliderField
                label="Water / solvent drops"
                value={params.drops}
                min={0}
                max={1}
                onChange={(v) => updateParam("drops", v)}
              />
            </div>
          </div>

          {/* Section 6: Lighting & Angle */}
          <div className="space-y-3 pb-8">
            <div className="flex items-center justify-between text-xs font-sato font-bold text-neutral-300 uppercase tracking-wider">
              <span className="flex items-center gap-2">
                Lighting and seed
              </span>
              <button
                onClick={handleRandomizeSeed}
                className="px-2 py-0.5 rounded bg-amber-400/10 hover:bg-amber-400/20 text-amber-300 text-[10px] inline-flex items-center gap-1 transition-colors"
              >
                <Dices className="w-3 h-3" /> Roll Seed
              </button>
            </div>
            <div className="space-y-3">
              <SliderField
                label="Light source angle"
                value={params.angle}
                min={0}
                max={360}
                step={1}
                unit="°"
                onChange={(v) => updateParam("angle", v)}
              />
              <SliderField
                label="Texture zoom scale"
                value={params.scale}
                min={0.5}
                max={2.5}
                step={0.05}
                onChange={(v) => updateParam("scale", v)}
              />
              <SliderField
                label="Procedural seed"
                value={params.seed}
                min={0}
                max={1000}
                step={1}
                onChange={(v) => updateParam("seed", v)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PaperShaderStudio;
