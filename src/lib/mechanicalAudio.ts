// Procedural Web Audio API sound generator for tactile mechanical keyboard clicks
// Modeled after Cherry MX Red switches in an aluminum plate / thick PBT keycap chassis
// Features deep, warm bottom-out "thock" with zero high-pitched glassy clicks.
let audioCtx: AudioContext | null = null;
let soundsEnabled = true;

/**
 * Configure whether interactive UI / mechanical sounds are active globally.
 */
export function setSoundsEnabled(enabled: boolean) {
  soundsEnabled = enabled;
}

/**
 * Query whether sounds are currently enabled.
 */
export function areSoundsEnabled(): boolean {
  return soundsEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Play an authentic mechanical keyboard sound (solid bottom-out "thock" / "thud")
 */
export function playMechanicalSound(variant: "press" | "release" = "press") {
  if (!soundsEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Micro pitch variance for natural typing acoustics
    const pitchShift = 1 + (Math.random() - 0.5) * 0.08;

    if (variant === "press") {
      // 1. Deep Plastic Impact Body (The main "thock" inside keycap & plate cavity)
      // Triangle wave sweeps quickly from 220Hz down to 60Hz with warm lowpass filtering
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      const bodyFilter = ctx.createBiquadFilter();

      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(230 * pitchShift, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(55, now + 0.045);

      bodyFilter.type = "lowpass";
      bodyFilter.frequency.setValueAtTime(420, now);
      bodyFilter.frequency.exponentialRampToValueAtTime(140, now + 0.04);
      bodyFilter.Q.setValueAtTime(1.8, now);

      bodyGain.gain.setValueAtTime(0.45, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      bodyOsc.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(ctx.destination);

      bodyOsc.start(now);
      bodyOsc.stop(now + 0.05);

      // 2. Low-end Sub-Bass Thump (Solid deskmat / PCB weight)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();

      subOsc.type = "sine";
      subOsc.frequency.setValueAtTime(85 * pitchShift, now);
      subOsc.frequency.exponentialRampToValueAtTime(38, now + 0.055);

      subGain.gain.setValueAtTime(0.35, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);

      subOsc.start(now);
      subOsc.stop(now + 0.065);

      // 3. Muffled Stem Friction & Bottom-Out Knock (Warm noise transient without glassy highs)
      // Heavily lowpass filtered white noise at ~550Hz to emulate matte plastic striking nylon
      const knockLength = Math.floor(ctx.sampleRate * 0.022);
      const knockBuffer = ctx.createBuffer(1, knockLength, ctx.sampleRate);
      const knockData = knockBuffer.getChannelData(0);
      for (let i = 0; i < knockLength; i++) {
        knockData[i] =
          (Math.random() * 2 - 1) * Math.exp(-i / (knockLength * 0.28));
      }

      const knockSrc = ctx.createBufferSource();
      knockSrc.buffer = knockBuffer;

      const knockFilter = ctx.createBiquadFilter();
      knockFilter.type = "lowpass";
      knockFilter.frequency.setValueAtTime(580 * pitchShift, now);
      knockFilter.Q.setValueAtTime(1.2, now);

      const knockGain = ctx.createGain();
      knockGain.gain.setValueAtTime(0.28, now);
      knockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

      knockSrc.connect(knockFilter);
      knockFilter.connect(knockGain);
      knockGain.connect(ctx.destination);

      knockSrc.start(now);
    } else {
      // Release: Soft top-out tap as the spring returns the keycap to top housing
      // Very light low-mid click (~350Hz), no harsh glass clinking
      const topOsc = ctx.createOscillator();
      const topGain = ctx.createGain();
      const topFilter = ctx.createBiquadFilter();

      topOsc.type = "sine";
      topOsc.frequency.setValueAtTime(190 * pitchShift, now);
      topOsc.frequency.exponentialRampToValueAtTime(70, now + 0.025);

      topFilter.type = "lowpass";
      topFilter.frequency.setValueAtTime(320, now);

      topGain.gain.setValueAtTime(0.16, now);
      topGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      topOsc.connect(topFilter);
      topFilter.connect(topGain);
      topGain.connect(ctx.destination);

      topOsc.start(now);
      topOsc.stop(now + 0.03);
    }
  } catch {
    // Audio may be blocked by browser policy until first gesture
  }
}

/**
 * Procedural paper rustle sound mimicking crisp parchment folding and sliding into an envelope pocket
 */
/**
 * A full key stroke: the press click, then the release click a moment later.
 * Use this for buttons; use playMechanicalSound directly only when press and release are separate events.
 */
export function playKeyPress(releaseDelayMs = 70) {
  playMechanicalSound("press");
  setTimeout(() => playMechanicalSound("release"), releaseDelayMs);
}

export function playPaperRustleSound() {
  if (!soundsEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.22;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Filtered noise with organic envelope mimicking paper friction
    for (let i = 0; i < data.length; i++) {
      const progress = i / data.length;
      const envelope = Math.sin(progress * Math.PI) * (1 - progress * 0.4);
      data[i] = (Math.random() * 2 - 1) * envelope;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
  } catch {
    // Ignore audio policy blocks
  }
}

/**
 * Deep resonant wax seal stamping sound (warm bass thump + subtle metallic/brass ring)
 */
export function playWaxSealThudSound() {
  if (!soundsEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Heavy resonant wax thump (solid desk contact)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = "triangle";
    bodyOsc.frequency.setValueAtTime(120, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(38, now + 0.08);

    bodyGain.gain.setValueAtTime(0.5, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.1);

    // 2. Brass stamp high transient
    const stampOsc = ctx.createOscillator();
    const stampGain = ctx.createGain();
    stampOsc.type = "sine";
    stampOsc.frequency.setValueAtTime(480, now);
    stampOsc.frequency.exponentialRampToValueAtTime(180, now + 0.04);

    stampGain.gain.setValueAtTime(0.18, now);
    stampGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    stampOsc.connect(stampGain);
    stampGain.connect(ctx.destination);
    stampOsc.start(now);
    stampOsc.stop(now + 0.05);
  } catch {
    // Ignore audio policy blocks
  }
}

/**
 * Cinematic airmail whoosh sound when the sealed envelope takes flight
 */
export function playAirmailWhooshSound() {
  if (!soundsEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.45;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const p = i / data.length;
      const env = Math.pow(Math.sin(p * Math.PI), 1.5);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + duration * 0.55);
    filter.frequency.exponentialRampToValueAtTime(500, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + duration * 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
  } catch {
    // Ignore audio policy blocks
  }
}

