import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { SlotFrame } from "@/components/ui/SlotFrame";

/**
 * One step of the inquiry on a card, set into a recessed slot like the step keys above it:
 * a title, the step's fields, and Back / Continue keys. It is a real form, so Enter continues. When the visitor arrives
 * from another step, focus moves to the step's title.
 */
export function StepCard({
  direction,
  title,
  subtitle,
  children,
  focusTitle,
  backLabel,
  onBack,
  continueLabel,
  onContinue,
}: {
  direction: 1 | -1;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Move focus to the title on mount (true after navigating, false on first load). */
  focusTitle: boolean;
  backLabel?: string;
  onBack?: () => void;
  continueLabel: string;
  /** Called on submit; validate and advance here. */
  onContinue: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusTitle) titleRef.current?.focus({ preventScroll: false });
  }, [focusTitle]);

  return (
    <motion.form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onContinue();
      }}
      custom={direction}
      initial={{ opacity: 0, x: direction * 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -direction * 16 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="block"
    >
      <SlotFrame cardClassName="overflow-hidden">
        <div className="relative px-5 pt-8 pb-6 sm:px-10 sm:pt-10">
          <h2
            ref={titleRef}
            tabIndex={-1}
            className="font-sato text-3xl sm:text-4xl font-semibold leading-tight tracking-tight text-neutral-900 dark:text-white focus:outline-none"
          >
            {title}
          </h2>
          {subtitle && (
            <p
              className="mt-2 max-w-2xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400"
              style={{ textWrap: "pretty" }}
            >
              {subtitle}
            </p>
          )}
          <div className="mt-8 space-y-8">{children}</div>
        </div>

        <div className="relative flex items-center justify-between gap-3 border-t border-black/10 dark:border-white/10 bg-neutral-950/40 px-5 py-4 sm:px-10">
          {onBack ? (
            <KeyCapButton
              type="button"
              size="lg"
              onClick={onBack}
              socketClassName="p-1"
            >
              <span className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                {backLabel}
              </span>
            </KeyCapButton>
          ) : (
            <span />
          )}
          <KeyCapSocket className="p-1">
            <KeyCapButton type="submit" size="lg" withSocket={false}>
              <span className="flex items-center gap-2">
                {continueLabel}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </KeyCapButton>
          </KeyCapSocket>
        </div>
      </SlotFrame>
    </motion.form>
  );
}
