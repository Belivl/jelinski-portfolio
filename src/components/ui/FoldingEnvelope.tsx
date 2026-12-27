import { useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { GoldWaxSeal } from "@/components/ui/GoldWaxSeal";
import { playMechanicalSound } from "@/lib/mechanicalAudio";

const ease = (x: number) => 1 - Math.pow(1 - x, 5);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/* Fake-3D fold helpers (SVG flattens real 3D, so we squash on hinge)  */
/* ------------------------------------------------------------------ */

/** Slight swell along the hinge at mid-fold → reads as the flap lifting toward the viewer */
const LIFT = 0.06;

/** Fold across the vertical line x = axisX. t: 0 = flat, 1 = folded over (180°) */
function foldX(axisX: number, midY: number, t: number) {
  const th = t * Math.PI;
  const sx = Math.cos(th).toFixed(4);
  const sy = (1 + LIFT * Math.sin(th)).toFixed(4);
  return `translate(${axisX} ${midY}) scale(${sx} ${sy}) translate(${-axisX} ${-midY})`;
}

/** Fold across the horizontal line y = axisY */
function foldY(axisY: number, midX: number, t: number) {
  const th = t * Math.PI;
  const sx = (1 + LIFT * Math.sin(th)).toFixed(4);
  const sy = Math.cos(th).toFixed(4);
  return `translate(${midX} ${axisY}) scale(${sx} ${sy}) translate(${-midX} ${-axisY})`;
}

/** Lift shadow peaks at 90°, plus a faint resting shadow once a flap lies folded */
function flapShadow(t: number) {
  if (t <= 0.001) return "none";
  const s = Math.sin(t * Math.PI);
  const rest = clamp01((t - 0.5) * 2);
  const y = (1.2 + 7 * s).toFixed(2);
  const blur = (2 + 10 * s).toFixed(2);
  const alpha = (0.22 * rest + 0.3 * s).toFixed(3);
  return `drop-shadow(0 0.7px 0.6px rgba(25, 28, 32, ${0.18 * t})) drop-shadow(0 ${y}px ${blur}px rgba(0, 0, 0, ${alpha}))`;
}

/** Swap child order when a group has flipped past 90° (we're now seeing its back) */
function ordered(flipped: boolean, front: ReactNode, back: ReactNode) {
  return flipped ? (
    <>
      {back}
      {front}
    </>
  ) : (
    <>
      {front}
      {back}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Envelope                                                            */
/* ------------------------------------------------------------------ */

// Canvas: envelope geometry lives in 0..340 × 0..361, extra room above for the floating card
const VB_X = 0;
const VB_Y = -190;
const VB_W = 340;
const VB_H = 551;

const PAPER_STROKE = "#E4E4E7";
const creaseOpacity = (progress: number) => progress > 0 && progress < 1 ? Math.sin(progress * Math.PI) : 0;
const CREASE = "#9B9DA2";

// Seal sits on the tip of the closed top flap (tip reflects from y≈10 to y≈214)
const SEAL_X = 170;
const SEAL_Y = 203;
const SEAL_SIZE = 44;
/** Stamp tool art (public/gfx/wax_stamp.png, 268 × 738), scaled so the brass die is about seal-sized. */
const STAMP_W = 70;
const STAMP_H = Math.round((STAMP_W * 738) / 268);
/** Distance from the image top to the die face: the pivot that lands on the seal. */
const STAMP_FACE_Y = Math.round((STAMP_W * 712) / 268);
const STAMP_IMPACT = 0.42;

/*
 * Paper texture is laid out for the closed envelope, not the flat sheet: one image covers its face
 * (the 180 × 136 pocket, x 80–260, y 112–248). Each flap's pattern is mirrored by that flap's
 * final fold, so once it has folded over (folds are mirrors, and a mirror undoes itself) it shows
 * exactly its part of that image. Nested pieces mirror by both of their folds, inner fold first.
 */
const FACE = { x: 80, y: 112, w: 180, h: 136 };
const LEFT_FOLD = foldX(80, 180, 1);
const RIGHT_FOLD = foldX(260, 180, 1);
const TOP_FOLD = foldY(112, 170, 1);
const BOTTOM_FOLD = foldY(248, 170, 1);
const TONGUE_FOLD = foldY(338.023, 170, 1);
const PAPER_PATTERNS = {
  face: "",
  left: LEFT_FOLD,
  right: RIGHT_FOLD,
  top: TOP_FOLD,
  bottom: BOTTOM_FOLD,
  tongue: `${TONGUE_FOLD} ${BOTTOM_FOLD}`,
  topLeft: `${LEFT_FOLD} ${TOP_FOLD}`,
  topRight: `${RIGHT_FOLD} ${TOP_FOLD}`,
  bottomLeft: `${LEFT_FOLD} ${BOTTOM_FOLD}`,
  bottomRight: `${RIGHT_FOLD} ${BOTTOM_FOLD}`,
} as const;
type PaperPiece = keyof typeof PAPER_PATTERNS;

// Card: 164×120 base size (fits the 180×136 pocket with margins)
const CARD_W = 164;
const CARD_H = 120;

export function FoldingEnvelope({
  pos, showCard = true, cardLabel = "ORIGAMI LAB", cardCaption = "164×120",
  compact = false, layer = "all",
}: {
  pos: number; showCard?: boolean; cardLabel?: string; cardCaption?: string;
  compact?: boolean; layer?: "all" | "back" | "front";
}) {
  const viewY = compact ? 0 : VB_Y;
  const viewHeight = compact ? 361 : VB_H;

  const id = useId();
  const paperOf = (piece: PaperPiece) => `url(#${id}-paper-${piece})`;
  const seg = (k: number) => clamp01(pos - k);
  const sides = seg(0);
  const bottom = seg(1);
  const tongue = seg(2);
  const shrink = seg(3);
  const slide = seg(4);
  const top = seg(5);
  const seal = seg(6);

  const leftT = foldX(80, 180, sides);
  const rightT = foldX(260, 180, sides);
  const tongueT = foldY(338.023, 170, tongue);
  const bottomT = foldY(248, 170, bottom);
  const topT = foldY(112, 170, top);

  const topFlipped = top > 0.5;
  const bottomFlipped = bottom > 0.5;

  // Stamp sound on impact (forward only)
  const prevSealRef = useRef(seal);
  useEffect(() => {
    if (layer !== "back" && prevSealRef.current < STAMP_IMPACT && seal >= STAMP_IMPACT) {
      playMechanicalSound("press");
    }
    prevSealRef.current = seal;
  }, [seal, layer]);

  // Corner tabs stay above the card while the sides hold it, then follow the lid.
  const topCorners = (
    <g id="top-corners" transform={topT} visibility={top > 0 ? "visible" : "hidden"}>
      <g transform={leftT} style={{ filter: flapShadow(top) }}>
        <path id="top-left-corner" d="M58 112L80 90V112H58Z" fill={paperOf("topLeft")} />
        <path d="M58 112L80 90V112" fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" />
        <line x1="58" y1="112" x2="80" y2="112" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(top)} />
      </g>
      <g transform={rightT} style={{ filter: flapShadow(top) }}>
        <path id="top-right-corner" d="M282 112L260 90V112H282Z" fill={paperOf("topRight")} />
        <path d="M282 112L260 90V112" fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" />
        <line x1="260" y1="112" x2="282" y2="112" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(top)} />
      </g>
    </g>
  );
  const topGroup = (
    <g id="top-group" transform={topT} style={{ filter: flapShadow(top) }}>
      <path id="top-flap"
        d="M260 90.0001L187.678 17.6778C177.915 7.91468 162.085 7.91469 152.322 17.6778L80 90.0001V112.023H260V90.0001Z"
        fill={paperOf("top")} stroke={PAPER_STROKE} strokeOpacity={creaseOpacity(top)} strokeWidth="0.6" strokeLinejoin="round" />
      <line x1="80" y1="112" x2="260" y2="112" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(top)} />
    </g>
  );

  /* ---------- Card ---------- */
  // A reversible compression → bow → release, derived from the same timeline.
  const curl = Math.sin(Math.PI * shrink);
  const cardScale = lerp(1.5, 1, shrink);
  const cardScaleX = cardScale * (1 - 0.13 * curl);
  const cardScaleY = cardScale * (1 + 0.055 * curl);
  const bow = 20 * curl;
  const cardOutline = `M2 0 Q82 ${bow} 162 0 Q164 0 164 2 L164 118 Q82 ${120 - bow} 0 118 L0 2 Q0 0 2 0Z`;
  const cardCy = slide > 0 ? lerp(58, 180, slide) : lerp(-95, 58, shrink);
  const cardShadow = `drop-shadow(0 ${lerp(10, 1, slide).toFixed(2)}px ${lerp(18, 2, slide).toFixed(2)}px rgba(0, 0, 0, ${lerp(0.32, 0.16, slide).toFixed(3)}))`;

  const card = (
    <g
      id="letter-card"
      transform={`translate(170 ${cardCy.toFixed(2)}) scale(${cardScaleX.toFixed(4)} ${cardScaleY.toFixed(4)}) translate(${-CARD_W / 2} ${-CARD_H / 2})`}
      style={{ filter: cardShadow }}
    >
      <path d={cardOutline} fill={`url(#${id}-paper-card)`} stroke={PAPER_STROKE} strokeWidth="0.6" />
      <path d={cardOutline} fill={`url(#${id}-curl-shade)`} opacity={curl * 0.65} />
      <path d={`M0 118 Q82 ${120 - bow} 164 118 Q82 ${120 - bow * 2.2} 0 118Z`}
        fill={`url(#${id}-curl-edge)`} opacity={curl} />
      <g transform={`translate(${6 * curl} ${bow * 0.35}) scale(${1 - 0.07 * curl} ${1 - 0.13 * curl})`}>
      <rect x="14" y="16" width="58" height="5" rx="2.5" fill="#E4E4E7" />
      <rect x="14" y="30" width="118" height="3" rx="1.5" fill="#F0F0F2" />
      <rect x="14" y="39" width="104" height="3" rx="1.5" fill="#F0F0F2" />
      <rect x="14" y="48" width="126" height="3" rx="1.5" fill="#F0F0F2" />
      <rect x="14" y="57" width="88" height="3" rx="1.5" fill="#F0F0F2" />
      <text x="14" y="106" fontSize="6" fontFamily="ui-monospace, monospace" fill="#A1A1AA" letterSpacing="0.6">
        {cardLabel.slice(0, 28)}
      </text>
      <text x={CARD_W - 14} y="106" fontSize="6" fontFamily="ui-monospace, monospace" fill="#A1A1AA" textAnchor="end">
        {cardCaption}
      </text>
      </g>
    </g>
  );

  /* ---------- Side flaps ---------- */
  const leftGroup = (
    <g id="left-flap-group" transform={leftT} style={{ filter: flapShadow(sides) }}>
      <path
        id="left-flap"
        d={`M80 ${bottom > 0 ? 248 : 270} L58 248 L7.68165 197.678 C-2.08138 187.915 -2.08138 172.085 7.68165 162.322 L58 112 L80 ${top > 0 ? 112 : 90} Z`}
        fill={paperOf("left")}
      />
      <path d={`${bottom > 0 ? "M58 248" : "M80 270 L58 248"} L7.68165 197.678 C-2.08138 187.915 -2.08138 172.085 7.68165 162.322 L58 112 ${top > 0 ? "" : "L80 90"}`} fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" strokeLinejoin="round" />
      <line x1="80" y1="112" x2="80" y2="248" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(sides)} />
    </g>
  );

  const rightGroup = (
    <g id="right-flap-group" transform={rightT} style={{ filter: flapShadow(sides) }}>
      <path
        id="right-flap"
        d={`M260 ${bottom > 0 ? 248 : 270} L282 248 L332.322 197.678 C342.085 187.915 342.085 172.085 332.322 162.322 L282 112 L260 ${top > 0 ? 112 : 90} Z`}
        fill={paperOf("right")}
      />
      <path d={`${bottom > 0 ? "M282 248" : "M260 270 L282 248"} L332.322 197.678 C342.085 187.915 342.085 172.085 332.322 162.322 L282 112 ${top > 0 ? "" : "L260 90"}`} fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" strokeLinejoin="round" />
      <line x1="260" y1="112" x2="260" y2="248" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(sides)} />
    </g>
  );

  // Keep the tabs above the open bottom flap, including before its fold starts.
  // They follow the side hinges first, then ride the bottom hinge as it flips.
  const bottomCorners = (
    <g id="bottom-corners" transform={bottomT}>
      <g transform={leftT} style={{ filter: flapShadow(bottom) }}>
        <path id="bottom-left-corner" d="M58 248L80 270V248H58Z" fill={paperOf("bottomLeft")} />
        <path d="M58 248L80 270V248" fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" />
        <line x1="58" y1="248" x2="80" y2="248" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(bottom)} />
      </g>
      <g transform={rightT} style={{ filter: flapShadow(bottom) }}>
        <path id="bottom-right-corner" d="M282 248L260 270V248H282Z" fill={paperOf("bottomRight")} />
        <path d="M282 248L260 270V248" fill="none" stroke={PAPER_STROKE} strokeWidth="0.6" />
        <line x1="260" y1="248" x2="282" y2="248" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(bottom)} />
      </g>
    </g>
  );

  /* ---------- Bottom flap group (tongue + bottom corners ride inside it) ---------- */
  const bottomGroup = (
    <g id="bottom-group" transform={bottomT} style={{ filter: flapShadow(bottom) }}>
      {ordered(
        bottomFlipped,
        <path
          id="bottom-flap"
          d="M260 270.023L192 338.023H148L80 270.023V248H260V270.023Z"
          fill={paperOf("bottom")}
          stroke={PAPER_STROKE}
          strokeWidth="0.6"
          strokeOpacity={creaseOpacity(bottom)}
          strokeLinejoin="round"
        />,
        <>
          {/* Tongue tucks onto the flap's inner face, so it ends up under the flap once folded */}
          <g id="bottom-small-flap-group" transform={tongueT} style={{ filter: flapShadow(tongue) }}>
            <path
              id="bottom-small-flap"
              d="M148 338.023H192L187.678 342.346C177.915 352.109 162.085 352.109 152.322 342.346L148 338.023Z"
              fill={paperOf("tongue")}
            />
            <line x1="148" y1="338.023" x2="192" y2="338.023" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(tongue)} />
          </g>
        </>,
      )}
      <line x1="80" y1="248" x2="260" y2="248" stroke={CREASE} strokeWidth="0.75" opacity={creaseOpacity(bottom)} />
    </g>
  );

  // Separate approach, sharp contact, compression, dwell, and release phases.
  // The final segment runs linearly; each physical phase owns its own easing.
  const approach = clamp01(seal / STAMP_IMPACT);
  const release = clamp01((seal - 0.64) / 0.3);
  const impactProgress = clamp01((seal - STAMP_IMPACT) / 0.2);
  const compression = Math.sin(impactProgress * Math.PI) * (1 - impactProgress);
  const sealScale = seal < STAMP_IMPACT ? 0.86 : 1 + compression * 0.16;
  const sealY = compression * 2;
  const sealOpacity = clamp01((seal - STAMP_IMPACT) / 0.035);
  const ringScale = 1 + compression * 0.3;
  const envelopePress = `translateY(${compression * 3}px) scaleY(${1 - compression * 0.018})`;
  const stampLift = 100 * (1 - approach ** 3) + 115 * ease(release);
  const stampOpacity = clamp01(seal / 0.08) * (1 - clamp01((release - 0.5) / 0.5));

  return (
    <div className="relative" style={{ width: VB_W, height: viewHeight }}>
      <svg
        width={VB_W}
        height={viewHeight}
        viewBox={`${VB_X} ${viewY} ${VB_W} ${viewHeight}`}
        fill="none"
        overflow="visible"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0"
        style={{
          filter: "drop-shadow(0 18px 28px rgba(0, 0, 0, 0.35))",
          transform: envelopePress,
          transformOrigin: `${SEAL_X}px ${SEAL_Y - viewY}px`,
        }}
      >
        <title>Folding envelope</title>
        <defs>
          {/* High-contrast filter to bring out paper fibers, laid tooth, and creases */}
          <filter id={`${id}-paper-contrast`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.75" intercept="-0.68" />
              <feFuncG type="linear" slope="1.75" intercept="-0.68" />
              <feFuncB type="linear" slope="1.75" intercept="-0.68" />
            </feComponentTransfer>
          </filter>
          {/* One baked shader image (no live WebGL) covering the closed envelope's face. The image is
              portrait, so it is turned on its side to crop less of it; "slice" fills the face edge to edge. */}
          <pattern id={`${id}-paper-face`} x={FACE.x} y={FACE.y} width={FACE.w} height={FACE.h} patternUnits="userSpaceOnUse">
            <rect width={FACE.w} height={FACE.h} fill="#faf8f2" />
            <image
              href="/textures/paper/postcard.webp"
              width={FACE.h}
              height={FACE.w}
              preserveAspectRatio="xMidYMid slice"
              transform={`translate(${FACE.w} 0) rotate(90)`}
              opacity={0.78}
              filter={`url(#${id}-paper-contrast)`}
            />
          </pattern>
          {/* Every flap reuses the face pattern (href), mirrored by its own final fold */}
          {(Object.keys(PAPER_PATTERNS) as PaperPiece[])
            .filter((piece) => piece !== "face")
            .map((piece) => (
              <pattern
                key={piece}
                id={`${id}-paper-${piece}`}
                href={`#${id}-paper-face`}
                patternTransform={PAPER_PATTERNS[piece]}
              />
            ))}
          {/* The letter card: the same image fitted to the card itself */}
          <pattern id={`${id}-paper-card`} width={CARD_W} height={CARD_H} patternUnits="userSpaceOnUse">
            <rect width={CARD_W} height={CARD_H} fill="#faf8f2" />
            <image
              href="/textures/paper/postcard.webp"
              width={CARD_H}
              height={CARD_W}
              preserveAspectRatio="xMidYMid slice"
              transform={`translate(${CARD_W} 0) rotate(90)`}
              opacity={0.78}
              filter={`url(#${id}-paper-contrast)`}
            />
          </pattern>
          <linearGradient id={`${id}-curl-shade`} x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#51555c" stopOpacity="0.35" />
            <stop offset="0.22" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#51555c" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`${id}-curl-edge`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#92969e" />
            <stop offset="0.45" stopColor="#e4e5e7" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
        </defs>

        {/* Stacking (bottom → top): panel, open top flap, card, side flaps, bottom flap, closed top flap */}
        {/* Flat sheet: a plain backing so no hairline shows between the pieces drawn over it. The
            pieces are drawn even when flat, so each keeps the same texture from the first frame of the fold. */}
        {pos === 0 && layer !== "front" && <path id="flat-envelope-paper"
          d="M152.322 17.678 C162.085 7.915 177.915 7.915 187.678 17.678 L332.322 162.322 C342.085 172.085 342.085 187.915 332.322 197.678 L187.678 342.346 C177.915 352.109 162.085 352.109 152.322 342.346 L7.682 197.678 C-2.081 187.915 -2.081 172.085 7.682 162.322 Z"
          fill="#faf8f2" />}
        {layer !== "front" && <>
        <path id="inside-panel" d="M260 112H80V248H260V112Z" fill={paperOf("face")} />
        {!topFlipped && topGroup}
        </>}
        {showCard && card}
        {/* While flat, the flaps belong to the back layer: the front layer sits above the letter */}
        {(pos > 0 ? layer !== "back" : layer !== "front") && <>
        {leftGroup}
        {rightGroup}
        {bottomFlipped && bottomCorners}
        {bottomGroup}
        {!bottomFlipped && bottomCorners}
        {topCorners}
        {topFlipped && topGroup}
        </>}
      </svg>

      {layer !== "back" && seal > 0 && (
        <div
          className="absolute pointer-events-none"
          style={{
            left: SEAL_X - VB_X,
            top: SEAL_Y - viewY,
            width: SEAL_SIZE,
            height: SEAL_SIZE,
            transform: `translate(-50%, -50%) translateY(${sealY.toFixed(2)}px) scale(${sealScale.toFixed(4)})`,
            opacity: sealOpacity,
          }}
        >
          {/* Faint pressed-wax shadow ring */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              transform: `scale(${ringScale.toFixed(4)})`,
              background:
                "radial-gradient(circle, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.08) 55%, transparent 72%)",
            }}
          />
          <GoldWaxSeal size={SEAL_SIZE} />
        </div>
      )}
      {layer !== "back" && seal > 0 && seal < 1 && (
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            left: SEAL_X - VB_X,
            top: SEAL_Y - viewY,
            width: STAMP_W,
            height: STAMP_H,
            opacity: stampOpacity,
            transformOrigin: `50% ${STAMP_FACE_Y}px`,
            transform: `translate(-50%, -${STAMP_FACE_Y}px) translate(${release * 22}px, ${-stampLift + compression * 3}px) rotate(${-9 * (1 - approach) + release * 14}deg) scale(${1 + stampLift * 0.0015})`,
            filter: `drop-shadow(${5 + stampLift * 0.15}px ${4 + stampLift * 0.12}px ${2 + stampLift * 0.09}px rgba(0,0,0,0.45))`,
          }}
        >
          <img
            src="/gfx/wax_stamp.png"
            alt=""
            draggable={false}
            width={STAMP_W}
            height={STAMP_H}
            className="w-full h-full object-contain select-none"
          />
        </div>
      )}
    </div>
  );
}

