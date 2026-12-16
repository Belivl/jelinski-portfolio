import { motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { useState, useEffect, type ReactNode } from "react";
import "./Stack.css";
import { usePerfLite } from "@/lib/performance";

interface CardRotateProps {
  children: ReactNode;
  onSendToBack: () => void;
  sensitivity: number;
  disableDrag?: boolean;
  isTop?: boolean;
  /** Restrict drag to the horizontal axis so vertical swipes scroll the page. */
  horizontalOnly?: boolean;
}

function CardRotate({
  children,
  onSendToBack,
  sensitivity,
  disableDrag = false,
  isTop = false,
  horizontalOnly = false,
}: CardRotateProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [25, -25]);
  const rotateY = useTransform(x, [-100, 100], [-25, 25]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    const swipedX =
      Math.abs(info.offset.x) > sensitivity || Math.abs(info.velocity.x) > 350;
    const swipedY =
      !horizontalOnly &&
      (Math.abs(info.offset.y) > sensitivity || Math.abs(info.velocity.y) > 350);
    if (swipedX || swipedY) {
      onSendToBack();
    }
    x.set(0);
    y.set(0);
  }

  // Always keep the same <motion.div> element mounted to prevent React from
  // unmounting children (PolaroidCard & SmartImage) which causes image flashing
  return (
    <motion.div
      className={isTop && !disableDrag ? "card-rotate" : "card-rotate-disabled"}
      // Motion writes an inline touch-action that overrides Stack.css:
      // "none" for drag={true}, "pan-y" for drag="x". Horizontal-only drag
      // lets vertical swipes scroll the page on touch screens.
      style={{ x, y, rotateX, rotateY }}
      drag={isTop && !disableDrag ? (horizontalOnly ? "x" : true) : false}
      dragDirectionLock={horizontalOnly}
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.65}
      whileTap={isTop && !disableDrag ? { cursor: "grabbing" } : undefined}
      onDragEnd={handleDragEnd}
    >
      {children}
    </motion.div>
  );
}

export interface StackProps {
  randomRotation?: boolean;
  sensitivity?: number;
  cards?: ReactNode[];
  animationConfig?: { stiffness: number; damping: number };
  sendToBackOnClick?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;
  pauseOnHover?: boolean;
  mobileClickOnly?: boolean;
  mobileBreakpoint?: number;
  maxVisible?: number;
}

export default function Stack({
  randomRotation = false,
  sensitivity = 180,
  cards = [],
  animationConfig = { stiffness: 240, damping: 22 },
  sendToBackOnClick = true,
  autoplay = false,
  autoplayDelay = 3400,
  pauseOnHover = true,
  mobileClickOnly = false,
  mobileBreakpoint = 768,
  maxVisible = 4,
}: StackProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  // Touch screens (phones, tablets) drag horizontally only, so a vertical
  // swipe over the stack scrolls the page instead of flinging a card.
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsTouch(mq.matches || window.innerWidth < mobileBreakpoint);
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [mobileBreakpoint]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < mobileBreakpoint);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [mobileBreakpoint]);

  const [prevLength, setPrevLength] = useState(cards.length);

  // Stack is ordered from bottom (index 0) to top (index stack.length - 1)
  // in native HTML DOM order so the top card is naturally drawn on top without z-index flickering.
  // Card 1 (category.photos[0]) is placed at the end so it starts on top.
  const [stack, setStack] = useState<{ id: number; jitter: number }[]>(() => {
    return cards.map((_, index) => ({
      id: cards.length - index,
      jitter: randomRotation ? (((cards.length - index) * 7) % 5) - 2 : 0,
    }));
  });

  if (prevLength !== cards.length) {
    setPrevLength(cards.length);
    setStack(
      cards.map((_, index) => ({
        id: cards.length - index,
        jitter: randomRotation ? (((cards.length - index) * 7) % 5) - 2 : 0,
      }))
    );
  }

  // Send top card to the back of the deck (moves to index 0, bottom of DOM)
  const sendToBack = (id: number) => {
    setStack((prev) => {
      const index = prev.findIndex((card) => card.id === id);
      if (index === -1) return prev;
      const newStack = [...prev];
      const [card] = newStack.splice(index, 1);
      newStack.unshift(card);
      return newStack;
    });
  };

  // Bring a peeking card to the front of the deck (moves to end, top of DOM)
  const bringToFront = (id: number) => {
    setStack((prev) => {
      const index = prev.findIndex((card) => card.id === id);
      if (index === -1) return prev;
      const newStack = [...prev];
      const [card] = newStack.splice(index, 1);
      newStack.push(card);
      return newStack;
    });
  };

  // Lite mode (weak devices): no autoplay, cards only move when touched.
  const perfLite = usePerfLite();

  // Autoplay
  useEffect(() => {
    if (autoplay && !perfLite && stack.length > 1 && !isPaused) {
      const interval = setInterval(() => {
        if (stack.length > 0) {
          const topCard = stack[stack.length - 1];
          sendToBack(topCard.id);
        }
      }, autoplayDelay);

      return () => clearInterval(interval);
    }
  }, [autoplay, perfLite, autoplayDelay, stack, isPaused]);

  // Fan Geometry
  const visibleCount = Math.min(stack.length, maxVisible);
  const stepX = isMobile ? 22 : 44;
  const stepY = isMobile ? 4 : 6;
  const baseRotate = isMobile ? -5 : -6.5;
  const stepRotate = isMobile ? 3.4 : 4.4;

  const totalSpan = Math.max(0, visibleCount - 1) * stepX;
  const startX = -totalSpan / 2;

  const shouldDisableDrag = mobileClickOnly && isMobile;

  return (
    <div
      className="stack-container"
      onMouseEnter={() => pauseOnHover && setIsPaused(true)}
      onMouseLeave={() => pauseOnHover && setIsPaused(false)}
    >
      {stack.map((card, index) => {
        const content = cards[card.id - 1];
        // Distance from the top card: 0 is top (leftmost), increasing numbers fan out to the right
        const dist = stack.length - 1 - index;
        const isTop = dist === 0;
        const isVisible = dist < visibleCount;
        const clampedDist = Math.min(dist, visibleCount - 1);

        const cardX = startX + clampedDist * stepX;
        const cardY = clampedDist * stepY;
        const cardRotate =
          baseRotate + clampedDist * stepRotate + card.jitter * 0.35;
        const cardScale = 1 - clampedDist * 0.034;

        return (
          <CardRotate
            key={card.id}
            onSendToBack={() => sendToBack(card.id)}
            sensitivity={sensitivity}
            disableDrag={shouldDisableDrag}
            isTop={isTop}
            horizontalOnly={isTouch}
          >
            <motion.div
              className="card"
              onClick={() => {
                if (isTop) {
                  if (sendToBackOnClick) sendToBack(card.id);
                } else if (isVisible) {
                  bringToFront(card.id);
                }
              }}
              animate={{
                x: cardX,
                y: cardY,
                rotateZ: cardRotate,
                scale: cardScale,
              }}
              whileHover={
                !isTop && isVisible
                  ? {
                      y: cardY - 8,
                      scale: cardScale + 0.02,
                      transition: { duration: 0.15 },
                    }
                  : undefined
              }
              initial={false}
              transition={{
                type: "spring",
                stiffness: animationConfig.stiffness,
                damping: animationConfig.damping,
              }}
              style={{
                cursor: isTop
                  ? shouldDisableDrag
                    ? "pointer"
                    : "grab"
                  : isVisible
                    ? "pointer"
                    : "default",
              }}
            >
              {content}
            </motion.div>
          </CardRotate>
        );
      })}
    </div>
  );
}
