import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { playKeyPress } from "@/lib/mechanicalAudio";
import { KEYCAP_SOCKET, keycapBezel, keycapTravel } from "./keycap/styles";

interface KeyCapDisclosureProps {
  /** Whether the drawer is open (the key stays pressed in while open). */
  open: boolean;
  /** Called on press; the key click sound is played for you. */
  onToggle: () => void;
  /** Left side of the key row (title, legend, logo…). */
  header: React.ReactNode;
  /** Optional content just before the chevron (e.g. a date legend). */
  trailing?: React.ReactNode;
  /** The drawer contents, shown in a recessed console under the key. */
  children: React.ReactNode;
  /** Padding/gap of the key face; rows differ in density. */
  faceClassName?: string;
  /** Extra classes for the recessed drawer (layout of its contents). */
  drawerClassName?: string;
  className?: string;
}

/**
 * An expandable row built as a mechanical key: recessed socket → bevelled keycap that
 * presses in while open → recessed drawer below. Handles ids/ARIA, sound and
 * reduced motion, so callers only supply the header and the drawer contents.
 */
export function KeyCapDisclosure({
  open,
  onToggle,
  header,
  trailing,
  children,
  faceClassName = "gap-4 px-5 py-4 sm:px-6 sm:py-4.5",
  drawerClassName,
  className,
}: KeyCapDisclosureProps) {
  const reduceMotion = useReducedMotion();
  const id = useId();
  const triggerId = `${id}-trigger`;
  const panelId = `${id}-panel`;

  return (
    <div
      className={cn(
        "rounded-2xl p-1 select-none transition-all duration-200",
        KEYCAP_SOCKET,
        open && "ring-1 ring-neutral-500/35",
        className,
      )}
    >
      <button
        id={triggerId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          playKeyPress();
          onToggle();
        }}
        className={cn(
          "w-full text-left rounded-xl transition-all duration-150 group cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60",
          keycapTravel(open),
        )}
      >
        <div
          className={cn(
            "w-full rounded-[13px] p-px transition-all duration-150",
            keycapBezel(open),
            !open && "shadow-(--key-bezel-shadow)",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between rounded-[12px] transition-all duration-150",
              open
                ? "bg-linear-to-b from-(--key-face-press-from) to-(--key-face-press-to) shadow-(--key-face-press-shadow)"
                : "bg-linear-to-b from-(--key-face-from) to-(--key-face-to) shadow-(--key-face-shadow) group-hover:from-(--key-face-hover-from) group-hover:to-(--key-face-hover-to)",
              faceClassName,
            )}
          >
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">{header}</div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {trailing}
              <span className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center text-(--key-text)">
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "w-4 h-4 stroke-[2.5] transition-transform duration-300",
                    open && "rotate-180 text-(--key-text-hover)",
                  )}
                />
              </span>
            </div>
          </div>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.35 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "mt-2 p-5 sm:p-6 rounded-xl border bg-[#ebe7e1] border-black/5 shadow-[inset_0_2px_6px_rgba(60,45,30,0.22)] dark:bg-neutral-800 dark:border-white/5 dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]",
                drawerClassName,
              )}
            >
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
