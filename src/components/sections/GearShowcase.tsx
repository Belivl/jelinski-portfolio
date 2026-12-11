import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { GEAR } from "./gear/gearItems";
import { GearCard } from "./gear/GearCard";
import KeyCapButton from "../ui/KeyCapButton";

/** On-set gear (instant prints, mobile studio, lighting) as add-ons to a session. */
export function GearShowcase() {
  const { t } = useLanguage();

  return (
    <section
      id="gear"
      className="py-20 container mx-auto px-6 max-w-7xl relative"
    >
      {/* Background radial accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

      <h2 className="pb-24 text-3xl sm:text-5xl font-bold text-neutral-900 dark:text-white text-center mx-auto text-balance">
        {t.gearShowcase.title}
      </h2>

      <AnimatePresence mode="wait">
        <motion.div
          key="benefits-layout"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {GEAR.map((item, index) => (
            <GearCard key={item.id} item={item} index={index} />
          ))}
        </motion.div>
      </AnimatePresence>
      <div className="group relative flex sm:flex-row flex-col justify-between items-center gap-4 bg-(--plastic-bg) plastic-texture mt-16 p-6 border border-(--plastic-border) rounded-2xl text-center">
        <h4 className="ml-2 text-left font-medium text-foreground text-md sm:text-lg md:text-xl">
          {t.gearShowcase.ctaAddonPrompt}
        </h4>
        <KeyCapButton
          to="#calculator"
          className="w-full sm:w-auto"
          trackEvent="gear-to-calculator"
        >
          {t.gearShowcase.ctaAddonButton}
        </KeyCapButton>
      </div>
    </section>
  );
}
