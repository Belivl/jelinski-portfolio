import { motion, AnimatePresence } from "motion/react";
import { CoverKeyTabs } from "@/components/gallery/CoverKeyTabs";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import type { ArtSectionId, ArtSectionItem } from "./artSections";

/**
 * Slim bar pinned under the navbar once the banners scroll away: section keycaps plus, on
 * timeline sections, a year keycap row that lights the year being read.
 */
export function ArtStickyBar({
  visible,
  top,
  items,
  active,
  onSelect,
  years,
  activeYear,
  onYear,
}: {
  visible: boolean;
  top: number;
  items: ArtSectionItem[];
  active: ArtSectionId;
  onSelect: (id: ArtSectionId) => void;
  years: string[];
  activeYear: string | null;
  onYear: (year: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -16, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-x-0 z-40"
          style={{ top }}
        >
          
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b border-black/10 dark:border-white/10 bg-neutral-900/90 px-4 py-2 backdrop-blur-md">
            <CoverKeyTabs
              size="md"
              label={t.projects.sectionsLabel}
              items={items.map((i) => ({ id: i.id, label: i.label, image: i.image }))}
              value={active}
              onChange={(id) => onSelect(id as ArtSectionId)}
              // Mobile: a 2-column grid of full-width keys instead of a centred, ragged row
              className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center [&>*]:w-full sm:[&>*]:w-auto"
            />
            {years.length > 0 && (
              <KeyCapSocket
                role="group"
                aria-label={t.projects.jumpToYear}
                // Mobile: one row with the years sharing the full width, instead of scrolling sideways
                className="flex w-full gap-1 p-1.5 sm:inline-flex sm:w-auto sm:max-w-full sm:gap-1.5 sm:overflow-x-auto [&>*]:min-w-0 [&>*]:flex-1 sm:[&>*]:flex-none"
              >
                {years.map((year) => (
                  <KeyCapButton
                    key={year}
                    withSocket={false}
                    size="auto"
                    active={year === activeYear}
                    aria-current={year === activeYear ? "location" : undefined}
                    onClick={() => onYear(year)}
                    className="h-10"
                    innerClassName={cn(
                      "px-1 sm:px-3 font-cinematic text-sm font-bold tabular-nums tracking-wide",
                      year === activeYear && "text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {year}
                  </KeyCapButton>
                ))}
              </KeyCapSocket>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
