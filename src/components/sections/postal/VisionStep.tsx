import { Check } from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { PAPER_LABEL } from "./paper";
import {
  tierPrice,
  currencySymbol,
  type InquiryForm,
  type PhotographyOffer,
  type PhotographyTier,
  type PostalCopy,
} from "./inquiry";

/** Step 1: choose a package (as a polaroid with its name and price) and describe the idea. */
export function VisionStep({
  copy,
  form,
  tiers,
  onSelectPackage,
  onChange,
}: {
  copy: PostalCopy;
  form: InquiryForm;
  tiers: PhotographyTier[];
  onSelectPackage: (offer: PhotographyOffer) => void;
  onChange: (patch: Partial<InquiryForm>) => void;
}) {
  return (
    <>
      <fieldset>
        <legend className="sr-only">{copy.step1.title}</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
          {tiers.map((tier, i) => {
            const selected = form.projectType === tier.id;
            return (
              <label key={tier.id} className="group block cursor-pointer">
                <input
                  type="radio"
                  name="package"
                  value={tier.id}
                  checked={selected}
                  onChange={() => onSelectPackage(tier.id)}
                  className="peer sr-only"
                />
                {/* The polaroid (same frame and chin as PolaroidCard, on dark paper) */}
                <span
                  className={`relative block transition-transform duration-200 motion-reduce:transition-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-amber-400 ${
                    selected
                      ? "-translate-y-1.5 rotate-0"
                      : i % 2
                        ? "group-hover:-translate-y-0.5"
                        : " group-hover:-translate-y-0.5"
                  }`}
                  style={{
                    filter: `drop-shadow(0 ${selected ? 14 : 6}px ${selected ? 16 : 8}px rgba(0,0,0,${selected ? 0.35 : 0.22}))`,
                  }}
                >
                  <span className="block rounded-lg border border-white/10 bg-neutral-900 p-2 sm:p-2.5 text-neutral-100">
                    <span className="relative block aspect-4/5 overflow-hidden rounded-[4px] border border-black/60 bg-neutral-800 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
                      <SmartImage
                        src={tier.photo.src}
                        alt=""
                        objectPosition={tier.photo.position}
                        sizes="(min-width: 640px) 170px, 45vw"
                        transformation={[{ width: 360, quality: 80 }]}
                        showAltOnHover={false}
                        className="absolute h-full w-full object-cover"
                      />
                    </span>
                    {/* Chin: package name, price underneath (like PolaroidCard's title and place) */}
                    <span className="block min-h-12 px-0.5 pt-2">
                      <span className="block font-sato text-xs sm:text-sm font-semibold leading-tight tracking-tight text-balance">
                        {tier.title}
                      </span>
                      <span className="mt-0.5 block text-[11px] sm:text-xs font-semibold tabular-nums text-neutral-400">
                        {tierPrice(tier, form.currency)} {currencySymbol(form.currency)}
                      </span>
                    </span>
                  </span>
                  {/* Ink tick on the chosen stamp */}
                  {selected && (
                    <span className="absolute -top-2 -left-2 flex size-7 items-center justify-center rounded-full bg-amber-400 text-neutral-900 dark:text-white shadow-md">
                      <Check className="size-4 stroke-3" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="mt-3 block text-xs leading-snug text-neutral-600 dark:text-neutral-400">
                  <span className="block">{tier.tagline}</span>
                  <span className="mt-1 block font-medium text-neutral-800 dark:text-neutral-200">
                    {tier.summary}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="vision-details" className={PAPER_LABEL}>
          {copy.step1.visionLabel}
        </label>
        <textarea
          id="vision-details"
          name="details"
          rows={3}
          value={form.details}
          onChange={(e) => onChange({ details: e.target.value })}
          placeholder={copy.step1.visionPlaceholder}
          className="mt-2 block w-full resize-y rounded-none border-0 bg-[repeating-linear-gradient(transparent_0,transparent_31px,rgb(255_255_255/0.12)_31px,rgb(255_255_255/0.12)_32px)] bg-local px-0 text-base leading-8 text-neutral-900 dark:text-white placeholder:text-neutral-500 focus:outline-none"
        />
      </div>
    </>
  );
}
