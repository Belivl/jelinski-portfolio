import { ArrowUpRight } from "lucide-react";
import { KeyCapButton } from "@/components/ui/KeyCapButton";

/**
 * A social profile link on the standard KeyCapButton. Inside the key face: the brand logo
 * as a large sticker (white outline) tucked into the bottom-left corner and cropped by the
 * face edge, the handle, and an arrow. On hover the sticker lifts and straightens.
 */
export function SocialKeyLink({
  href,
  portal,
  handle,
  Icon,
  tilt = -8,
}: {
  href: string;
  /** Which service, for the accessible name (e.g. "Instagram (Photo)"). */
  portal: string;
  handle: string;
  Icon: (props: { className?: string }) => React.JSX.Element;
  /** Resting rotation of the sticker, in degrees. */
  tilt?: number;
}) {
  return (
    <KeyCapButton
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${portal}: ${handle}`}
      trackEvent="social-click"
      trackData={{ channel: portal, section: "contact" }}
      size="auto"
      socketClassName="flex w-full rounded-[18px]"
      className="w-full h-[4.25rem] rounded-[12px]"
      innerClassName="relative overflow-hidden justify-start rounded-[10px] pl-[5.25rem] sm:pl-[7.25rem] pr-5"
    >
      {/* Brand sticker: white die-cut outline, cropped by the key face */}
      <span
        aria-hidden="true"
        className="absolute -bottom-3 sm:-bottom-6 left-4 size-[3.25rem] sm:size-[4.75rem] transition-transform duration-300 ease-out group-hover:-translate-y-2 sm:group-hover:-translate-y-3.5 group-hover:rotate-0 motion-reduce:transition-none"
        style={{ rotate: `${tilt}deg` }}
      >
        <Icon className="size-full [filter:drop-shadow(2px_0_0_#fff)_drop-shadow(-2px_0_0_#fff)_drop-shadow(0_2px_0_#fff)_drop-shadow(0_-2px_0_#fff)_drop-shadow(0_4px_6px_rgba(0,0,0,0.45))] sm:[filter:drop-shadow(2.5px_0_0_#fff)_drop-shadow(-2.5px_0_0_#fff)_drop-shadow(0_2.5px_0_#fff)_drop-shadow(0_-2.5px_0_#fff)_drop-shadow(0_4px_6px_rgba(0,0,0,0.45))]" />
      </span>

      <span className="min-w-0 flex-1 truncate text-left font-semibold font-sato text-lg sm:text-xl text-neutral-900 dark:text-neutral-100">{handle}</span>
      <ArrowUpRight
        aria-hidden="true"
        className="ml-3 size-6 shrink-0 text-neutral-800 dark:text-neutral-200 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </KeyCapButton>
  );
}
