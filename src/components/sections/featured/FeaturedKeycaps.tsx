import { ArrowRight } from "lucide-react";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";

/**
 * Mechanical keycap CTA pair (matches Gallery filters / Footer keycaps):
 * a shared recessed socket well holding a gold primary key and a dark secondary key.
 */
export function FeaturedKeycaps({
  inquiryLabel,
  photosLabel,
  inquiryHref,
  galleryHref,
  offer,
}: {
  inquiryLabel: string;
  photosLabel: string;
  inquiryHref: string;
  galleryHref: string;
  /** Offer id, for analytics */
  offer: string;
}) {
  return (
    // Below lg the pair fills the price card: stacked on phones, side by side from sm
    <KeyCapSocket className="flex w-full flex-col items-stretch gap-1 sm:flex-row lg:inline-flex lg:w-auto lg:flex-wrap lg:items-center">
      {/* Secondary: Dark keycap */}
      <KeyCapButton
        variant="dark"
        withSocket={false}
        className="w-full sm:flex-1 lg:w-auto lg:flex-none"
        to={galleryHref}
        trackEvent="offer-photos"
        trackData={{ offer }}
      >
        <div className="flex items-center gap-2">
          <span>{photosLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </div>
      </KeyCapButton>
      {/* Primary: Gold keycap (styled with GoldButton metallic layers & warm brass bezel) */}
      <KeyCapButton
        variant="gold"
        withSocket={false}
        className="w-full sm:flex-1 lg:w-auto lg:flex-none"
        to={inquiryHref}
        trackEvent="offer-choose"
        trackData={{ offer, section: "home" }}
      >
        <span>{inquiryLabel}</span>
      </KeyCapButton>
    </KeyCapSocket>
  );
}
