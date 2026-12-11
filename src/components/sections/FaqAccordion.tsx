import { useState } from "react";
import { FAQ_ITEMS } from "@/data/faq";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import KeyCapButton from "@/components/ui/KeyCapButton";
import { KeyCapDisclosure } from "@/components/ui/KeyCapDisclosure";
import { AnswerSticker } from "./faq/AnswerSticker";

export function FaqAccordion() {
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>("booking-deposit");

  const itemTranslations = t.faq?.items as Record<string, { question?: string; answer?: string }> | undefined;

  return (
    <section className="relative py-24 overflow-clip">
      

      <div className="z-10 relative mx-auto px-6 max-w-5xl container">
        <h2 className="mx-auto mb-12 max-w-3xl text-center font-sans font-bold text-neutral-900 dark:text-white text-3xl sm:text-5xl tracking-tight">
          {t.faq.title}
        </h2>

        <div className="space-y-3.5">
          {FAQ_ITEMS.map((faq, index) => {
            const open = expandedId === faq.id;
            const question = itemTranslations?.[faq.id]?.question || faq.questionEn;
            const answer = itemTranslations?.[faq.id]?.answer || faq.answerEn;

            return (
              <KeyCapDisclosure
                key={faq.id}
                open={open}
                onToggle={() => {
                  if (!open) track("faq-open", { id: faq.id });
                  setExpandedId(open ? null : faq.id);
                }}
                header={
                  <>
                    <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-[5px] border shrink-0 transition-colors bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10 text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "font-bold text-sm sm:text-base md:text-lg tracking-tight transition-colors",
                        open ? "text-neutral-600 dark:text-neutral-400" : "text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-900 dark:group-hover:text-white",
                      )}
                    >
                      {question}
                    </span>
                  </>
                }
                drawerClassName="text-neutral-700 dark:text-neutral-300 text-sm sm:text-base leading-relaxed flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex-1 leading-relaxed text-neutral-700 dark:text-neutral-300">{answer}</div>
                <div className="shrink-0 self-center md:self-auto flex items-center justify-center">
                  <AnswerSticker faqId={faq.id} />
                </div>
              </KeyCapDisclosure>
            );
          })}
        </div>

        <div className="group relative flex sm:flex-row flex-col justify-between items-center gap-4 bg-(--plastic-bg) plastic-texture mt-16 p-6 border border-(--plastic-border) rounded-2xl text-center">
          <h4 className="text-left ml-2 font-medium text-foreground text-md sm:text-lg md:text-xl">{t.faq.ctaText}</h4>
          <KeyCapButton
            to="/contact"
            className="w-full sm:w-auto"
            trackEvent="cta-book"
            trackData={{ section: "faq" }}
          >
            {t.faq.ctaButton}
          </KeyCapButton>
        </div>
      </div>
    </section>
  );
}
