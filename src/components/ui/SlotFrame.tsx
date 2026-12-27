import { KeyCapSocket } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";

/**
 * A card set into a recessed key-cap slot, like the inquiry steps and the step keys above them.
 * `className` styles the slot, `cardClassName` the card inside (padding, overflow, …).
 * The card doesn't clip by default, so sticky columns and popovers inside keep working.
 */
export function SlotFrame({
  className,
  cardClassName,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { cardClassName?: string }) {
  return (
    // select-auto: the socket turns off text selection, which in Safari also blocks typing in fields
    <KeyCapSocket
      data-slot-frame
      className={cn("flex w-full flex-col items-stretch rounded-[22px] p-1.5 select-auto", className)}
      {...props}
    >
      <div
        className={cn(
          "relative rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100",
          cardClassName,
        )}
      >
        {children}
      </div>
    </KeyCapSocket>
  );
}
