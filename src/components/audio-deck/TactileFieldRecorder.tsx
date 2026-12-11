import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "motion/react";
import { playMechanicalSound } from "@/lib/mechanicalAudio";
import { FluidGlassOverlay } from "@/components/ui/FluidGlass";
import { toast } from "sonner";
import {
  Lock,
  Unlock,
  Flag,
  BarChart2,
  Activity,
  MessageSquare,
} from "lucide-react";

export function TactileFieldRecorder() {
  // Transport state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTimeMs, setCurrentTimeMs] = useState(547000); // starts around 09:07 (547,000 ms)
  const [isLocked, setIsLocked] = useState(false);
  const [jogAngle, setJogAngle] = useState(38);
  const [faderLevel, setFaderLevel] = useState(72); // 0 - 100
  const [activeBottomTool, setActiveBottomTool] = useState<"eq" | "wave" | "note">("wave");
  const [, setMarkers] = useState<number[]>([420000]); // 07:00 marker

  // Audio VU Meter levels
  const [vuLeft, setVuLeft] = useState(11);
  const [vuRight, setVuRight] = useState(9);

  // Wheel drag interaction state
  const jogRef = useRef<HTMLDivElement>(null);
  const isDraggingWheel = useRef(false);
  const lastAngle = useRef(0);

  // Timecode formatting: 0.09.07 (minutes.seconds.centiseconds)
  const formattedTimecode = useMemo(() => {
    const totalSeconds = Math.floor(currentTimeMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const centi = Math.floor((currentTimeMs % 1000) / 10);
    return `${minutes < 10 ? "0" + minutes : minutes}.${seconds < 10 ? "0" + seconds : seconds}.${centi < 10 ? "0" + centi : centi}`;
  }, [currentTimeMs]);

  // Master playback loop
  useEffect(() => {
    let interval: any = null;
    if (isPlaying || isRecording) {
      interval = setInterval(() => {
        setCurrentTimeMs((prev) => prev + 100);
        setJogAngle((prev) => (prev + (isPlaying ? 4 : 2)) % 360);

        // Animated VU meter jitter
        const baseLevel = Math.floor((faderLevel / 100) * 14);
        const jitterL = Math.min(16, Math.max(2, baseLevel + Math.floor(Math.random() * 5 - 2)));
        const jitterR = Math.min(16, Math.max(1, baseLevel + Math.floor(Math.random() * 5 - 3)));
        setVuLeft(jitterL);
        setVuRight(jitterR);
      }, 100);
    } else {
      setVuLeft(0);
      setVuRight(0);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isRecording, faderLevel]);

  // Handle Play toggle
  const handlePlayToggle = () => {
    playMechanicalSound("press");
    if (isLocked) {
      toast.warning("Transport is locked. Slide lock to unlock.");
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      toast.info("Playback paused");
    } else {
      setIsPlaying(true);
      setIsRecording(false);
      toast.success("Playing 250705_01.WAV (96kHz / 24-bit)");
    }
  };

  // Handle Stop
  const handleStop = () => {
    playMechanicalSound("press");
    setIsPlaying(false);
    setIsRecording(false);
    toast.info("Transport stopped");
  };

  // Handle REC/Pause
  const handleRecToggle = () => {
    playMechanicalSound("press");
    if (isLocked) {
      toast.warning("Transport is locked.");
      return;
    }
    if (isRecording) {
      setIsRecording(false);
      toast.info("Recording paused");
    } else {
      setIsRecording(true);
      setIsPlaying(false);
      toast.error("● Recording live audio to 250705_01.WAV");
    }
  };

  // Handle Rewind / Fast Forward
  const handleScrub = (direction: "backward" | "forward") => {
    playMechanicalSound("press");
    setCurrentTimeMs((prev) => {
      const delta = direction === "forward" ? 5000 : -5000;
      return Math.max(0, prev + delta);
    });
    setJogAngle((prev) => (direction === "forward" ? prev + 35 : prev - 35));
  };

  // Handle Drop Marker
  const handleDropMarker = () => {
    playMechanicalSound("press");
    setMarkers((prev) => [...prev, currentTimeMs]);
    toast.success(`Dropped marker at ${formattedTimecode}`);
  };

  // Pre-generate 120 waveform bars for high-density audio track
  const waveformBars = useMemo(() => {
    const bars: number[] = [];
    let prev = 18;
    for (let i = 0; i < 120; i++) {
      // Natural organic audio waveform oscillation
      const step = Math.sin(i * 0.18) * 14 + Math.sin(i * 0.45) * 8 + (Math.random() * 12 - 6);
      const val = Math.max(6, Math.min(38, prev + step * 0.4));
      bars.push(val);
      prev = val;
    }
    return bars;
  }, []);

  return (
    <div className="w-full flex justify-center py-6 px-2 sm:px-4 select-none">
      {/* Device Outer Chassis (Precision Titanium / Matte Graphite) */}
      <div className="relative w-full max-w-[1040px] bg-[#111215] border-[3px] border-[#26282e] rounded-[52px] p-3 sm:p-5 shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.06),inset_0_1px_1px_rgba(255,255,255,0.2)] overflow-hidden">
        
        {/* Subtle metallic texture and chamfer highlights */}
        <div className="absolute inset-0 rounded-[48px] pointer-events-none bg-linear-to-b from-white/[0.04] via-transparent to-black/40" />

        {/* Chassis Hardware Buttons (Left side: Dynamic Island pill, Top/Bottom edge notches) */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-16 bg-black rounded-full border border-white/10 flex flex-col items-center justify-center gap-2 shadow-inner z-30">
          <div className="w-2.5 h-2.5 rounded-full bg-[#181a20] border border-white/10" />
          <div className="w-1.5 h-1.5 rounded-full bg-[#0a0a0d]" />
        </div>

        {/* Hardware side edge buttons */}
        <div className="absolute -top-1.5 left-24 w-12 h-1.5 bg-[#2d3038] rounded-t-sm border-t border-white/20" />
        <div className="absolute -top-1.5 left-40 w-16 h-1.5 bg-[#2d3038] rounded-t-sm border-t border-white/20" />
        <div className="absolute -bottom-1.5 right-32 w-14 h-1.5 bg-[#2d3038] rounded-b-sm border-b border-white/10" />

        {/* Inner Main Deck Container */}
        <div className="relative bg-[#16171b] rounded-[42px] p-4 sm:p-6 border border-[#2a2c33] shadow-[inset_0_2px_4px_rgba(0,0,0,0.8),0_1px_0_rgba(255,255,255,0.08)] flex flex-col gap-5 pl-10 sm:pl-12">
          
          {/* ========================================================
              TOP SECTION: Audio Waveform Display & Glass Jog Bubbles
              ======================================================== */}
          <div className="relative w-full h-24 bg-[#0d0e11] rounded-2xl border border-white/5 p-3 overflow-hidden shadow-inner flex flex-col justify-between">
            
            {/* Background Grid & dB Scale */}
            <div className="absolute inset-x-0 top-6 h-px bg-white/5" />
            <div className="absolute inset-x-0 top-12 h-px bg-white/5" />
            <div className="absolute right-3 top-2 flex flex-col items-end text-[9px] font-sato text-neutral-500 select-none pointer-events-none">
              <span>dB / 0</span>
              <span className="mt-1">-10</span>
              <span className="mt-1">-60</span>
            </div>

            {/* Main Audio Waveform Visualization */}
            <div className="relative h-12 w-full flex items-center justify-center gap-[2px] overflow-hidden px-14">
              {waveformBars.map((barHeight, idx) => {
                // Playhead highlight calculation
                const progressPct = ((currentTimeMs % 60000) / 60000) * 100;
                const barPct = (idx / waveformBars.length) * 100;
                const isPast = barPct <= progressPct;

                return (
                  <div
                    key={idx}
                    style={{
                      height: `${barHeight}px`,
                    }}
                    className={`w-[3px] rounded-full transition-all duration-100 ${
                      isPast
                        ? isRecording
                          ? "bg-red-400 shadow-[0_0_6px_rgba(248,113,113,0.8)]"
                          : "bg-white shadow-[0_0_4px_rgba(255,255,255,0.6)]"
                        : "bg-neutral-700/60"
                    }`}
                  />
                );
              })}

              {/* Dynamic Moving Red Playhead Needle */}
              <div
                style={{
                  left: `${Math.min(92, Math.max(8, ((currentTimeMs % 60000) / 60000) * 100))}%`,
                }}
                className="absolute top-0 bottom-0 w-[2px] bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] z-10 pointer-events-none flex flex-col items-center"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 -mt-1 shadow-md" />
              </div>
            </div>

            {/* Timeline Ruler Timestamps */}
            <div className="flex items-center justify-between text-[10px] font-sato text-neutral-500 px-14 pt-1 border-t border-white/5">
              <span>05:00</span>
              <span>06:00</span>
              <span className="text-white font-semibold flex items-center gap-0.5">
                <Flag className="w-2.5 h-2.5 text-white fill-white inline" /> 07:00
              </span>
              <span>08:00</span>
              <span className="text-red-400 font-bold">09:00</span>
              <span>10:00</span>
              <span>11:00</span>
              <span>12:00</span>
              <span>0</span>
            </div>

            {/* Left Glass Bubble Lens (Rewind / Cue) with FluidGlass */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleScrub("backward")}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-linear-to-b from-white/15 via-white/5 to-black/60 backdrop-blur-md border border-white/30 shadow-[0_4px_16px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center group cursor-pointer z-20 overflow-hidden"
              title="Rewind 5s (Fluid Glass Lens)"
            >
              <FluidGlassOverlay
                type="reverse"
                shape="circle"
                ior={1.42}
                thickness={10.0}
                chromaticAberration={0.24}
                className="rounded-full"
              />
            </motion.button>

            {/* Right Glass Bubble Lens (Fast Forward) with FluidGlass */}
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleScrub("forward")}
              className="absolute right-12 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-linear-to-b from-white/15 via-white/5 to-black/60 backdrop-blur-md border border-white/30 shadow-[0_4px_16px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center group cursor-pointer z-20 overflow-hidden"
              title="Fast-forward 5s (Fluid Glass Lens)"
            >
              <FluidGlassOverlay
                type="forward"
                shape="circle"
                ior={1.42}
                thickness={10.0}
                chromaticAberration={0.24}
                className="rounded-full"
              />
            </motion.button>
          </div>

          {/* ========================================================
              BOTTOM MAIN DECK: LCD Screen, Fader, Buttons & Jog Wheel
              ======================================================== */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            
            {/* LEFT BLOCK: LCD Screen + Sub-buttons + Level Fader (lg:col-span-6) */}
            <div className="lg:col-span-6 flex flex-col gap-3">
              
              {/* Top Row: LCD Screen + Vertical Fader & VU Meter */}
              <div className="flex items-stretch gap-3">
                
                {/* 1. Recessed OLED Screen with FluidGlass Protection */}
                <div className="relative flex-1 bg-[#091014] rounded-2xl border-2 border-[#20252c] p-4 overflow-hidden shadow-[inset_0_3px_8px_rgba(0,0,0,0.9),0_1px_0_rgba(255,255,255,0.06)] flex flex-col justify-between h-36 group">
                  {/* FluidGlass Protective Front Glass with FBO optics */}
                  <FluidGlassOverlay
                    type="display"
                    shape="box"
                    ior={1.22}
                    thickness={8.0}
                    chromaticAberration={0.12}
                    tintColor="#e0f2fe"
                    timecode={formattedTimecode}
                    isPlaying={isPlaying}
                    isRecording={isRecording}
                    className="rounded-2xl"
                  />
                </div>

                {/* 2. Vertical Fader & Dual VU Meter Unit */}
                <div className="w-28 bg-[#101114] border border-[#26282f] rounded-2xl p-2.5 flex items-center justify-between shadow-inner">
                  {/* Fader Track & Thumb */}
                  <div className="flex flex-col items-center justify-between h-full w-8">
                    <span className="text-[11px] font-sato text-neutral-400 font-bold">+</span>
                    <div className="relative w-2.5 h-20 bg-[#070709] rounded-full shadow-inner flex items-center justify-center">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={faderLevel}
                        onChange={(e) => setFaderLevel(Number(e.target.value))}
                        className="absolute w-20 h-6 -rotate-90 appearance-none bg-transparent cursor-pointer z-20 opacity-0"
                      />
                      {/* Physical thumb knob */}
                      <div
                        style={{
                          bottom: `${faderLevel}%`,
                        }}
                        className="absolute w-6 h-4 -translate-y-1/2 bg-linear-to-b from-[#3a3d47] to-[#1d1f24] border border-white/20 rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.4)] pointer-events-none flex items-center justify-center"
                      >
                        <div className="w-3 h-0.5 bg-white/40 rounded-full" />
                      </div>
                    </div>
                    <span className="text-[11px] font-sato text-neutral-400 font-bold">-</span>
                  </div>

                  {/* Dual Segmented VU Meters (L / R) */}
                  <div className="flex flex-col items-center justify-between h-full text-[9px] font-sato text-neutral-500">
                    <div className="flex justify-between w-full text-[8px] text-neutral-500 mb-0.5">
                      <span>0</span>
                    </div>
                    <div className="flex gap-1.5 h-20 items-end">
                      {/* Left Channel */}
                      <div className="flex flex-col-reverse gap-0.5 w-2">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-0.5 w-full rounded-xs transition-colors duration-75 ${
                              i < vuLeft
                                ? i > 13
                                  ? "bg-red-500 shadow-[0_0_4px_red]"
                                  : i > 9
                                  ? "bg-amber-400"
                                  : "bg-emerald-400"
                                : "bg-neutral-800"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Right Channel */}
                      <div className="flex flex-col-reverse gap-0.5 w-2">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div
                            key={i}
                            className={`h-0.5 w-full rounded-xs transition-colors duration-75 ${
                              i < vuRight
                                ? i > 13
                                  ? "bg-red-500 shadow-[0_0_4px_red]"
                                  : i > 9
                                  ? "bg-amber-400"
                                  : "bg-emerald-400"
                                : "bg-neutral-800"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between w-full text-[8px] text-neutral-400 font-sato mt-0.5">
                      <span>L</span>
                      <span>R</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: 3 Pill Buttons (BACK - HOME, SYSTEM, EFFECT) */}
              <div className="flex items-center gap-2">
                {[
                  { id: "home", label: "BACK", sub: "— HOME" },
                  { id: "system", label: "SYSTEM", sub: "" },
                  { id: "effect", label: "EFFECT", sub: "" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => {
                      playMechanicalSound("press");
                      toast.info(`Triggered ${btn.label}`);
                    }}
                    className="flex-1 py-2.5 px-3 bg-linear-to-b from-[#21232a] to-[#15161a] border border-[#333640] rounded-xl shadow-[0_3px_8px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.15)] text-center text-white active:translate-y-0.5 active:shadow-inner transition-all hover:brightness-110 cursor-pointer"
                  >
                    <div className="text-[11px] font-sato font-bold tracking-wider leading-none">
                      {btn.label}
                    </div>
                    {btn.sub && (
                      <div className="text-[8px] font-sato text-neutral-400 mt-0.5 leading-none">
                        {btn.sub}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Auxiliary Bar: Flag + EQ + Wave + Note + [M] + [U] */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDropMarker}
                    className="w-12 h-8 rounded-full bg-white text-black font-bold flex items-center justify-center shadow-md active:scale-95 transition-transform hover:bg-neutral-200 cursor-pointer"
                    title="Drop Marker (Flag)"
                  >
                    <Flag className="w-3.5 h-3.5 fill-black" />
                  </button>

                  <div className="flex items-center gap-1 bg-[#101114] p-1 rounded-full border border-white/5">
                    {[
                      { id: "eq", icon: BarChart2, title: "Graphic EQ" },
                      { id: "wave", icon: Activity, title: "Waveform View" },
                      { id: "note", icon: MessageSquare, title: "Audio Notes" },
                    ].map((tool) => {
                      const Icon = tool.icon;
                      const active = activeBottomTool === tool.id;
                      return (
                        <button
                          key={tool.id}
                          onClick={() => {
                            playMechanicalSound("press");
                            setActiveBottomTool(tool.id as any);
                          }}
                          className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                            active
                              ? "bg-white/20 text-white"
                              : "text-neutral-500 hover:text-neutral-300"
                          }`}
                          title={tool.title}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-[9px] font-sato">
                  <span className="w-5 h-5 rounded-[3px] border border-white/15 bg-white/5 text-neutral-300 flex items-center justify-center font-bold">
                    U
                  </span>
                  <span className="w-5 h-5 rounded-[3px] border border-white/15 bg-white/5 text-neutral-300 flex items-center justify-center font-bold">
                    M
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT BLOCK: Physical Transport Buttons & Giant Jog Wheel (lg:col-span-6) */}
            <div className="lg:col-span-6 flex items-center justify-between gap-4 pl-0 lg:pl-4">
              
              {/* Transport Buttons: STOP & REC/PAUSE Stack */}
              <div className="flex flex-col items-center gap-4">
                
                {/* 1. STOP Button with FluidGlass */}
                <div className="flex flex-col items-center gap-1.5">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={handleStop}
                    className="relative w-16 h-16 rounded-full bg-linear-to-b from-[#2d3038] via-[#1c1e24] to-[#121317] p-1 border border-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.7),inset_0_2px_2px_rgba(255,255,255,0.2)] flex items-center justify-center cursor-pointer group overflow-hidden"
                    title="Stop Playback (Fluid Glass)"
                  >
                    <FluidGlassOverlay
                      type="stop"
                      shape="circle"
                      ior={1.36}
                      thickness={9.5}
                      chromaticAberration={0.2}
                      className="rounded-full"
                    />
                  </motion.button>
                  <span className="text-[10px] font-sato font-bold text-neutral-400 tracking-wider">
                    STOP
                  </span>
                </div>

                {/* 2. REC/PAUSE Button with FluidGlass */}
                <div className="flex flex-col items-center gap-1.5">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={handleRecToggle}
                    className={`relative w-16 h-16 rounded-full p-1 border transition-all cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.7)] overflow-hidden ${
                      isRecording
                        ? "border-red-500 bg-red-950/50 shadow-[0_0_25px_rgba(239,68,68,0.5)]"
                        : "border-red-900/60 bg-linear-to-b from-[#3a1d1d] via-[#211111] to-[#130808]"
                    }`}
                    title="Record / Pause (Fluid Glass)"
                  >
                    <FluidGlassOverlay
                      type="rec"
                      shape="circle"
                      ior={1.42}
                      thickness={10.0}
                      chromaticAberration={0.28}
                      tintColor={isRecording ? "#ef4444" : "#f87171"}
                      isRecording={isRecording}
                      className="rounded-full"
                    />
                  </motion.button>
                  <span className="text-[10px] font-sato font-bold text-neutral-400 tracking-wider">
                    REC/PAUSE
                  </span>
                </div>
              </div>

              {/* Giant Rotary Tape Jog Wheel */}
              <div className="relative flex items-center justify-center">
                
                {/* Top Info Button */}
                <button
                  onClick={() => {
                    playMechanicalSound("press");
                    toast.info("Michal Jelinski • TP-7 Field Studio Deck (96kHz / 24-bit)");
                  }}
                  className="absolute -top-3 right-4 w-7 h-7 rounded-full bg-[#1e2026] border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer z-20 shadow-md"
                  title="Track Information"
                >
                  <span className="text-xs font-serif italic">i</span>
                </button>

                {/* Main Physical Wheel Chassis */}
                <div className="relative w-52 h-52 sm:w-56 sm:h-56 rounded-full bg-linear-to-b from-[#26282f] via-[#17181c] to-[#0d0e11] p-2 border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.85),inset_0_2px_3px_rgba(255,255,255,0.2)] flex items-center justify-center">
                  
                  {/* Rotating Textured Dial Disc */}
                  <motion.div
                    ref={jogRef}
                    style={{
                      transform: `rotate(${jogAngle}deg)`,
                    }}
                    className="w-full h-full rounded-full bg-[#121317] border border-black/90 relative flex items-center justify-center shadow-inner transition-transform duration-100 cursor-grab active:cursor-grabbing"
                    onMouseDown={(e) => {
                      isDraggingWheel.current = true;
                      lastAngle.current = e.clientX;
                    }}
                    onMouseMove={(e) => {
                      if (isDraggingWheel.current) {
                        const delta = e.clientX - lastAngle.current;
                        lastAngle.current = e.clientX;
                        setJogAngle((prev) => prev + delta);
                        setCurrentTimeMs((prev) => Math.max(0, prev + delta * 80));
                      }
                    }}
                    onMouseUp={() => {
                      isDraggingWheel.current = false;
                    }}
                  >
                    {/* Concentric Lathe Grooves */}
                    <div className="absolute inset-4 rounded-full border border-white/5 pointer-events-none" />
                    <div className="absolute inset-8 rounded-full border border-white/5 pointer-events-none" />
                    <div className="absolute inset-12 rounded-full border border-white/5 pointer-events-none" />

                    {/* Radial Etched Line Indicator */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-neutral-600/40 -translate-x-1/2 pointer-events-none" />
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/60" />

                    {/* Radial Curved Texts */}
                    <div className="absolute top-7 right-8 text-[9px] font-sato text-neutral-400 rotate-45 select-none pointer-events-none">
                      3 TRACKS ∞
                    </div>
                    <div className="absolute bottom-8 left-8 text-[9px] font-sato text-neutral-400 -rotate-45 select-none pointer-events-none">
                      96/24
                    </div>

                    {/* Center Concentric Play Button with FluidGlass */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayToggle();
                      }}
                      className="relative w-20 h-20 rounded-full bg-linear-to-b from-[#282b33] via-[#1b1c22] to-[#0e0f13] border border-white/20 shadow-[0_4px_16px_rgba(0,0,0,0.8),inset_0_2px_2px_rgba(255,255,255,0.3)] flex items-center justify-center cursor-pointer group z-20 overflow-hidden"
                      title={isPlaying ? "Pause (Fluid Glass)" : "Play (Fluid Glass)"}
                    >
                      <FluidGlassOverlay
                        type="play"
                        shape="circle"
                        ior={1.42}
                        thickness={11.0}
                        chromaticAberration={0.24}
                        isPlaying={isPlaying}
                        className="rounded-full"
                      />
                    </motion.button>
                  </motion.div>
                </div>

                {/* Bottom Right Metallic Lock Switch Slider */}
                <button
                  onClick={() => {
                    playMechanicalSound("press");
                    setIsLocked((prev) => !prev);
                    toast.info(isLocked ? "Controls unlocked" : "Controls locked");
                  }}
                  className={`absolute -bottom-2 right-4 w-12 h-6 rounded-full border border-white/20 p-0.5 flex items-center transition-all cursor-pointer shadow-md ${
                    isLocked ? "bg-amber-500/30 justify-end" : "bg-neutral-800 justify-start"
                  }`}
                  title={isLocked ? "Unlock controls" : "Lock controls"}
                >
                  <div className="w-5 h-5 rounded-full bg-linear-to-b from-neutral-200 to-neutral-400 shadow-md flex items-center justify-center">
                    {isLocked ? (
                      <Lock className="w-2.5 h-2.5 text-black" />
                    ) : (
                      <Unlock className="w-2.5 h-2.5 text-neutral-700" />
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Device Bottom Home Indicator Line */}
        <div className="w-32 h-1 bg-white/25 rounded-full mx-auto mt-3" />
      </div>
    </div>
  );
}

export default TactileFieldRecorder;
