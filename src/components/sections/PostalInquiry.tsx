import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { InquiryEnvelope as PostalEnvelope } from "@/components/ui/InquiryEnvelope";
import {
  EMAIL_REGEX,
  INITIAL_FORM,
  composeLetterText,
  composeSubject,
  getPhotographyTiers,
  tierPrice,
  type Currency,
  type InquiryForm,
  type InquiryStep,
  type LetterContent,
  type PhotographyOffer,
} from "./postal/inquiry";
import { sendInquiryEmail } from "@/lib/inquiryEmail";
import { track } from "@/lib/analytics";
import { useLetterDraft } from "./postal/useLetterDraft";
import { StepCard } from "./postal/StepCard";
import { InquiryStepper } from "./postal/InquiryStepper";
import { VisionStep } from "./postal/VisionStep";
import { DetailsStep } from "./postal/DetailsStep";
import { SenderStep } from "./postal/SenderStep";
import { LetterTop, LetterBody, LetterClosing } from "./postal/LetterSheet";

export type { PhotographyOffer } from "./postal/inquiry";

export interface PostalInquiryProps {
  initialStep?: InquiryStep;
}

/**
 * Contact inquiry as a four-step letter: package & idea → place, date & budget → sender →
 * an editable letter that is folded into an envelope and sent through EmailJS.
 */
export function PostalInquiry({ initialStep = 1 }: PostalInquiryProps) {
  const { t, language } = useLanguage();
  const { settings } = useSiteSettings();
  const copy = t.contact.postalInquiry;
  const tiers = useMemo(() => getPhotographyTiers(t, settings, language), [t, settings, language]);

  const [step, setStep] = useState<InquiryStep>(initialStep);
  const [direction, setDirection] = useState<1 | -1>(1);
  // /contact?offer=<category id> preselects that package (the "Choose this package" keys).
  // The pricing calculator also passes budget, currency and details for the quote it built.
  const [searchParams] = useSearchParams();
  const offerParam = searchParams.get("offer");
  const [form, setForm] = useState<InquiryForm>(() => {
    const offer = tiers.find((p) => p.id === offerParam);
    if (!offer) return INITIAL_FORM;
    const currencyParam = searchParams.get("currency");
    const currency: Currency = currencyParam === "EUR" || currencyParam === "PLN" ? currencyParam : INITIAL_FORM.currency;
    const budgetParam = Number(searchParams.get("budget"));
    return {
      ...INITIAL_FORM,
      projectType: offer.id,
      currency,
      budget: String(budgetParam > 0 ? Math.round(budgetParam) : tierPrice(offer, currency)),
      details: searchParams.get("details")?.slice(0, 500) ?? "",
    };
  });
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!tiers.some((p) => p.id === offerParam)) return;
    const frame = requestAnimationFrame(() => rootRef.current?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival with an offer
  }, [offerParam]);
  const update = (patch: Partial<InquiryForm>) => setForm((prev) => ({ ...prev, ...patch }));

  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error">("idle");
  const [dispatchBusy, setDispatchBusy] = useState(false);
  const sendLock = useRef(false);
  const delivered = useRef(false);

  const location = form.location.trim() || "Sopot";
  const draft = useLetterDraft(copy, form.projectType, location);
  const tier = tiers.find((p) => p.id === form.projectType);
  const clientName = form.name.trim() || copy.letter.defaultSenderName;
  const letter: LetterContent = {
    salutation: draft.salutation,
    intro: draft.intro,
    closing: draft.closing,
    questions: draft.questions,
    clientName,
    location,
    date: form.date.trim() || copy.letter.defaultDate,
    tierTitle: tier?.title || copy.letter.defaultSessionTitle,
    tierDuration: tier?.duration || copy.letter.defaultDuration,
  };

  const nameValid = form.name.trim().length >= 2;
  const emailValid = EMAIL_REGEX.test(form.email.trim());
  const isSenderValid = nameValid && emailValid;
  const canLeave = (s: InquiryStep) => (s === 3 ? isSenderValid : true);

  // Sender errors show after a Continue attempt and clear as soon as each field is fixed
  const [showSenderErrors, setShowSenderErrors] = useState(false);
  const senderErrors = showSenderErrors ? { name: !nameValid, email: !emailValid } : {};
  const continueFromSender = () => {
    if (isSenderValid) return next();
    setShowSenderErrors(true);
    document.getElementById(nameValid ? "sender-email" : "sender-name")?.focus();
  };

  // After the first move between steps, each new step's title takes focus
  const [hasNavigated, setHasNavigated] = useState(false);

  // Choosing a package or currency resets the budget to that package's base price
  const selectPackage = (offer: PhotographyOffer) =>
    update({ projectType: offer, budget: String(tierPrice(tiers.find((p) => p.id === offer), form.currency)) });
  const switchCurrency = (currency: Currency) => update({ currency, budget: String(tierPrice(tier, currency)) });

  // Furthest step reached, so the funnel counts each step once per letter
  const furthestStep = useRef<InquiryStep>(initialStep);
  const goTo = (target: InquiryStep) => {
    if (target > furthestStep.current) {
      furthestStep.current = target;
      track("inquiry-step", { step: target, offer: form.projectType });
    }
    setDirection(target > step ? 1 : -1);
    setHasNavigated(true);
    setStep(target);
  };
  const next = () => step < 4 && goTo((step + 1) as InquiryStep);
  const back = () => step > 1 && goTo((step - 1) as InquiryStep);

  // Only runs after a delivered letter, so it skips the busy guard (that state may still be stale here)
  const startOver = () => {
    delivered.current = false;
    furthestStep.current = 1;
    setEmailStatus("idle");
    setForm(INITIAL_FORM);
    setShowSenderErrors(false);
    draft.reset();
    setDirection(-1);
    setStep(1);
  };

  // Once the envelope has flown away: confirm with a toast, then start a fresh letter
  const resetTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resetTimer.current), []);
  const confirmSent = () => {
    toast.success(copy.letter.envelope.sentTitle, {
      description: `${clientName} · ${form.email.trim()}`,
    });
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(startOver, 1200);
  };

  const send = async (): Promise<boolean> => {
    if (delivered.current) return true;
    if (sendLock.current) return false;
    if (form._honey) {
      console.warn("Honeypot triggered.");
      return false;
    }
    if (!form.name.trim() || !EMAIL_REGEX.test(form.email)) {
      setEmailStatus("error");
      return false;
    }
    sendLock.current = true;
    setIsSending(true);
    setEmailStatus("idle");
    const ok = await sendInquiryEmail({
      fromName: form.name,
      fromEmail: form.email,
      subject: composeSubject(tier?.title, form),
      message: composeLetterText(copy, letter, form),
    });
    delivered.current = ok;
    setEmailStatus(ok ? "success" : "error");
    if (ok) {
      track("inquiry-sent", {
        offer: form.projectType,
        currency: form.currency,
        budget: form.hasBudget ? Number(form.budget) || undefined : undefined,
      });
    } else {
      track("inquiry-error", { offer: form.projectType });
    }
    sendLock.current = false;
    setIsSending(false);
    return ok;
  };

  return (
    <div ref={rootRef} className="w-full max-w-4xl mx-auto my-6 font-sato scroll-mt-24">
      <InquiryStepper
        copy={copy}
        step={step}
        canLeaveCurrent={canLeave(step)}
        locked={dispatchBusy || emailStatus === "success"}
        onJump={(target) => {
          if (dispatchBusy || delivered.current) return;
          goTo(target);
        }}
      />

      <div className="relative">
        <AnimatePresence mode="wait" custom={direction}>
          {step === 1 && (
            <StepCard
              key="step-1"
              focusTitle={hasNavigated}
              direction={direction}
              title={copy.step1.title}
              subtitle={copy.step1.subtitle}
              continueLabel={copy.step1.continueBtn}
              onContinue={next}
            >
              <VisionStep copy={copy} form={form} tiers={tiers} onSelectPackage={selectPackage} onChange={update} />
            </StepCard>
          )}

          {step === 2 && (
            <StepCard
              key="step-2"
              focusTitle={hasNavigated}
              direction={direction}
              title={copy.step2.title}
              subtitle={copy.step2.subtitle}
              backLabel={copy.step2.backBtn}
              onBack={back}
              continueLabel={copy.step2.continueBtn}
              onContinue={next}
            >
              <DetailsStep copy={copy} form={form} tiers={tiers} draft={draft} onCurrencyChange={switchCurrency} onChange={update} />
            </StepCard>
          )}

          {step === 3 && (
            <StepCard
              key="step-3"
              focusTitle={hasNavigated}
              direction={direction}
              title={copy.step3.title}
              subtitle={copy.step3.subtitle}
              backLabel={copy.step3.backBtn}
              onBack={back}
              continueLabel={copy.step3.continueBtn}
              onContinue={continueFromSender}
            >
              <SenderStep copy={copy} form={form} errors={senderErrors} onChange={update} />
            </StepCard>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              custom={direction}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <PostalEnvelope
                isSending={isSending}
                onBusyChange={setDispatchBusy}
                onSend={send}
                onSent={confirmSent}
                topSection={<LetterTop copy={copy} draft={draft} location={form.location} date={form.date} />}
                middleSection={<LetterBody copy={copy} draft={draft} letter={letter} form={form} />}
                bottomSection={<LetterClosing copy={copy} draft={draft} clientName={clientName} />}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Honeypot field for anti-bot protection */}
      <input
        type="text"
        name="_honey"
        tabIndex={-1}
        autoComplete="off"
        value={form._honey}
        onChange={(e) => update({ _honey: e.target.value })}
        style={{ display: "none" }}
      />
    </div>
  );
}
