import { useState } from "react";
import { motion } from "motion/react";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import { PricingCard } from "@/components/pricing/PricingCard";
import { PricingCalculator } from "@/components/pricing/PricingCalculator";
import { CurrencyKeyToggle } from "@/components/ui/CurrencyKeyToggle";
import { GearShowcase } from "@/components/sections/GearShowcase";
import { Testimonials } from "@/components/sections/Testimonials";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Services() {
  const { t } = useLanguage();
  const { settings, isSectionVisible } = useSiteSettings();
  const [currency, setCurrency] = useState<"PLN" | "EUR">("PLN");

  const showPackages = isSectionVisible("packages-preview");
  const showGear = isSectionVisible("gear-showcase");
  const showCalculator =
    isSectionVisible("pricing-calculator") &&
    settings?.features?.enablePriceCalculator !== false;
  const showTestimonials = isSectionVisible("testimonials");

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen overflow-x-clip pt-10 md:pt-14 pb-16 bg-background dark:bg-neutral-950"
    >
      <SEO
        title={`${t.pricing.title} | Michal Jelinski`}
        description={t.pricing.subtitle}
      />
      {/* 1. Core Packages Section */}
      {showPackages && (
        <section
          id="packages"
          className="scroll-mt-28 container mx-auto px-4 sm:px-6 max-w-7xl"
        >
          <div className="flex flex-col items-center gap-4 mb-6 md:mb-12 pb-6">
            <h2 className="font-bold text-foreground text-center text-2xl sm:text-3xl md:text-5xl tracking-tight">
              {t.pricing.curatedPackagesTitle}
            </h2>
            <CurrencyKeyToggle currency={currency} onChange={setCurrency} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {CLIENT_SHOWCASE_CATEGORIES.map((category, index) => (
              <PricingCard
                key={category.id}
                category={category}
                currency={currency}
                index={index}
              />
            ))}
          </div>
        </section>
      )}

      {/* 2. Studio Gear & Mobile Setup Showcase */}
      {showGear && <GearShowcase />}

      {/* 3. Interactive Calculator Section */}
      {showCalculator && (
        <section
          id="calculator"
          className="scroll-mt-24 py-20 container mx-auto px-6 max-w-7xl"
        >
          <h2 className="text-center max-w-3xl mx-auto mb-12 text-3xl sm:text-5xl font-bold text-neutral-900 dark:text-white tracking-tight">
            {t.pricing.calculatorTitle}
          </h2>

          <PricingCalculator
            currency={currency}
            onCurrencyChange={setCurrency}
          />
        </section>
      )}

      {/* 4. Client Testimonials Archive (Show All) */}
      {showTestimonials && (
        <div id="opinie" className="scroll-mt-16">
          <Testimonials showAll={true} />
        </div>
      )}
    </motion.div>
  );
}
