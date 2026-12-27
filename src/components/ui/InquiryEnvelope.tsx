import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent, ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FoldingLetter } from "./FoldingLetter";
import { FoldingEnvelope } from "./FoldingEnvelope";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { useFoldTimeline } from "@/hooks/useFoldTimeline";
import { useLanguage } from "@/lib/LanguageContext";
import { playAirmailWhooshSound } from "@/lib/mechanicalAudio";
import { Button } from "@/components/ui/button";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { ArrowRight } from "lucide-react";

type Phase =
  | "flat"
  | "sliding"
  | "preparing"
  | "ready"
  | "inserting"
  | "sending"
  | "error"
  | "leaving"
  | "sent";

type Result = "idle" | "pending" | "success" | "error";

export interface InquiryEnvelopeProps {
  topSection: ReactNode;
  middleSection: ReactNode;
  bottomSection: ReactNode;
  onSend: () => Promise<boolean | void> | boolean | void;
  /** Called once the envelope has flown away after a successful send. */
  onSent: () => void;
  isSending?: boolean;
  timeScale?: number;
  onBusyChange?: (busy: boolean) => void;
}

const primaryButtonClass =
  "rounded-md bg-amber-400 text-neutral-950 font-sato font-semibold hover:bg-amber-300";

const clamp = (n: number) => Math.max(0, Math.min(1, n));

// Convert directly scrubbed visual position back to the timeline's clock
const linearPosition = (pos: number) => {
  const segment = Math.floor(pos);
  return segment + 1 - Math.pow(1 - (pos - segment), 1 / 5);
};

export function InquiryEnvelope({
  topSection,
  middleSection,
  bottomSection,
  onSend,
  onSent,
  isSending = false,
  timeScale = 1,
  onBusyChange,
}: InquiryEnvelopeProps) {
  const { t } = useLanguage();
  const envT = t.contact.postalInquiry.letter.envelope;
  const reduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<Phase>("flat");
  const [result, setResult] = useState<Result>("idle");
  const [target, setTarget] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const [scale, setScale] = useState(1);

  const stageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const autoFoldArmed = useRef(true);
  const [geometry, setGeometry] = useState({
    width: 340,
    height: 500,
    offsetX: 0,
    offsetY: 500,
  });

  const drag = useRef<{ id: number; start: number; pos: number } | null>(null);
  const committed = useRef(false);
  const mounted = useRef(true);
  const resultRef = useRef<Result>("idle");
  const autoSendStarted = useRef(false);

  const busy = phase === "inserting" || phase === "sending" || phase === "leaving";
  const editable = phase === "flat";

  const send = useCallback(async () => {
    if (resultRef.current === "pending" || resultRef.current === "success") return;
    resultRef.current = "pending";
    setResult("pending");
    try {
      const ok = await onSend();
      if (mounted.current) {
        const outcome = ok === true ? "success" : "error";
        resultRef.current = outcome;
        setResult(outcome);
        if (outcome === "success") {
          setPhase("leaving");
          if (!reduceMotion) playAirmailWhooshSound();
        } else {
          setPhase("error");
        }
      }
    } catch {
      if (mounted.current) {
        resultRef.current = "error";
        setResult("error");
        setPhase("error");
      }
    }
  }, [onSend, reduceMotion]);

  const settled = useCallback(
    (settledTarget?: number) => {
      const tVal = settledTarget ?? target;
      if (tVal === 3) {
        setPhase((current) => (current === "preparing" ? "ready" : current));
      } else if (tVal === 7) {
        if (!autoSendStarted.current) {
          autoSendStarted.current = true;
          setPhase("sending");
          void send();
        }
      }
    },
    [target, send],
  );

  const { pos, restartFrom } = useFoldTimeline(target, settled, timeScale);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    onBusyChange?.(busy);
    return () => onBusyChange?.(false);
  }, [busy, onBusyChange]);

  useEffect(() => {
    const stage = stageRef.current;
    const letter = letterRef.current;
    if (!stage || !letter) return;

    const measure = () => {
      const envelopeRect = stage.getBoundingClientRect();
      const letterRect = letter.getBoundingClientRect();
      const s = envelopeRect.width / 340;
      setScale(s);
      setGeometry({
        width: letterRect.width,
        height: letterRect.height,
        offsetX:
          envelopeRect.left + envelopeRect.width / 2 - (letterRect.left + letterRect.width / 2),
        offsetY: envelopeRect.top - (letterRect.top + letterRect.height / 2),
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(letter);
    measure();
    return () => observer.disconnect();
  }, []);

  const handleFold = useCallback(() => {
    if (phase !== "flat") return;
    autoFoldArmed.current = false;
    setPhase("sliding");
  }, [phase]);

  useEffect(() => {
    if (phase !== "flat") return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const bottom = bottomRef.current;
      if (!bottom) return;
      const rect = bottom.getBoundingClientRect();
      const midpoint = rect.top + rect.height / 2;
      if (midpoint > window.innerHeight) {
        autoFoldArmed.current = true;
      } else if (
        rect.bottom > 0 &&
        autoFoldArmed.current &&
        !letterRef.current?.contains(document.activeElement)
      ) {
        handleFold();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    const letter = letterRef.current;
    letter?.addEventListener("focusout", schedule);
    const observer = new ResizeObserver(schedule);
    if (bottomRef.current) observer.observe(bottomRef.current);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      letter?.removeEventListener("focusout", schedule);
      observer.disconnect();
    };
  }, [phase, handleFold]);

  const commit = (from = 3) => {
    if (committed.current || phase !== "ready" || isSending) return;
    committed.current = true;
    drag.current = null;
    setScrub(null);
    restartFrom(linearPosition(from));
    setTarget(7);
    setPhase("inserting");
  };

  const retry = async () => {
    if (phase !== "error" || isSending || result === "pending") return;
    setPhase("sending");
    await send();
  };

  const beginDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (phase !== "ready" || committed.current || event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, start: event.clientY, pos: 3 };
  };

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    const next = 3 + 2 * clamp((event.clientY - drag.current.start) / Math.min(320, 275 * scale));
    drag.current.pos = next;
    setScrub(next);
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>, cancel = false) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (!cancel && current.pos >= 4.65) {
      commit(current.pos);
    } else {
      restartFrom(linearPosition(current.pos));
      setScrub(null);
    }
  };

  const visualPos = scrub ?? pos;
  const squeeze = clamp(visualPos - 3);
  const slide = clamp(visualPos - 4);
  // Fit the width, then fold excess height instead of shrinking the whole letter.
  // The pocket is 180 × 136; leave 8 envelope units on every side.
  const fitWidth = (164 * scale) / Math.max(geometry.width, 1);
  const panels = Math.max(1, Math.ceil((geometry.height * fitWidth) / (120 * scale)));
  const panelHeight = geometry.height / panels;
  const fold = clamp(squeeze / 0.65);
  const compression = clamp((squeeze - 0.65) / 0.35);
  const curl = Math.sin(compression * Math.PI);
  const paperScale = 1 + (fitWidth - 1) * fold;

  const revealedOffset = 361 * scale - 64 + 16;
  const reveal = phase === "flat" ? 0 : revealedOffset;
  const destinationTop =
    geometry.height / 2 +
    geometry.offsetY +
    reveal +
    (58 + 122 * slide) * scale -
    (panelHeight * fitWidth) / 2;
  const paperTransform = `translate(${geometry.offsetX * fold}px, ${destinationTop * fold}px) scale(${paperScale * (1 - 0.13 * curl)}, ${paperScale * (1 + 0.055 * curl)})`;
  const showFoldingLetter = visualPos > 3 && visualPos < 6 && !reduceMotion;

  // The stage keeps the flat sheet's full height (its tongue reaches y≈352 of 361). As the bottom
  // flap folds up, the envelope ends at y=248, so the actions move up with it instead of
  // leaving an empty band between the envelope and the Send key.
  const toolbarLift = clamp(visualPos - 1) * (352 - 248) * scale;

  const departure =
    phase === "leaving" && !reduceMotion
      ? "translate(110vw, -120px) rotate(18deg) scale(0.5)"
      : `translate(0, ${reveal}px) rotate(0deg) scale(1)`;

  return (
    <div
      className="relative isolate space-y-6"
      data-envelope-phase={phase}
      data-envelope-pos={pos}
      data-envelope-target={target}
    >
      <p role="status" aria-live="polite" className="sr-only">
        {phase === "ready"
          ? envT.statusReady
          : phase === "sending"
            ? envT.statusSending
            : phase === "sent"
              ? envT.statusSent
              : ""}
      </p>

      {/* 1. EDITABLE STATIONERY LETTER */}
      {phase !== "sent" && (
        <div ref={letterRef} className="relative">
          <div
            ref={paperRef}
            data-inquiry-letter
            className="relative z-10 bg-[#faf8f2] text-neutral-900 shadow-xl overflow-hidden"
            style={{
              opacity: visualPos > 3 ? 0 : 1,
              borderRadius: 2,
              boxShadow: "0 16px 32px rgba(0,0,0,0.28)",
              pointerEvents: squeeze > 0 ? "none" : undefined,
            }}
          >
            {/* Macro Paper Shader Texture (creases, laid tooth, organic fibers) */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
              <AdaptedPaperTexture
                variant="postcard"
                imageFit="fill"
                className="w-full h-full opacity-95 mix-blend-multiply"
                style={{
                  filter: "contrast(1.75) brightness(0.97)",
                }}
              />
            </div>
            {/* Micro Fine-Fiber Grain Overlay */}
            <div
              className="absolute inset-0 pointer-events-none z-0 opacity-65 mix-blend-multiply"
              style={{
                backgroundImage: "url(/textures/paper/polaroid.webp)",
                backgroundSize: "240px",
                filter: "contrast(1.9) brightness(0.96)",
              }}
            />
            <div className="relative z-10" inert={!editable || squeeze > 0}>
              <div className="p-6 sm:p-10">{topSection}</div>
              <div className="px-6 sm:px-10 pb-6">{middleSection}</div>
              <div ref={bottomRef} data-letter-bottom className="px-6 sm:px-10 pb-16">
                {bottomSection}
              </div>
            </div>
          </div>

          {showFoldingLetter && (
            <div
              className="absolute left-0 top-0 z-10 pointer-events-none"
              aria-hidden="true"
              data-folding-letter
              data-fold-panels={panels}
              style={{
                width: geometry.width,
                transform: paperTransform,
                transformOrigin: "center top",
                perspective: "1600px",
                filter: `drop-shadow(0 ${10 - 9 * slide}px ${18 - 16 * slide}px rgb(0 0 0 / 0.28))`,
              }}
            >
              <FoldingLetter
                source={paperRef}
                width={geometry.width}
                height={geometry.height}
                panels={panels}
                fold={fold}
                curl={curl}
              />
            </div>
          )}

          {/* DRAG HANDLE BUTTON ON LETTER (Visible only when envelope is folded into a ready pocket) */}
          {phase === "ready" && (
            <button
              type="button"
              aria-label={envT.dragAria}
              className="absolute z-30 bottom-3 left-1/2 -translate-x-1/2 h-10 px-4 text-xs font-sato font-semibold text-neutral-900 bg-white/95 hover:bg-white border border-neutral-300 rounded-md cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-amber-500 transition-transform active:scale-98 flex items-center gap-2"
              style={{ touchAction: "none" }}
              onPointerDown={beginDrag}
              onPointerMove={moveDrag}
              onPointerUp={(event) => endDrag(event)}
              onPointerCancel={(event) => endDrag(event, true)}
              onLostPointerCapture={(event) => endDrag(event, true)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && drag.current) {
                  const from = drag.current.pos;
                  drag.current = null;
                  restartFrom(linearPosition(from));
                  setScrub(null);
                }
              }}
              tabIndex={-1}
            >
              <span>{envT.dragBtn}</span>
            </button>
          )}
        </div>
      )}

      {/* 2. ENVELOPE (gone once sent: the parent confirms with a toast) */}
      {phase !== "sent" && (
        <>
          {/* 3. ENVELOPE STAGE (Underneath the letter: starts flat, animates folding when triggered) */}
          <div
            ref={stageRef}
            data-envelope-stage
            className="relative w-full flex justify-center overflow-visible"
            style={{ height: 361 * scale + revealedOffset, marginTop: -361 * scale + 64 }}
          >
            {(["back", "front"] as const).map((layer) => (
              <motion.div
                key={layer}
                aria-hidden="true"
                className="absolute inset-x-0 top-0 flex justify-center pointer-events-none"
                style={{ zIndex: layer === "front" && visualPos > 0 ? 20 : 0 }}
                animate={{
                  transform: departure,
                  opacity: phase === "leaving" ? 0 : 1,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.7 / Math.max(timeScale, 0.1),
                  ease: [0.77, 0, 0.175, 1],
                }}
                onAnimationComplete={() => {
                  if (layer !== "front") return;
                  if (phase === "sliding") {
                    setPhase("preparing");
                    setTarget(3);
                  } else if (phase === "leaving") {
                    setPhase("sent");
                    onSent();
                  }
                }}
              >
                <div
                  style={{
                    transform: `scale(${scale})`,
                    transformOrigin: "top center",
                    width: 340,
                    height: 361,
                  }}
                >
                  <FoldingEnvelope pos={visualPos} showCard={false} compact layer={layer} />
                </div>
              </motion.div>
            ))}
          </div>

          {/* ERROR ALERT (if dispatch fails) */}
          {phase === "error" && (
            <div
              role="alert"
              className="text-center text-sm font-sato font-medium text-rose-300 bg-rose-950/80 border border-rose-800/60 px-4 py-2.5 rounded-md mx-auto max-w-md"
            >
              {envT.errorKeepNotice}
            </div>
          )}

          {/* 4. UNIFIED ACTION TOOLBAR (Positioned directly underneath the envelope) */}
          <div
            className="relative z-30 flex flex-wrap items-center justify-center gap-2.5 pt-2 font-sato"
            style={{ marginTop: -toolbarLift }}
          >
            {phase === "sending" ? (
              <Button type="button" disabled className={primaryButtonClass}>
                <span>{envT.sendingBtn}</span>
              </Button>
            ) : phase === "flat" || phase === "sliding" || phase === "preparing" ? (
              <Button
                type="button"
                className={primaryButtonClass}
                disabled={phase !== "flat"}
                onClick={handleFold}
              >
                <span>
                  {phase === "sliding"
                    ? envT.preparingEnvelope
                    : phase === "preparing"
                      ? envT.foldingEnvelope
                      : envT.foldEnvelopeBtn}
                </span>
              </Button>
            ) : phase === "ready" ? (
              // The main call to action: the gold key, as on "Book a session"
              <KeyCapButton
                type="button"
                size="xl"
                variant="gold"
                disabled={isSending}
                onClick={() => commit()}
              >
                {envT.sendLetterBtn}
                <ArrowRight
                  aria-hidden="true"
                  className="ml-1 size-5 stroke-3 text-gray-900 transition-transform duration-300 group-hover:-rotate-45"
                />
              </KeyCapButton>
            ) : phase === "error" ? (
              <Button
                type="button"
                className={primaryButtonClass}
                onClick={retry}
              >
                <span>{envT.retrySendingBtn}</span>
              </Button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
