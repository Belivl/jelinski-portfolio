import { motion } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { SEO } from "@/components/SEO";
import { PostalInquiry } from "@/components/sections/PostalInquiry";
import { ContactSocials } from "@/components/sections/ContactSocials";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Contact() {
  const { t } = useLanguage();
  const { isSectionVisible } = useSiteSettings();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen pt-10 md:pt-14 pb-20"
    >
      <SEO title={t.contact.title} description={t.contact.description} />
      <div className="container mx-auto px-6 max-w-4xl cursor-default">
        <h1 className=" mb-8 md:mb-16 text-4xl md:text-7xl font-bold tracking-normal text-center">
          {t.contact.title}
        </h1>

        {isSectionVisible("postal-inquiry") && <PostalInquiry />}
        {isSectionVisible("contact-socials") && <ContactSocials />}
      </div>
    </motion.div>
  );
}
