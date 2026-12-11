import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const LAST_STEP = 7;
/** Duration (ms) of each segment k → k+1 */
const SEGMENT_MS = [650, 650, 500, 950, 650, 650, 1100] as const;

/* ------------------------------------------------------------------ */
/* Easing + timeline                                                   */
/* ------------------------------------------------------------------ */

// easeOutQuint ≈ cubic-bezier(0.22, 1, 0.36, 1)
const ease = (x: number) => 1 - Math.pow(1 - x, 5);

type Dir = 1 | -1;

/** Index of the segment being traversed from linear position `lin` in direction `dir` */
const segIndex = (lin: number, dir: Dir) =>
  dir === 1
    ? Math.min(Math.floor(lin), LAST_STEP - 1)
    : Math.max(Math.ceil(lin) - 1, 0);

/** One position mapping in both directions: reverse retraces the exact same frames. */
const displayPos = (lin: number) => {
  const i = Math.min(Math.floor(lin), LAST_STEP - 1);
  return i + (i === LAST_STEP - 1 ? lin - i : ease(lin - i));
};

/**
 * Drives a continuous fold position (0 → LAST_STEP) toward `target`,
 * playing every intermediate step in order. Reversing changes only the
 * direction of time, preserving position and the original choreography.
 */
export function useFoldTimeline(
  target: number,
  onSettle?: (settledTarget: number) => void,
  speed = 1,
) {
  const reduceMotion = useReducedMotion();
  const linRef = useRef(target);
  const rafRef = useRef<number | null>(null);
  const settleRef = useRef(onSettle);
  const [pos, setPos] = useState(target);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    settleRef.current = onSettle;
  }, [onSettle]);

  useEffect(() => {
    if (speed <= 0) return;
    let last = performance.now();

    const tick = (now: number) => {
      // A frame timestamp can precede effect setup within the same frame.
      // Never step below zero and index a nonexistent timeline segment.
      const dt = Math.max(0, Math.min(now - last, 50));
      last = now;
      if (reduceMotion) {
        linRef.current = target;
        setPos(target);
        settleRef.current?.(target);
        return;
      }
      const lin = linRef.current;

      if (lin === target) {
        setPos(target);
        settleRef.current?.(target);
        return;
      }

      const dir: Dir = target > lin ? 1 : -1;

      const i = segIndex(lin, dir);
      const boundary = dir === 1 ? i + 1 : i;
      let next = lin + (dir * dt * speed) / SEGMENT_MS[i];
      next =
        dir === 1
          ? Math.min(next, boundary, target)
          : Math.max(next, boundary, target);

      linRef.current = next;
      setPos(displayPos(next));

      if (next === target) {
        settleRef.current?.(target);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [target, nonce, speed, reduceMotion]);

  /** Snap to a position instantly and re-run toward the current target */
  const restartFrom = useCallback((from: number) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    linRef.current = from;
    setPos(displayPos(from));
    setNonce((n) => n + 1);
  }, []);

  const getLinear = useCallback(() => linRef.current, []);

  return { pos, restartFrom, getLinear };
}

