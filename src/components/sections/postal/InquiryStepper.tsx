import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import type { InquiryStep, PostalCopy } from "./inquiry";

/**
 * The four steps as a bank of keys. The current step stays pressed; finished steps (and the
 * next one, once the current step is complete) can be pressed to jump there.
 */
export function InquiryStepper({
  copy,
  step,
  canLeaveCurrent,
  locked,
  onJump,
}: {
  copy: PostalCopy;
  step: InquiryStep;
  canLeaveCurrent: boolean;
  /** True while sending or after delivery: no navigation at all. */
  locked: boolean;
  onJump: (step: InquiryStep) => void;
}) {
  const steps: { num: InquiryStep; title: string }[] = [
    { num: 1, title: copy.steps.vision },
    { num: 2, title: copy.steps.details },
    { num: 3, title: copy.steps.sender },
    { num: 4, title: copy.steps.letter },
  ];

  return (
    <nav aria-label="Inquiry steps" className="mb-8">
      <KeyCapSocket className="grid w-full grid-cols-4 gap-1.5 p-1.5">
        {steps.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          const canNavigate = !locked && !isCurrent && (s.num < step || (s.num === step + 1 && canLeaveCurrent));
          return (
            <KeyCapButton
              key={s.num}
              withSocket={false}
              size="lg"
              active={isCurrent}
              disabled={!canNavigate && !isCurrent}
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => canNavigate && onJump(s.num)}
              className="w-full"
              innerClassName="normal-case tracking-normal font-medium px-2 sm:px-4"
            >
              <span className="flex min-w-0 items-center gap-2">
                {/* Same number badge as the FAQ questions; orange once the step is done */}
                <span
                  className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-[5px] border shrink-0 transition-colors tabular-nums ${
                    isDone
                      ? "bg-orange-500/15 border-orange-500/40 text-orange-400"
                      : "bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10 text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
                  }`}
                >
                  {String(s.num).padStart(2, "0")}
                </span>
                <span className="hidden truncate sm:inline">{s.title}</span>
                <span className="sr-only sm:hidden">{s.title}</span>
              </span>
            </KeyCapButton>
          );
        })}
      </KeyCapSocket>
    </nav>
  );
}
