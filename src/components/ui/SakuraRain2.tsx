import { useEffect, useRef } from "react";
import { debounce } from "@/lib/utils";

// --- Shaders ---
const SAKURA_POINT_VSH = `
uniform mat4 uProjection;
uniform mat4 uModelview;
uniform vec3 uResolution;
uniform vec3 uOffset;
uniform vec3 uDOF;  //x:focus distance, y:focus radius, z:max radius
uniform vec3 uFade; //x:start distance, y:half distance, z:near fade start

attribute vec3 aPosition;
attribute vec3 aEuler;
attribute vec4 aMisc; //x:size, y:alpha, z:colorTone, w:type (0:leaf, 1:flower)

varying vec3 pposition;
varying float psize;
varying float palpha;
varying float pcolorTone;
varying float ptype;
varying float pdist;

varying vec3 normX;
varying vec3 normY;
varying vec3 normZ;
varying vec3 normal;

varying float diffuse;
varying float specular;

void main(void) {
    vec4 pos = uModelview * vec4(aPosition + uOffset, 1.0);
    gl_Position = uProjection * pos;
    // Perspective point size with clamped visibility bounds
    gl_PointSize = aMisc.x * uProjection[1][1] / -pos.z * uResolution.y * 0.72;
    gl_PointSize = clamp(gl_PointSize, 12.0, 160.0);
    
    pposition = pos.xyz;
    psize = aMisc.x;
    palpha = aMisc.y;
    pcolorTone = aMisc.z;
    ptype = aMisc.w;
    pdist = length(pos.xyz);
    
    vec3 elrsn = sin(aEuler);
    vec3 elrcs = cos(aEuler);
    mat3 rotx = mat3(
        1.0, 0.0, 0.0,
        0.0, elrcs.x, elrsn.x,
        0.0, -elrsn.x, elrcs.x
    );
    mat3 roty = mat3(
        elrcs.y, 0.0, -elrsn.y,
        0.0, 1.0, 0.0,
        elrsn.y, 0.0, elrcs.y
    );
    mat3 rotz = mat3(
        elrcs.z, elrsn.z, 0.0, 
        -elrsn.z, elrcs.z, 0.0,
        0.0, 0.0, 1.0
    );
    mat3 rotmat = rotx * roty * rotz;
    normal = rotmat[2];
    
    mat3 trrotm = mat3(
        rotmat[0][0], rotmat[1][0], rotmat[2][0],
        rotmat[0][1], rotmat[1][1], rotmat[2][1],
        rotmat[0][2], rotmat[1][2], rotmat[2][2]
    );
    normX = trrotm[0];
    normY = trrotm[1];
    normZ = trrotm[2];
    
    const vec3 lit = vec3(0.6917144638660746, 0.6917144638660746, -0.20751433915982237);
    
    float tmpdfs = dot(lit, normal);
    if(tmpdfs < 0.0) {
        normal = -normal;
        tmpdfs = dot(lit, normal);
    }
    diffuse = 0.45 + tmpdfs * 0.7;
    
    vec3 eyev = normalize(-pos.xyz);
    if(dot(eyev, normal) > 0.0) {
        vec3 hv = normalize(eyev + lit);
        specular = pow(max(dot(hv, normal), 0.0), 22.0);
    }
    else {
        specular = 0.0;
    }
}
`;

const SAKURA_POINT_FSH = `
precision highp float;

// Multi-texture slots (supporting up to 6 concurrent particle textures)
uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform sampler2D uTex2;
uniform sampler2D uTex3;
uniform sampler2D uTex4;
uniform sampler2D uTex5;

// Per-slot 3D bending mode: 0.0 = leaf (diagonal botanical bending), 1.0 = flower (bowl cupping), 2.0 = flat/gentle
uniform float uBendMode0;
uniform float uBendMode1;
uniform float uBendMode2;
uniform float uBendMode3;
uniform float uBendMode4;
uniform float uBendMode5;

varying vec3 pposition;
varying float psize;
varying float palpha;
varying float pcolorTone;
varying float ptype;
varying float pdist;

varying vec3 normX;
varying vec3 normY;
varying vec3 normZ;
varying vec3 normal;

varying float diffuse;
varying float specular;

void main(void) {
    vec3 p = vec3(gl_PointCoord - vec2(0.5, 0.5), 0.0) * 2.0;
    vec3 d = vec3(0.0, 0.0, -1.0);
    float nd = normZ.z;
    if(abs(nd) < 0.0001) discard;
    
    float np = dot(normZ, p);
    vec3 tp = p + d * np / nd;
    vec2 coord = vec2(dot(normX, tp), dot(normY, tp));
    
    // coord is in range [-1.0, 1.0] across the point sprite quad
    // Map to normalized UV [0.0, 1.0]
    vec2 uv = vec2(coord.x * 0.5 + 0.5, 0.5 - coord.y * 0.5);
    
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
    
    vec4 texCol = vec4(1.0);
    float bendMode = 0.0;
    int slot = int(ptype + 0.5);
    
    if (slot <= 0) {
        texCol = texture2D(uTex0, uv);
        bendMode = uBendMode0;
    } else if (slot == 1) {
        texCol = texture2D(uTex1, uv);
        bendMode = uBendMode1;
    } else if (slot == 2) {
        texCol = texture2D(uTex2, uv);
        bendMode = uBendMode2;
    } else if (slot == 3) {
        texCol = texture2D(uTex3, uv);
        bendMode = uBendMode3;
    } else if (slot == 4) {
        texCol = texture2D(uTex4, uv);
        bendMode = uBendMode4;
    } else {
        texCol = texture2D(uTex5, uv);
        bendMode = uBendMode5;
    }
    
    if (texCol.a < 0.05) discard;
    
    vec3 localNorm;
    if (bendMode > 0.5 && bendMode < 1.5) {
        // --- FLOWER BLOSSOM (3D Dish / Bowl Cupping across petals) ---
        vec2 cuv = uv - vec2(0.5, 0.5);
        vec3 bowlNorm = normX * (-cuv.x * 1.5) + normY * (cuv.y * 1.5);
        localNorm = normalize(normal + bowlNorm);
    } else if (bendMode >= 1.5) {
        // --- FLAT / GENTLE ROLL (Petal slice or flat foliage) ---
        vec2 cuv = uv - vec2(0.5, 0.5);
        vec3 rollNorm = normX * (-cuv.x * 0.45) + normY * (-cuv.y * 0.45);
        localNorm = normalize(normal + rollNorm);
    } else {
        // --- BOTANICAL LEAF (Longitudinal arch + transverse V-fold + margin ripple) ---
        vec2 cuv = (uv - vec2(0.5, 0.5)) * 2.0;
        // Longitudinal axis runs from bottom-left (-1,-1) to top-right (1,1)
        float longAxis = (cuv.x + cuv.y) * 0.7071;
        float transAxis = (-cuv.x + cuv.y) * 0.7071;
        
        float archGradient = -0.50 * longAxis - 0.25 * longAxis * longAxis;
        float foldGradient = -sign(transAxis) * 0.35 * smoothstep(0.05, 0.40, abs(transAxis));
        float marginRipple = sin(longAxis * 9.0 + transAxis * 5.0) * 0.12 * smoothstep(0.15, 0.60, abs(transAxis));
        
        vec3 leafBend = normX * (foldGradient + marginRipple) + normY * archGradient;
        localNorm = normalize(normal + leafBend);
    }
    
    // Double-sided lighting so tumbling particles catch illumination on both sides
    const vec3 lit = vec3(0.6917144638660746, 0.6917144638660746, -0.20751433915982237);
    float NdotL_front = max(0.0, dot(localNorm, lit));
    float NdotL_back = max(0.0, dot(-localNorm, lit));
    
    // Velvety diffuse illumination with soft wrap and high matte roughness
    float diff = 0.68 + max(NdotL_front, NdotL_back * 0.60) * 0.32;
    
    // Tactile micro-grain paper/petal texture
    float grain = fract(sin(dot(floor(coord * 125.0), vec2(12.9898, 78.233))) * 43758.5453);
    diff += (grain - 0.5) * 0.05;
    
    // Subtle organic warmth / pastel tone variation
    vec3 baseCol = texCol.rgb;
    vec3 warmTint = vec3(1.04, 0.98, 0.92);
    vec3 blushTint = vec3(1.02, 0.95, 0.97);
    vec3 tone = mix(blushTint, warmTint, pcolorTone);
    
    vec3 finalCol = baseCol * tone * diff;
    
    // Fully opaque solid sakura blossom particle (using PNG alpha boundary)
    gl_FragColor = vec4(finalCol, texCol.a * palpha);
}
`;

const FX_COMMON_VSH = `
uniform vec3 uResolution;
attribute vec2 aPosition;

varying vec2 texCoord;
varying vec2 screenCoord;

void main(void) {
    gl_Position = vec4(aPosition, 0.0, 1.0);
    texCoord = aPosition.xy * 0.5 + vec2(0.5, 0.5);
    screenCoord = aPosition.xy * vec2(uResolution.z, 1.0);
}
`;

const FX_BRIGHTBUF_FSH = `
precision highp float;
uniform sampler2D uSrc;
varying vec2 texCoord;

void main(void) {
    vec4 col = texture2D(uSrc, texCoord);
    gl_FragColor = vec4(col.rgb * 2.0 - vec3(0.5), col.a);
}
`;

const FX_DIRBLUR_R4_FSH = `
precision highp float;
uniform sampler2D uSrc;
uniform vec2 uDelta;
uniform vec4 uBlurDir; //dir(x, y), stride(z, w)
varying vec2 texCoord;

void main(void) {
    vec4 col = texture2D(uSrc, texCoord);
    col = col + texture2D(uSrc, texCoord + uBlurDir.xy * uDelta);
    col = col + texture2D(uSrc, texCoord - uBlurDir.xy * uDelta);
    col = col + texture2D(uSrc, texCoord + (uBlurDir.xy + uBlurDir.zw) * uDelta);
    col = col + texture2D(uSrc, texCoord - (uBlurDir.xy + uBlurDir.zw) * uDelta);
    gl_FragColor = col / 5.0;
}
`;

const PP_FINAL_VSH = `
uniform vec3 uResolution;
attribute vec2 aPosition;
varying vec2 texCoord;
varying vec2 screenCoord;
void main(void) {
    gl_Position = vec4(aPosition, 0.0, 1.0);
    texCoord = aPosition.xy * 0.5 + vec2(0.5, 0.5);
    screenCoord = aPosition.xy * vec2(uResolution.z, 1.0);
}
`;

const PP_FINAL_FSH = `
precision highp float;
uniform sampler2D uSrc;
uniform sampler2D uBloom;
varying vec2 texCoord;
void main(void) {
    vec4 srccol = texture2D(uSrc, texCoord);
    vec4 bloomcol = texture2D(uBloom, texCoord);
    vec4 col = srccol + bloomcol * 0.18;
    // Keep solid alpha, no vignette darkening or transparency fade
    gl_FragColor = vec4(col.rgb, srccol.a);
}
`;

// --- Math Utilities ---
const Vector3 = {
  create: (x: number, y: number, z: number) => ({ x, y, z }),
  dot: (v0: any, v1: any) => v0.x * v1.x + v0.y * v1.y + v0.z * v1.z,
  cross: (v: any, v0: any, v1: any) => {
    v.x = v0.y * v1.z - v0.z * v1.y;
    v.y = v0.z * v1.x - v0.x * v1.z;
    v.z = v0.x * v1.y - v0.y * v1.x;
  },
  normalize: (v: any) => {
    let l = v.x * v.x + v.y * v.y + v.z * v.z;
    if (l > 0.00001) {
      l = 1.0 / Math.sqrt(l);
      v.x *= l;
      v.y *= l;
      v.z *= l;
    }
  },
  arrayForm: (v: any) => new Float32Array([v.x, v.y, v.z]),
};

const Matrix44 = {
  createIdentity: () =>
    new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  loadProjection: (
    m: Float32Array,
    aspect: number,
    vdeg: number,
    near: number,
    far: number,
  ) => {
    const h = near * Math.tan(((vdeg * Math.PI) / 180.0) * 0.5) * 2.0;
    const w = h * aspect;
    m.fill(0);
    m[0] = (2.0 * near) / w;
    m[5] = (2.0 * near) / h;
    m[10] = -(far + near) / (far - near);
    m[11] = -1.0;
    m[14] = (-2.0 * far * near) / (far - near);
  },
  loadLookAt: (m: Float32Array, vpos: any, vlook: any, vup: any) => {
    const frontv = Vector3.create(
      vpos.x - vlook.x,
      vpos.y - vlook.y,
      vpos.z - vlook.z,
    );
    Vector3.normalize(frontv);
    const sidev = Vector3.create(1, 0, 0);
    Vector3.cross(sidev, vup, frontv);
    Vector3.normalize(sidev);
    const topv = Vector3.create(1, 0, 0);
    Vector3.cross(topv, frontv, sidev);
    Vector3.normalize(topv);
    m[0] = sidev.x;
    m[1] = topv.x;
    m[2] = frontv.x;
    m[3] = 0;
    m[4] = sidev.y;
    m[5] = topv.y;
    m[6] = frontv.y;
    m[7] = 0;
    m[8] = sidev.z;
    m[9] = topv.z;
    m[10] = frontv.z;
    m[11] = 0;
    m[12] = -(vpos.x * m[0] + vpos.y * m[4] + vpos.z * m[8]);
    m[13] = -(vpos.x * m[1] + vpos.y * m[5] + vpos.z * m[9]);
    m[14] = -(vpos.x * m[2] + vpos.y * m[6] + vpos.z * m[10]);
    m[15] = 1.0;
  },
  multiplyVector: (m: Float32Array, v: number[]) => {
    const x = v[0],
      y = v[1],
      z = v[2],
      w = v[3] ?? 1.0;
    const nx = m[0] * x + m[4] * y + m[8] * z + m[12] * w;
    const ny = m[1] * x + m[5] * y + m[9] * z + m[13] * w;
    const nz = m[2] * x + m[6] * y + m[10] * z + m[14] * w;
    const nw = m[3] * x + m[7] * y + m[11] * z + m[15] * w;
    return [nx, ny, nz, nw];
  },
};

// --- Texture Profile Interface ---
export interface SakuraTextureConfig {
  id: string;
  src: string; // Relative path (e.g. 'gfx/cherryleaf1.webp') or absolute URL
  count?: number; // Fixed particle count (e.g. 2 for rare cherry flower)
  weight?: number; // Relative distribution weight if count is not specified (e.g. 1.0)
  bendType?: "leaf" | "flower" | "flat"; // 3D Shader bending profile: "leaf" (botanical fold), "flower" (bowl cupping), "flat"
  mass?: number; // Gravitational attraction mass multiplier (default: 1.0, flower: 2.2)
  tier?: "flower" | "leafHero" | "leafMid" | "leafMicro" | "autoLeaf"; // Aerodynamics & size tier
  sizeScale?: number; // Optional scale multiplier for this specific asset
}

// Utility to distribute particles among configured textures
function getTextureAssignments(
  totalCount: number,
  textures: SakuraTextureConfig[],
): number[] {
  const result: number[] = new Array(totalCount).fill(0);
  if (!textures || textures.length === 0) return result;

  let assignedCount = 0;
  const counts: number[] = textures.map((t) => {
    if (typeof t.count === "number" && t.count >= 0) {
      const c = Math.min(t.count, totalCount - assignedCount);
      assignedCount += c;
      return c;
    }
    return 0;
  });

  const remaining = Math.max(0, totalCount - assignedCount);
  const unassignedWeights = textures.map((t) => {
    if (typeof t.count === "number") return 0;
    return typeof t.weight === "number" && t.weight > 0 ? t.weight : 1.0;
  });
  const totalWeight = unassignedWeights.reduce((a, b) => a + b, 0);

  if (totalWeight > 0 && remaining > 0) {
    let distributed = 0;
    textures.forEach((_, idx) => {
      if (typeof textures[idx].count !== "number") {
        const c = Math.round(
          (unassignedWeights[idx] / totalWeight) * remaining,
        );
        counts[idx] += c;
        distributed += c;
      }
    });
    const diff = remaining - distributed;
    if (diff !== 0) {
      const firstUnassigned = textures.findIndex(
        (t) => typeof t.count !== "number",
      );
      if (firstUnassigned !== -1) {
        counts[firstUnassigned] = Math.max(0, counts[firstUnassigned] + diff);
      } else {
        counts[0] = Math.max(0, counts[0] + diff);
      }
    }
  }

  let curIndex = 0;
  counts.forEach((c, slotIdx) => {
    for (let k = 0; k < c && curIndex < totalCount; k++) {
      result[curIndex++] = slotIdx;
    }
  });
  while (curIndex < totalCount) {
    result[curIndex++] = 0;
  }

  // Shuffle assignments so texture types are evenly distributed across all depth layers
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }

  return result;
}

// =============================================================================
// SAKURA RAIN TUNING CONTROLS
// Everything you need to tweak (textures, densities, speeds, cursor repulsion,
// planar collisions, force dampening, and gravitational grouping) is conveniently grouped here:
// =============================================================================
const SAKURA_CONFIG = {
  // --- Texture Profiles & Multi-Texture Registry ---
  // To add a new texture:
  // 1. Drop your PNG in public/gfx/ (e.g. cherryleaf2.png, petal.png)
  // 2. Add an entry to this `textures` array!
  // The system automatically allocates texture units (up to 6 concurrent slots),
  // assigns particles according to weight or count, and applies 3D bending & mass.
  textures: [
    {
      id: "cherryleaf1",
      src: "gfx/cherryleaf1.webp",
      weight: 0.65, // Standard falling leaf petal (~65% of particles)
      bendType: "leaf" as const, // Botanical 3D curve (longitudinal arch + transverse fold)
      mass: 0.5, // Standard leaf mass
      tier: "autoLeaf" as const, // Distributed automatically across micro, mid, and hero tiers
    },
    {
      id: "cherryflower1",
      src: "gfx/cherryflower1.webp",
      weight: 0.35, // 5-petal cherry blossom flower (~35% of particles)
      bendType: "flower" as const, // 3D dish / bowl cupping across petals
      mass: 2.2, // Heavier blossom creates higher wake/gravity
      tier: "flower" as const, // Blossom flutter profile
    },
  ] as SakuraTextureConfig[],

  // --- Particle Density ---
  particles: {
    totalCount: 210, // Total falling leaves and flowers on screen
  },

  // --- Aerodynamics, Size & Speed by Tier ---
  tiers: {
    flower: {
      sizeMin: 1.85,
      sizeMax: 2.45,
      fallSpeedMin: 0.42,
      fallSpeedMax: 0.62,
      swayAmp: 1.2,
      swaySpeedMin: 1.0,
      swaySpeedMax: 1.4,
      rollTiltAmp: 0.35,
      pitchWobbleAmp: 0.15,
    },
    leafMicro: {
      sizeMin: 0.75,
      sizeMax: 1.1,
      fallSpeedMin: 0.52,
      fallSpeedMax: 0.82,
      swayAmp: 0.65,
      swaySpeedMin: 1.4,
      swaySpeedMax: 2.0,
      rollTiltAmp: 0.6,
      pitchWobbleAmp: 0.3,
    },
    leafMid: {
      sizeMin: 1.1,
      sizeMax: 1.55,
      fallSpeedMin: 0.75,
      fallSpeedMax: 1.1,
      swayAmp: 0.9,
      swaySpeedMin: 1.6,
      swaySpeedMax: 2.2,
      rollTiltAmp: 0.65,
      pitchWobbleAmp: 0.35,
    },
    leafHero: {
      sizeMin: 1.55,
      sizeMax: 2.1,
      fallSpeedMin: 0.98,
      fallSpeedMax: 1.38,
      swayAmp: 1.25,
      swaySpeedMin: 1.7,
      swaySpeedMax: 2.2,
      rollTiltAmp: 0.7,
      pitchWobbleAmp: 0.4,
    },
  },

  // --- Wind & Global Atmospheric Drift ---
  wind: {
    driftX: 2, // Base breeze to the right (+X)
    driftXVariance: 1, // Random wind variation
    driftZVariance: 0.2, // Depth drift (+/- Z)
  },

  // --- Mouse / Cursor Interactivity ---
  cursor: {
    repelRadius: 0.17, // Distance threshold in screen space (0.10 = very tight, 0.30 = broad)
    repelStrength: 20.0, // Outward deflection force
    updraftLift: 0.3, // Gentle upward air-draft when cursor is near
    rotationalTorque: 7.0, // Spinning torque imparted by cursor
  },

  // --- Force Dampening & Velocity Safety Clamps ---
  damping: {
    maxImpulseSpeed: 10.0, // Maximum linear impulse speed allowed (caps extreme spikes from cursor/hits)
    maxUpwardSpeed: 1.0, // Strict ceiling on upward velocity so petals NEVER float upwards indefinitely
    maxRotationalSpeed: 8.0, // Maximum angular rate (rad/s) so petals never spin wildly like propellers
    baseDecayRate: 2.8, // Base fluid damping rate
    highSpeedDragMultiplier: 2.2, // Extra quadratic drag applied when forces act too strongly
  },

  // --- 3D Planar Leaf-to-Leaf Collisions (No Phantom Clipping) ---
  planarCollision: {
    radiusFactor: 0.52, // Scale multiplier defining physical leaf boundary
    repulsionForce: 4.0, // Push-apart force when leaves touch
    faceOnCushion: 4.0, // Extra resistance when planes meet broadside / face-to-face
    contactTorque: 7.0, // Rotational twist that flips leaves away from each other
  },

  // --- Gravitational Grouping & Slipstream Flocking ---
  grouping: {
    enabled: true, // Enable/disable cluster formation
    attractDistance: 4.2, // Maximum distance where leaves feel mutual attraction
    pullStrength: 0.55, // Strength of horizontal pull bringing petals into clusters
    downwardDraft: 0.25, // Slipstream downwash: grouped petals fall FASTER together, never floating up
    swaySyncRate: 0.035, // Synchronization rate that makes cluster members sway together
  },
};

class BlossomParticle {
  velocity = [0, 0, 0];
  rotation = [0, 0, 0];
  position = [0, 0, 0];
  euler = [0, 0, 0];
  size = 1.0;
  alpha = 1.0;
  colorTone = 0.5;
  particleType = 0.0;
  mass = 1.0;
  zkey = 0.0;
  mouseVelocity = [0, 0, 0];
  rotationalImpulse = [0, 0, 0];

  // Botanical flutter & aerodynamic pendular sway
  swaySpeed = 1.6;
  swayPhase = 0.0;
  swayAmp = 0.85;
  baseFallSpeed = 1.0;
  rollTiltAmp = 0.65;
  pitchWobbleAmp = 0.35;

  setVelocity(vx: number, vy: number, vz: number) {
    this.velocity = [vx, vy, vz];
    this.baseFallSpeed = Math.abs(vy);
  }
  setRotation(rx: number, ry: number, rz: number) {
    this.rotation = [rx, ry, rz];
  }
  setPosition(nx: number, ny: number, nz: number) {
    this.position = [nx, ny, nz];
  }
  setEulerAngles(rx: number, ry: number, rz: number) {
    this.euler = [rx, ry, rz];
  }
  setSize(s: number) {
    this.size = s;
  }

  update(dt: number) {
    // Increment sway oscillation
    this.swayPhase += this.swaySpeed * dt;

    // Aerodynamic terminal velocity: petals fall slower when facing flat against the air,
    // and slip faster when tilted vertically
    const tiltFlatness =
      Math.abs(Math.cos(this.euler[0])) * Math.abs(Math.cos(this.euler[2]));
    const dynamicFallRate =
      this.baseFallSpeed * (0.65 + 0.35 * (1.0 - tiltFlatness));

    // Pendular horizontal sway and drift
    const swayDriftX = Math.sin(this.swayPhase) * this.swayAmp;
    const swayDriftZ = Math.cos(this.swayPhase * 0.73) * (this.swayAmp * 0.55);

    // Apply linear displacement with smooth global drift and mouse forces
    this.position[0] +=
      (this.velocity[0] + swayDriftX + this.mouseVelocity[0]) * dt;
    this.position[1] += (-dynamicFallRate + this.mouseVelocity[1]) * dt;
    this.position[2] +=
      (this.velocity[2] + swayDriftZ + this.mouseVelocity[2]) * dt;

    // Aerodynamic banking: falling petals bank into their drift direction
    const bankingRoll = Math.sin(this.swayPhase) * this.rollTiltAmp;
    const pitchingWobble = Math.cos(this.swayPhase * 1.3) * this.pitchWobbleAmp;

    // Continuous 3D tumbling rotation with aerodynamic banking and cursor torque impulses
    this.euler[0] +=
      (this.rotation[0] + pitchingWobble + this.rotationalImpulse[0]) * dt;
    this.euler[1] += (this.rotation[1] + this.rotationalImpulse[1]) * dt;
    this.euler[2] +=
      (this.rotation[2] + bankingRoll + this.rotationalImpulse[2]) * dt;

    // Dampening & speed safety limits if forces act too strongly
    const dCfg = SAKURA_CONFIG.damping;
    const currentSpeedSq =
      this.mouseVelocity[0] * this.mouseVelocity[0] +
      this.mouseVelocity[1] * this.mouseVelocity[1] +
      this.mouseVelocity[2] * this.mouseVelocity[2];

    const maxSpeed = dCfg.maxImpulseSpeed;
    if (currentSpeedSq > maxSpeed * maxSpeed) {
      const scale = maxSpeed / Math.sqrt(currentSpeedSq);
      this.mouseVelocity[0] *= scale;
      this.mouseVelocity[1] *= scale;
      this.mouseVelocity[2] *= scale;
    }

    // Strict ceiling on upward velocity: particles can never hover or float upwards indefinitely
    if (this.mouseVelocity[1] > dCfg.maxUpwardSpeed) {
      this.mouseVelocity[1] = dCfg.maxUpwardSpeed;
    }

    // Quadratic air drag: aggressively damp down excessive forces
    const currentSpeed = Math.sqrt(currentSpeedSq);
    const speedRatio = Math.min(currentSpeed / maxSpeed, 1.0);
    const effectiveDecayRate =
      dCfg.baseDecayRate * (1.0 + speedRatio * dCfg.highSpeedDragMultiplier);
    const decay = Math.exp(-effectiveDecayRate * dt);

    this.mouseVelocity[0] *= decay;
    this.mouseVelocity[1] *= decay;
    this.mouseVelocity[2] *= decay;

    // Rotational impulse clamp & damping
    const rotSpeedSq =
      this.rotationalImpulse[0] * this.rotationalImpulse[0] +
      this.rotationalImpulse[1] * this.rotationalImpulse[1] +
      this.rotationalImpulse[2] * this.rotationalImpulse[2];

    const maxRot = dCfg.maxRotationalSpeed;
    if (rotSpeedSq > maxRot * maxRot) {
      const rotScale = maxRot / Math.sqrt(rotSpeedSq);
      this.rotationalImpulse[0] *= rotScale;
      this.rotationalImpulse[1] *= rotScale;
      this.rotationalImpulse[2] *= rotScale;
    }

    this.rotationalImpulse[0] *= decay;
    this.rotationalImpulse[1] *= decay;
    this.rotationalImpulse[2] *= decay;
  }
}

export interface SakuraRain2Props {
  textures?: SakuraTextureConfig[];
  totalParticles?: number;
}

export function SakuraRain2({
  textures,
  totalParticles,
}: SakuraRain2Props = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const mousePos = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext("webgl", { alpha: true }) ||
      (canvas.getContext("experimental-webgl", {
        alpha: true,
      }) as WebGLRenderingContext);
    if (!gl) return;

    const isVisibleRef = { current: true };

    const activeTexturesConfig = textures || SAKURA_CONFIG.textures;
    const totalParticleCount =
      totalParticles ?? SAKURA_CONFIG.particles.totalCount;

    // --- State Management ---
    const renderSpec: any = {
      width: 0,
      height: 0,
      aspect: 1,
      array: new Float32Array(3),
      halfWidth: 0,
      halfHeight: 0,
      halfArray: new Float32Array(3),
      setSize(w: number, h: number) {
        this.width = w;
        this.height = h;
        this.aspect = w / h;
        this.array[0] = w;
        this.array[1] = h;
        this.array[2] = this.aspect;
        this.halfWidth = Math.floor(w / 2);
        this.halfHeight = Math.floor(h / 2);
        this.halfArray = new Float32Array([
          this.halfWidth,
          this.halfHeight,
          this.halfWidth / this.halfHeight,
        ]);
      },
    };

    const pointFlower: any = {
      numFlowers: totalParticleCount,
      offset: new Float32Array([0, 0, 0]),
      fader: Vector3.create(0, 10, 0),
      area: Vector3.create(20, 20, 20),
    };

    const camera = {
      position: Vector3.create(0, 0, 100),
      lookat: Vector3.create(0, 0, 0),
      up: Vector3.create(0, 1, 0),
      dof: Vector3.create(10, 6, 12),
      matrix: Matrix44.createIdentity(),
    };

    const projection = {
      angle: 60,
      nearfar: new Float32Array([0.1, 100]),
      matrix: Matrix44.createIdentity(),
    };
    const timeInfo = {
      start: Date.now(),
      prev: Date.now(),
      delta: 0,
      elapsed: 0,
    };
    const effectLib: any = {};

    // --- Helper Functions ---
    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };

    const createShader = (
      vtx: string,
      frg: string,
      uniforms: string[],
      attrs: string[],
    ) => {
      const vs = compileShader(gl.VERTEX_SHADER, vtx);
      const fs = compileShader(gl.FRAGMENT_SHADER, frg);
      if (!vs || !fs) return null;
      const prog = gl.createProgram() as any;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(prog));
        return null;
      }
      prog.uniforms = {};
      uniforms.forEach(
        (u) => (prog.uniforms[u] = gl.getUniformLocation(prog, u)),
      );
      prog.attributes = {};
      attrs.forEach(
        (a) => (prog.attributes[a] = gl.getAttribLocation(prog, a)),
      );
      return prog;
    };

    const cleanupRenderTargets = () => {
      const rtList = ["mainRT", "wFullRT0", "wFullRT1", "wHalfRT0", "wHalfRT1"];
      rtList.forEach((name) => {
        const rt = renderSpec[name];
        if (rt) {
          try {
            if (rt.frameBuffer) gl.deleteFramebuffer(rt.frameBuffer);
            if (rt.renderBuffer) gl.deleteRenderbuffer(rt.renderBuffer);
            if (rt.texture) gl.deleteTexture(rt.texture);
          } catch {
            // Ignore if context was lost
          }
          delete renderSpec[name];
        }
      });
    };

    const createRenderTarget = (w: number, h: number) => {
      const safeW = Math.max(1, Math.floor(w));
      const safeH = Math.max(1, Math.floor(h));
      const rt: any = {
        width: safeW,
        height: safeH,
        sizeArray: new Float32Array([safeW, safeH, safeW / safeH]),
        dtxArray: new Float32Array([1 / safeW, 1 / safeH]),
        frameBuffer: null,
        renderBuffer: null,
        texture: null,
      };
      if (gl.isContextLost()) return rt;
      rt.frameBuffer = gl.createFramebuffer();
      rt.renderBuffer = gl.createRenderbuffer();
      rt.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, rt.texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        safeW,
        safeH,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, rt.frameBuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        rt.texture,
        0,
      );
      gl.bindRenderbuffer(gl.RENDERBUFFER, rt.renderBuffer);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, safeW, safeH);
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        rt.renderBuffer,
      );
      return rt;
    };

    const setViewports = () => {
      cleanupRenderTargets();
      renderSpec.setSize(gl.canvas.width, gl.canvas.height);
      gl.viewport(0, 0, renderSpec.width, renderSpec.height);
      const rtList = ["mainRT", "wFullRT0", "wFullRT1", "wHalfRT0", "wHalfRT1"];
      rtList.forEach((name) => {
        const w = name.includes("Half")
          ? renderSpec.halfWidth
          : renderSpec.width;
        const h = name.includes("Half")
          ? renderSpec.halfHeight
          : renderSpec.height;
        renderSpec[name] = createRenderTarget(w, h);
      });
    };

    const createEffectProgram = (
      vtx: string,
      frg: string,
      exunifs: string[] = [],
    ) => {
      const prog = createShader(
        vtx,
        frg,
        ["uResolution", "uSrc", "uDelta", ...exunifs],
        ["aPosition"],
      );
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      return { program: prog, buffer };
    };

    // --- Core Logic ---
    const initScene = () => {
      pointFlower.area.x = pointFlower.area.y * renderSpec.aspect;
      pointFlower.fader.x = 10.0;
      pointFlower.fader.y = pointFlower.area.z;
      pointFlower.fader.z = 0.1;
      const PI2 = Math.PI * 2;
      const cfg = SAKURA_CONFIG;
      const textureAssignments = getTextureAssignments(
        pointFlower.numFlowers,
        activeTexturesConfig,
      );

      for (let i = 0; i < pointFlower.numFlowers; i++) {
        const p = pointFlower.particles[i];

        const slotIdx = textureAssignments[i] ?? 0;
        const tCfg = activeTexturesConfig[slotIdx] || activeTexturesConfig[0];

        let tierName = tCfg.tier;
        if (!tierName || tierName === "autoLeaf") {
          const mod = i % 10;
          if (mod < 2) tierName = "leafMicro";
          else if (mod < 7) tierName = "leafMid";
          else tierName = "leafHero";
        }
        const tierKey =
          tierName && tierName in cfg.tiers
            ? (tierName as keyof typeof cfg.tiers)
            : "leafMid";
        const t = cfg.tiers[tierKey];
        let size = t.sizeMin + Math.random() * (t.sizeMax - t.sizeMin);
        if (tCfg.sizeScale) {
          size *= tCfg.sizeScale;
        }
        const fallSpeed =
          t.fallSpeedMin + Math.random() * (t.fallSpeedMax - t.fallSpeedMin);
        const swayAmp = t.swayAmp;
        const swaySpeed =
          t.swaySpeedMin + Math.random() * (t.swaySpeedMax - t.swaySpeedMin);
        const rollTiltAmp = t.rollTiltAmp + Math.random() * 0.25;
        const pitchWobbleAmp = t.pitchWobbleAmp + Math.random() * 0.15;

        p.particleType = slotIdx;
        p.mass = tCfg.mass ?? (tCfg.bendType === "flower" ? 2.2 : 1.0);
        p.setSize(size);
        p.colorTone = Math.random();
        p.alpha = 1.0;
        p.swaySpeed = swaySpeed;
        p.swayPhase = Math.random() * PI2;
        p.swayAmp = swayAmp;
        p.rollTiltAmp = rollTiltAmp;
        p.pitchWobbleAmp = pitchWobbleAmp;

        // Gentle persistent wind drift to the right (+X) and light depth drift
        const vx = cfg.wind.driftX + Math.random() * cfg.wind.driftXVariance;
        const vy = -fallSpeed;
        const vz = (Math.random() * 2 - 1) * cfg.wind.driftZVariance;
        p.setVelocity(vx, vy, vz);

        // Gentle initial tumble orientation
        p.setRotation(
          (Math.random() * 2 - 1) * PI2 * 0.18,
          (Math.random() * 2 - 1) * PI2 * 0.18,
          (Math.random() * 2 - 1) * PI2 * 0.18,
        );
        p.setPosition(
          (Math.random() * 2 - 1) * pointFlower.area.x,
          (Math.random() * 2 - 1) * pointFlower.area.y,
          (Math.random() * 2 - 1) * pointFlower.area.z,
        );
        p.setEulerAngles(
          Math.random() * PI2,
          Math.random() * PI2,
          Math.random() * PI2,
        );
      }
      // Camera sits comfortably 2× the depth area away from origin,
      // so even the closest particle (z = +area.z) is still area.z units from the lens.
      camera.position.z = pointFlower.area.z * 2.0 + projection.nearfar[0];
      projection.angle =
        ((Math.atan2(pointFlower.area.y, camera.position.z) * 180) / Math.PI) *
        2;
      Matrix44.loadProjection(
        projection.matrix,
        renderSpec.aspect,
        projection.angle,
        projection.nearfar[0],
        projection.nearfar[1],
      );
      Matrix44.loadLookAt(
        camera.matrix,
        camera.position,
        camera.lookat,
        camera.up,
      );
    };

    const renderAnim = () => {
      const now = Date.now();
      timeInfo.delta = (now - timeInfo.prev) / 1000;
      timeInfo.elapsed = (now - timeInfo.start) / 1000;
      timeInfo.prev = now;

      Matrix44.loadLookAt(
        camera.matrix,
        camera.position,
        camera.lookat,
        camera.up,
      );

      // 3D Planar Leaf-to-Leaf Interaction & Aerodynamic Deflection
      const colCfg = SAKURA_CONFIG.planarCollision;
      const groupCfg = SAKURA_CONFIG.grouping;
      const cursorCfg = SAKURA_CONFIG.cursor;

      for (let i = 0; i < pointFlower.numFlowers; i++) {
        const pA = pointFlower.particles[i];
        const rA = pA.size * colCfg.radiusFactor;
        const sinYA = Math.sin(pA.euler[1]);
        const cosYA = Math.cos(pA.euler[1]);
        const sinXA = Math.sin(pA.euler[0]);
        const cosXA = Math.cos(pA.euler[0]);
        const nAx = sinYA;
        const nAy = -sinXA * cosYA;
        const nAz = cosXA * cosYA;

        for (let j = i + 1; j < pointFlower.numFlowers; j++) {
          const pB = pointFlower.particles[j];
          const rB = pB.size * colCfg.radiusFactor;
          const minDist = rA + rB;

          const dx = pA.position[0] - pB.position[0];
          const dy = pA.position[1] - pB.position[1];
          const dz = pA.position[2] - pB.position[2];
          const distSq = dx * dx + dy * dy + dz * dz;

          const minDistSq = minDist * minDist;
          const attractDist = Math.max(minDist * 3.2, groupCfg.attractDistance);
          const attractDistSq = attractDist * attractDist;

          if (distSq < minDistSq && distSq > 0.00001) {
            // --- CLOSE RANGE: Planar Collision, Air Cushion & Rotational Torque ---
            const dist = Math.sqrt(distSq);
            const overlap = (minDist - dist) / minDist; // 0 to 1

            // Normalized collision direction
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;

            // Planar orientation of particle B
            const sinYB = Math.sin(pB.euler[1]);
            const cosYB = Math.cos(pB.euler[1]);
            const sinXB = Math.sin(pB.euler[0]);
            const cosXB = Math.cos(pB.euler[0]);
            const nBx = sinYB;
            const nBy = -sinXB * cosYB;
            const nBz = cosXB * cosYB;

            // Face-to-face alignment factor
            const planarity = Math.abs(nAx * nBx + nAy * nBy + nAz * nBz);

            // Glancing deflection force (stronger face-on cushion, gentler edge-on slice)
            const forceMag =
              overlap *
              (colCfg.repulsionForce + planarity * colCfg.faceOnCushion);

            const fx = nx * forceMag;
            const fy = ny * forceMag;
            const fz = nz * forceMag;

            // Linear deflection: push apart along collision axis without injecting upward lift
            pA.mouseVelocity[0] += fx;
            pA.mouseVelocity[1] += fy * 0.3 - overlap * 0.2;
            pA.mouseVelocity[2] += fz;

            pB.mouseVelocity[0] -= fx;
            pB.mouseVelocity[1] -= fy * 0.3 - overlap * 0.2;
            pB.mouseVelocity[2] -= fz;

            // Rotational torque: grazing contact imparts a realistic spin/tumble around the contact normal
            const torqueX =
              (ny * nAz - nz * nAy) * overlap * colCfg.contactTorque;
            const torqueY =
              (nz * nAx - nx * nAz) * overlap * colCfg.contactTorque;
            const torqueZ =
              (nx * nAy - ny * nAx) * overlap * colCfg.contactTorque;

            pA.rotationalImpulse[0] += torqueX;
            pA.rotationalImpulse[1] += torqueY;
            pA.rotationalImpulse[2] += torqueZ;

            pB.rotationalImpulse[0] -= torqueX;
            pB.rotationalImpulse[1] -= torqueY;
            pB.rotationalImpulse[2] -= torqueZ;
          } else if (groupCfg.enabled && distSq < attractDistSq) {
            // --- MID RANGE: Mutual Gravitational Attraction & Slipstream Flocking ---
            // Gently gathers nearby leaves into drifting clusters and flurries
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const nz = dz / dist;

            // Parabolic pull curve that peaks smoothly in the mid-range and tapers off at outer boundary
            const normD = (dist - minDist) / (attractDist - minDist); // 0 to 1
            const pullCurve = 4.0 * normD * (1.0 - normD);

            // Mass-weighted attraction (larger particles and heavier textures exert higher pull)
            const massA = pA.mass * pA.size;
            const massB = pB.mass * pB.size;
            const gravForce =
              pullCurve * groupCfg.pullStrength * Math.sqrt(massA * massB);

            // Inward horizontal pull towards each other brings petals into tight clusters
            pA.mouseVelocity[0] -= nx * gravForce;
            pA.mouseVelocity[2] -= nz * gravForce;

            pB.mouseVelocity[0] += nx * gravForce;
            pB.mouseVelocity[2] += nz * gravForce;

            // Slipstream downward draft: grouped leaves create a wake and fall FASTER together
            // Never pulls them upward against gravity!
            const downwash = gravForce * groupCfg.downwardDraft;
            pA.mouseVelocity[1] -= downwash;
            pB.mouseVelocity[1] -= downwash;

            // Slipstream drafting: cluster members gently harmonize their pendular sway
            const syncRate = (1.0 - normD) * groupCfg.swaySyncRate;
            pA.swayPhase += (pB.swayPhase - pA.swayPhase) * syncRate;
          }
        }
      }

      // Update Particles
      const PI2 = Math.PI * 2;
      for (let i = 0; i < pointFlower.numFlowers; i++) {
        const p = pointFlower.particles[i];

        // Apply mouse repulsion using screen-space distance (Cylindrical Ray Force)
        // Deflects leaves regardless of their depth in Z!
        if (mousePos.current.active) {
          // Project particle to screen space
          const v_cam = Matrix44.multiplyVector(camera.matrix, [
            p.position[0],
            p.position[1],
            p.position[2],
            1.0,
          ]);
          const v_clip = Matrix44.multiplyVector(projection.matrix, v_cam);
          const w = Math.abs(v_clip[3]) > 0.0001 ? v_clip[3] : 1.0;
          const ndcX = v_clip[0] / w;
          const ndcY = v_clip[1] / w;

          // Aspect-adjusted screen distance from cursor
          const dx = (ndcX - mousePos.current.x) * (renderSpec.aspect || 1.0);
          const dy = ndcY - -mousePos.current.y;
          const screenDist = Math.hypot(dx, dy);
          const repelRadius = cursorCfg.repelRadius;

          if (screenDist < repelRadius) {
            // Smooth quadratic falloff for soft, gentle interaction
            const forceNorm = Math.pow(1.0 - screenDist / repelRadius, 2.0);
            const repelStrength = cursorCfg.repelStrength;
            const dirX =
              screenDist > 0.0001 ? dx / screenDist : (Math.random() - 0.5) * 2;
            const dirY =
              screenDist > 0.0001 ? dy / screenDist : (Math.random() - 0.5) * 2;

            // Gentle outward air deflection and soft updraft
            p.mouseVelocity[0] += dirX * forceNorm * repelStrength;
            p.mouseVelocity[1] +=
              (dirY * 0.5 + cursorCfg.updraftLift) * forceNorm * repelStrength;
            p.mouseVelocity[2] +=
              Math.sin(p.swayPhase) * 0.4 * forceNorm * repelStrength * 0.5;

            // Subtle, delicate rotational nudge
            p.rotationalImpulse[0] +=
              (dirY * 0.8 + 0.3) * forceNorm * cursorCfg.rotationalTorque;
            p.rotationalImpulse[1] +=
              -dirX * forceNorm * cursorCfg.rotationalTorque;
            p.rotationalImpulse[2] +=
              (dirX + dirY) * forceNorm * (cursorCfg.rotationalTorque * 0.7);
          }
        }

        p.update(timeInfo.delta);

        const areaX = pointFlower.area.x;
        const areaY = pointFlower.area.y;
        const areaZ = pointFlower.area.z;
        const pad = p.size * 0.6;

        // Check if particle is off-screen (fallen below, blown far left/right, flung above ceiling, or out of depth)
        const isOffScreen =
          p.position[1] < -areaY - pad ||
          p.position[1] > areaY + 4.0 ||
          p.position[0] > areaX + pad * 1.5 ||
          p.position[0] < -areaX - pad * 2.0 ||
          Math.abs(p.position[2]) > areaZ + pad;

        if (isOffScreen) {
          // Kill particle and respawn afresh from top (no toroidal loop-back)
          p.position[1] = areaY + pad + Math.random() * 2.5;
          // Spawn across the top upwind region so they traverse gracefully across the viewport
          p.position[0] = (Math.random() * 2 - 1.25) * areaX;
          p.position[2] = (Math.random() * 2 - 1) * areaZ;

          // Zero out any leftover impulse velocity or spin shocks
          p.mouseVelocity[0] = 0;
          p.mouseVelocity[1] = 0;
          p.mouseVelocity[2] = 0;
          p.rotationalImpulse[0] = 0;
          p.rotationalImpulse[1] = 0;
          p.rotationalImpulse[2] = 0;

          // Fresh random orientation and sway phase
          p.euler[0] = Math.random() * PI2;
          p.euler[1] = Math.random() * PI2;
          p.euler[2] = Math.random() * PI2;
          p.swayPhase = Math.random() * PI2;
        } else {
          p.euler[0] = ((p.euler[0] % PI2) + PI2) % PI2;
          p.euler[1] = ((p.euler[1] % PI2) + PI2) % PI2;
          p.euler[2] = ((p.euler[2] % PI2) + PI2) % PI2;
        }

        // Always solid opacity: no distance blur, no fade out
        p.alpha = 1.0;

        p.zkey =
          camera.matrix[2] * p.position[0] +
          camera.matrix[6] * p.position[1] +
          camera.matrix[10] * p.position[2] +
          camera.matrix[14];
      }
      pointFlower.particles.sort((a: any, b: any) => a.zkey - b.zkey);

      // Render Passes
      if (
        !isVisibleRef.current ||
        gl.isContextLost() ||
        !renderSpec.mainRT?.frameBuffer ||
        !renderSpec.wHalfRT0?.frameBuffer ||
        !renderSpec.wHalfRT1?.frameBuffer ||
        !pointFlower.program ||
        !effectLib.mkBrightBuf?.program ||
        !effectLib.dirBlur?.program ||
        !effectLib.finalComp?.program
      ) {
        if (isVisibleRef.current && !gl.isContextLost()) {
          rafRef.current = requestAnimationFrame(renderAnim);
        }
        return;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, renderSpec.mainRT.frameBuffer);
      gl.viewport(0, 0, renderSpec.mainRT.width, renderSpec.mainRT.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // Particles
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      const flower = pointFlower.program;
      gl.useProgram(flower);
      gl.uniformMatrix4fv(
        flower.uniforms.uProjection,
        false,
        projection.matrix,
      );
      gl.uniformMatrix4fv(flower.uniforms.uModelview, false, camera.matrix);
      gl.uniform3fv(flower.uniforms.uResolution, renderSpec.array);
      gl.uniform3fv(flower.uniforms.uDOF, Vector3.arrayForm(camera.dof));
      gl.uniform3fv(
        flower.uniforms.uFade,
        Vector3.arrayForm(pointFlower.fader),
      );

      // 10 floats per particle: pos(3) + euler(3) + misc(4: size, alpha, colorTone, particleType)
      const data = new Float32Array(pointFlower.numFlowers * 10);
      for (let i = 0; i < pointFlower.numFlowers; i++) {
        const p = pointFlower.particles[i];
        const off = i * 10;
        data[off + 0] = p.position[0];
        data[off + 1] = p.position[1];
        data[off + 2] = p.position[2];
        data[off + 3] = p.euler[0];
        data[off + 4] = p.euler[1];
        data[off + 5] = p.euler[2];
        data[off + 6] = p.size;
        data[off + 7] = p.alpha;
        data[off + 8] = p.colorTone;
        data[off + 9] = p.particleType;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, pointFlower.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.vertexAttribPointer(
        flower.attributes.aPosition,
        3,
        gl.FLOAT,
        false,
        40,
        0,
      );
      gl.enableVertexAttribArray(flower.attributes.aPosition);
      gl.vertexAttribPointer(
        flower.attributes.aEuler,
        3,
        gl.FLOAT,
        false,
        40,
        12,
      );
      gl.enableVertexAttribArray(flower.attributes.aEuler);
      gl.vertexAttribPointer(
        flower.attributes.aMisc,
        4,
        gl.FLOAT,
        false,
        40,
        24,
      );
      gl.enableVertexAttribArray(flower.attributes.aMisc);

      // Bind texture units 2 through 7 (supporting up to 6 concurrent custom textures)
      for (let s = 0; s < 6; s++) {
        gl.activeTexture(gl.TEXTURE0 + 2 + s);
        const tex = pointFlower.textures[s] || pointFlower.textures[0];
        if (tex && gl.isTexture(tex)) {
          gl.bindTexture(gl.TEXTURE_2D, tex);
        }
        if (flower.uniforms[`uTex${s}`]) {
          gl.uniform1i(flower.uniforms[`uTex${s}`], 2 + s);
        }
        if (flower.uniforms[`uBendMode${s}`]) {
          gl.uniform1f(
            flower.uniforms[`uBendMode${s}`],
            pointFlower.bendModes[s] ?? 0.0,
          );
        }
      }

      // Draw each unique particle EXACTLY ONCE (no offset duplication loop!)
      pointFlower.offset.fill(0);
      gl.uniform3fv(flower.uniforms.uOffset, pointFlower.offset);
      gl.drawArrays(gl.POINTS, 0, pointFlower.numFlowers);

      // Post Process
      gl.disable(gl.DEPTH_TEST);
      if (
        !gl.isTexture(renderSpec.mainRT?.texture) ||
        !gl.isTexture(renderSpec.wHalfRT0?.texture) ||
        !gl.isTexture(renderSpec.wHalfRT1?.texture)
      ) {
        return;
      }
      const bindRT = (rt: any) => {
        if (!rt?.frameBuffer) return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, rt.frameBuffer);
        gl.viewport(0, 0, rt.width, rt.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      };

      bindRT(renderSpec.wHalfRT0);
      const mkB = effectLib.mkBrightBuf;
      gl.useProgram(mkB.program);
      gl.uniform3fv(mkB.program.uniforms.uResolution, renderSpec.array);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, renderSpec.mainRT.texture);
      gl.uniform1i(mkB.program.uniforms.uSrc, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, mkB.buffer);
      gl.vertexAttribPointer(
        mkB.program.attributes.aPosition,
        2,
        gl.FLOAT,
        false,
        0,
        0,
      );
      gl.enableVertexAttribArray(mkB.program.attributes.aPosition);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      for (let i = 0; i < 2; i++) {
        const p = 1.5 + i,
          s = 2.0 + i;
        bindRT(renderSpec.wHalfRT1);
        const blur = effectLib.dirBlur;
        gl.useProgram(blur.program);
        gl.uniform3fv(blur.program.uniforms.uResolution, renderSpec.array);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, renderSpec.wHalfRT0.texture);
        gl.uniform1i(blur.program.uniforms.uSrc, 0);
        gl.uniform2fv(
          blur.program.uniforms.uDelta,
          renderSpec.wHalfRT0.dtxArray,
        );
        gl.uniform4f(blur.program.uniforms.uBlurDir, p, 0, s, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, blur.buffer);
        gl.vertexAttribPointer(
          blur.program.attributes.aPosition,
          2,
          gl.FLOAT,
          false,
          0,
          0,
        );
        gl.enableVertexAttribArray(blur.program.attributes.aPosition);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        bindRT(renderSpec.wHalfRT0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, renderSpec.wHalfRT1.texture);
        gl.uniform1i(blur.program.uniforms.uSrc, 0);
        gl.uniform2fv(
          blur.program.uniforms.uDelta,
          renderSpec.wHalfRT1.dtxArray,
        );
        gl.uniform4f(blur.program.uniforms.uBlurDir, 0, p, 0, s);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, renderSpec.width, renderSpec.height);
      const final = effectLib.finalComp;
      gl.useProgram(final.program);
      gl.uniform3fv(final.program.uniforms.uResolution, renderSpec.array);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, renderSpec.mainRT.texture);
      gl.uniform1i(final.program.uniforms.uSrc, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, renderSpec.wHalfRT0.texture);
      gl.uniform1i(final.program.uniforms.uBloom, 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, final.buffer);
      gl.vertexAttribPointer(
        final.program.attributes.aPosition,
        2,
        gl.FLOAT,
        false,
        0,
        0,
      );
      gl.enableVertexAttribArray(final.program.attributes.aPosition);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (isVisibleRef.current && !gl.isContextLost()) {
        rafRef.current = requestAnimationFrame(renderAnim);
      }
    };

    // --- Initialization ---
    const resize = () => {
      if (gl.isContextLost()) return;
      // Use the canvas's actual CSS-rendered size so the GL buffer exactly matches
      // what the browser displays — prevents stretching when the canvas isn't full-viewport.
      const w = Math.max(1, canvas.clientWidth || window.innerWidth || 300);
      const h = Math.max(1, canvas.clientHeight || window.innerHeight || 150);
      if (canvas.width === w && canvas.height === h && renderSpec.mainRT?.frameBuffer) {
        return;
      }
      canvas.width = w;
      canvas.height = h;
      setViewports();
      initScene();
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Use canvas bounds so mouse coords are relative to the actual canvas area
      const rect = canvas.getBoundingClientRect();
      mousePos.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mousePos.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      mousePos.current.active = true;
    };

    const handleMouseLeave = () => {
      mousePos.current.active = false;
    };

    let isDisposed = false;
    const pendingImages: HTMLImageElement[] = [];

    const loadTexture = (url: string) => {
      if (gl.isContextLost()) return null;
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([255, 255, 255, 0]),
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const img = new Image();
      pendingImages.push(img);
      // Only set crossOrigin for external cross-origin URLs to prevent CORS/cache issues on local assets
      const isCrossOrigin =
        (url.startsWith("http://") || url.startsWith("https://")) &&
        typeof window !== "undefined" &&
        !url.startsWith(window.location.origin);
      if (isCrossOrigin) {
        img.crossOrigin = "anonymous";
      }

      let uploaded = false;
      const upload = () => {
        if (
          isDisposed ||
          uploaded ||
          !img.naturalWidth ||
          !img.naturalHeight ||
          gl.isContextLost() ||
          !gl.isTexture(tex)
        ) {
          return;
        }
        uploaded = true;
        try {
          const prevActive = gl.getParameter(gl.ACTIVE_TEXTURE);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            img,
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.activeTexture(prevActive);
        } catch {
          // Context or texture was deleted during load
        }
      };

      img.onload = upload;
      img.onerror = (e) => {
        console.error("[SakuraRain2] Failed loading texture:", url, e);
      };
      img.src = url;

      // If image is already in memory cache, upload texture immediately without waiting
      if (img.complete && img.naturalWidth > 0) {
        upload();
      }

      return tex;
    };

    pointFlower.program = createShader(
      SAKURA_POINT_VSH,
      SAKURA_POINT_FSH,
      [
        "uProjection",
        "uModelview",
        "uResolution",
        "uOffset",
        "uDOF",
        "uFade",
        "uTex0",
        "uTex1",
        "uTex2",
        "uTex3",
        "uTex4",
        "uTex5",
        "uBendMode0",
        "uBendMode1",
        "uBendMode2",
        "uBendMode3",
        "uBendMode4",
        "uBendMode5",
      ],
      ["aPosition", "aEuler", "aMisc"],
    );
    const baseUrl = import.meta.env.BASE_URL || "/";
    const cleanBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;

    const loadedTextures: WebGLTexture[] = [];
    const bendModesList: number[] = [];

    activeTexturesConfig.slice(0, 6).forEach((tCfg) => {
      let fullUrl = tCfg.src;
      if (
        !fullUrl.startsWith("http://") &&
        !fullUrl.startsWith("https://") &&
        !fullUrl.startsWith("data:")
      ) {
        const cleanSrc = fullUrl.startsWith("/") ? fullUrl.slice(1) : fullUrl;
        fullUrl = `${cleanBase}${cleanSrc}`;
      }
      const tex = loadTexture(fullUrl);
      if (tex) {
        loadedTextures.push(tex);
        bendModesList.push(
          tCfg.bendType === "flower" ? 1.0 : tCfg.bendType === "flat" ? 2.0 : 0.0,
        );
      }
    });

    pointFlower.textures = loadedTextures;
    pointFlower.bendModes = bendModesList;
    pointFlower.buffer = gl.createBuffer();
    pointFlower.particles = Array.from(
      { length: pointFlower.numFlowers },
      () => new BlossomParticle(),
    );

    effectLib.mkBrightBuf = createEffectProgram(
      FX_COMMON_VSH,
      FX_BRIGHTBUF_FSH,
    );
    effectLib.dirBlur = createEffectProgram(FX_COMMON_VSH, FX_DIRBLUR_R4_FSH, [
      "uBlurDir",
    ]);
    effectLib.finalComp = createEffectProgram(PP_FINAL_VSH, PP_FINAL_FSH, [
      "uBloom",
    ]);

    const debouncedResize = debounce(resize, 200);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        resize();
      });
      ro.observe(canvas);
    }

    const startAnimation = () => {
      if (!rafRef.current && isVisibleRef.current && !gl.isContextLost()) {
        timeInfo.prev = Date.now();
        rafRef.current = requestAnimationFrame(renderAnim);
      }
    };

    const stopAnimation = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            startAnimation();
          } else {
            stopAnimation();
          }
        },
        { threshold: 0.02 },
      );
      io.observe(canvas);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else if (isVisibleRef.current) {
        startAnimation();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopAnimation();
    };

    const handleContextRestored = () => {
      resize();
      startAnimation();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    window.addEventListener("resize", debouncedResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    resize();
    startAnimation();

    return () => {
      isDisposed = true;
      pendingImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      pendingImages.length = 0;

      stopAnimation();
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      window.removeEventListener("resize", debouncedResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);

      cleanupRenderTargets();

      if (pointFlower.textures) {
        pointFlower.textures.forEach((tex: WebGLTexture) => {
          if (tex) {
            try {
              gl.deleteTexture(tex);
            } catch {
              // ignore
            }
          }
        });
      }
      try {
        if (pointFlower.buffer) gl.deleteBuffer(pointFlower.buffer);
        if (pointFlower.program) gl.deleteProgram(pointFlower.program);
        if (effectLib.mkBrightBuf?.buffer) gl.deleteBuffer(effectLib.mkBrightBuf.buffer);
        if (effectLib.mkBrightBuf?.program) gl.deleteProgram(effectLib.mkBrightBuf.program);
        if (effectLib.dirBlur?.buffer) gl.deleteBuffer(effectLib.dirBlur.buffer);
        if (effectLib.dirBlur?.program) gl.deleteProgram(effectLib.dirBlur.program);
        if (effectLib.finalComp?.buffer) gl.deleteBuffer(effectLib.finalComp.buffer);
        if (effectLib.finalComp?.program) gl.deleteProgram(effectLib.finalComp.program);
      } catch {
        // ignore
      }
    };
  }, [textures, totalParticles]);

  return (
    <div className="z-0 absolute inset-0 overflow-hidden pointer-events-none">
      <canvas ref={canvasRef} id="sakura" className="block w-full h-full" />
    </div>
  );
}
