import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { StickerPeel } from "@/components/StickerPeel";
import { GEAR } from "./gearItems";

/** One piece of gear: what it gives you, its perks, an expandable "how it works", and a link to the calculator. */
export function GearCard({
  item,
  index,
}: {
  item: (typeof GEAR)[number];
  index: number;
}) {
  const { t } = useLanguage();
  const copy = t.gearShowcase.items[item.id];
  const [isExpanded, setIsExpanded] = useState(false);
  const perks = copy.specs.split(" • ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative rounded-3xl p-6 sm:p-7 bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 hover:border-amber-500/40 transition-all duration-300 backdrop-blur-xl flex flex-col justify-between hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
    >
      <div className="relative z-10 flex-1">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-white tracking-tight leading-snug group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
          {copy.title}
        </h3>

        {/* Scannable Perks Chips */}
        <div className="flex flex-wrap gap-1.5 mt-3.5 mb-2">
          {perks.map((perk, pIdx) => (
            <span
              key={pIdx}
              className="inline-flex items-center text-[11px] font-medium text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-950/70 border border-black/5 dark:border-white/5 px-2.5 py-1 rounded-lg"
            >
              {perk.trim()}
            </span>
          ))}
        </div>

        {/* Progressive Disclosure: How it works toggle button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setIsExpanded((open) => !open)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors py-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 rounded-lg group/btn cursor-pointer"
          >
            <span>
              {isExpanded
                ? t.gearShowcase.detailsToggle.hide
                : t.gearShowcase.detailsToggle.show}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isExpanded
                  ? "rotate-180 text-amber-700 dark:text-amber-400"
                  : "text-neutral-500 group-hover/btn:text-amber-300"
              }`}
            />
          </button>

          {/* Expandable detailed description */}
          <AnimatePresence initial={false}>
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed pt-2 pb-1 border-t border-black/5 dark:border-white/5 my-2">
                  {copy.desc}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Card Footer: Add-on info & Configure Link */}
      <div className="pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-start text-xs mt-4 relative z-10">
        {/* Tactile die-cut gear sticker peel, in the bottom-right corner clear of the text */}
        {item.sticker && (
          <StickerPeel
            imageSrc={item.sticker.src}
            rotate={item.sticker.rotate}
            width={item.sticker.width}
            peelDirection={item.sticker.peelDirection}
            peelBackHoverPct={item.sticker.peelBackHoverPct}
            className="absolute -bottom-6 -right-4 sm:-bottom-20 sm:right-0 z-20 select-none"
          />
        )}
        <a
          href="#calculator"
          className="inline-flex items-center gap-1 font-semibold text-neutral-600 dark:text-neutral-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors group/link"
        >
          <span>{t.gearShowcase.card.configure}</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
        </a>
      </div>
    </motion.div>
  );
}
