import { Hero } from "@/components/sections/Hero";
import { TrustBanner } from "@/components/sections/TrustBanner";
import { FeaturedGallery } from "@/components/sections/FeaturedGallery";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { Testimonials } from "@/components/sections/Testimonials";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { CtaSection } from "@/components/sections/CtaSection";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Home() {
  const { t } = useLanguage();
  const { isSectionVisible } = useSiteSettings();

  return (
    <>
      <SEO title={t.hero.photographer} description={t.hero.description} />
      <main>
        {isSectionVisible("hero") && <Hero />}
        {isSectionVisible("trust-banner") && <TrustBanner />}
        {isSectionVisible("featured-gallery") && <FeaturedGallery />}
        {isSectionVisible("process-steps") && <ProcessSteps />}
        {isSectionVisible("testimonials") && <Testimonials hideExpand={true} />}
        {isSectionVisible("faq-accordion") && <FaqAccordion />}
        {isSectionVisible("cta-section") && <CtaSection />}
      </main>
    </>
  );
}
