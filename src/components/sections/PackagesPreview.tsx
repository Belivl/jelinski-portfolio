import { useState } from "react";
import { CurrencyKeyToggle } from "@/components/ui/CurrencyKeyToggle";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import { PricingCard } from "@/components/pricing/PricingCard";
import { useLanguage } from "@/lib/LanguageContext";
import { Link } from "react-router-dom";
import { Calculator, ArrowRight } from "lucide-react";
import { GoldButton } from "@/components/ui/GoldButton";
import { CornerBorders } from "@/components/ui/CornerBorders";

export function PackagesPreview() {
  const { t } = useLanguage();
  const [currency, setCurrency] = useState<"PLN" | "EUR">("PLN");

  // Show top 3 packages on homepage
  const previewCategories = CLIENT_SHOWCASE_CATEGORIES.slice(0, 3);

  return (
    <section className="py-24 relative overflow-hidden bg-neutral-950">
      <div className="container mx-auto px-6 max-w-7xl relative z-10">
        {/* Header with Currency Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-center gap-6 mb-16">
          <div className="flex flex-col items-center">
            <span className=" uppercase tracking-wider text-xs font-semibold mb-3 text-center">
              {t.pricing.tag}
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold text-white capitalize tracking-tight mb-4 text-center">
              {t.pricing.title}
            </h2>
            <p className="text-neutral-400 text-base sm:text-lg max-w-2xl text-center">
              {t.pricing.subtitle}
            </p>
          </div>

          {/* Currency Toggle */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <CurrencyKeyToggle currency={currency} onChange={setCurrency} />
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-16">
          {previewCategories.map((category, index) => (
            <PricingCard
              key={category.id}
              category={category}
              currency={currency}
              index={index}
            />
          ))}
        </div>

        {/* Interactive Estimator Teaser Banner */}
        <div className="group relative rounded-3xl p-8 bg-linear-to-r from-neutral-900/90 via-neutral-950/90 to-neutral-900/90 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl backdrop-blur-xl">
          <CornerBorders
            size="w-3.5 h-3.5"
            className="border-amber-400/80"
            thickness="border-t-2"
            useGroupHover={true}
          />
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-md">
              <Calculator className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-1">
                {t.pricing.calculatorTitle}
              </h3>
              <p className="text-sm text-neutral-400">
                {t.pricing.calculatorSubtitle}
              </p>
            </div>
          </div>

          <Link to="/services#calculator" className="shrink-0 w-full md:w-auto">
            <GoldButton className="w-full md:w-auto px-7 py-3.5 text-sm font-bold flex items-center justify-center gap-2 shadow-lg">
              <span>{t.pricing.calculatorTitle}</span>
              <ArrowRight className="w-4 h-4" />
            </GoldButton>
          </Link>
        </div>
      </div>
    </section>
  );
}
