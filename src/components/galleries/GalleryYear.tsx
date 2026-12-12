import type { ReactNode } from "react";

/**
 * One year on an art-section timeline: a large year header above that year's hand-built layout.
 * `data-timeline-year` is what the sticky year bar on /art reads (see useTimelineYears).
 */
export function GalleryYear({ year, children }: { year: string; children: ReactNode }) {
  return (
    <section
      id={`year-${year}`}
      data-timeline-year={year}
      aria-labelledby={`year-${year}-heading`}
      className="w-full mb-20 scroll-mt-(--timeline-offset)"
    >
      <div className="flex items-center gap-4 sm:gap-6 mb-8 px-4 md:px-0">
        <h2
          id={`year-${year}-heading`}
          className="font-cinematic text-6xl sm:text-8xl font-bold leading-none tabular-nums text-neutral-100"
        >
          {year}
        </h2>
        <div aria-hidden="true" className="h-px flex-1 bg-linear-to-r from-white/25 to-transparent" />
      </div>
      {/* Galleries can set --gallery-gap to change the row spacing per breakpoint */}
      <div className="space-y-[var(--gallery-gap,1rem)] w-full">{children}</div>
    </section>
  );
}
