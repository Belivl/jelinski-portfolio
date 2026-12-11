import { useState } from "react";
import { Plus, Wallet } from "lucide-react";
import { DatePickerInput } from "@/components/ui/calendarInput";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { KeyCapSlider } from "@/components/ui/KeyCapSlider";
import { KeyCapLed } from "@/components/ui/KeyCapLed";
import { CurrencyKeyToggle } from "@/components/ui/CurrencyKeyToggle";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ShinyText } from "@/components/ShinyText";
import { PAPER_HINT, PAPER_LABEL, RECESSED_FIELD, RECESSED_GROUP } from "./paper";
import {
  currencySymbol,
  getNearbyCities,
  tierPrice,
  type Currency,
  type InquiryForm,
  type PhotographyTier,
  type PostalCopy,
} from "./inquiry";
import type { LetterDraft, QuestionOption } from "./useLetterDraft";

/** Budget slider range per currency; widened if a package (e.g. an admin override) costs more. */
const BUDGET_RANGE = {
  PLN: { min: 300, max: 4000, step: 50 },
  EUR: { min: 80, max: 1000, step: 20 },
} as const;

/**
 * Step 2: where, when, and the budget. The budget uses the pricing calculator's controls
 * (keycaps, currency keys, slider and gold total) so both read as one instrument.
 * Last come optional questions for the letter: none are picked by default.
 */
export function DetailsStep({
  copy,
  form,
  tiers,
  draft,
  onCurrencyChange,
  onChange,
}: {
  copy: PostalCopy;
  form: InquiryForm;
  tiers: PhotographyTier[];
  draft: LetterDraft;
  onCurrencyChange: (currency: Currency) => void;
  onChange: (patch: Partial<InquiryForm>) => void;
}) {
  const symbol = currencySymbol(form.currency);
  const budget = Number(form.budget) || 0;
  const range = BUDGET_RANGE[form.currency];
  const max = Math.max(range.max, ...tiers.map((tier) => tierPrice(tier, form.currency)));

  return (
    <>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div>
          <label htmlFor="inquiry-location" className={PAPER_LABEL}>
            {copy.step2.locationLabel}
          </label>
          <input
            id="inquiry-location"
            name="location"
            type="text"
            autoComplete="address-level2"
            enterKeyHint="next"
            value={form.location}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="Gdańsk"
            className={`mt-2 ${RECESSED_FIELD}`}
          />
          <KeyCapSocket
            role="group"
            aria-label={copy.step2.locationLabel}
            className="mt-3 flex flex-wrap justify-start gap-1.5 p-1.5"
          >
            {getNearbyCities(copy).map((city) => {
              const active = form.location === city;
              return (
                <KeyCapButton
                  key={city}
                  withSocket={false}
                  size="auto"
                  active={active}
                  aria-pressed={active}
                  onClick={() => onChange({ location: city })}
                  className="h-8"
                  innerClassName="gap-1.5 px-2.5 text-xs"
                >
                  <KeyCapLed on={active} />
                  {city}
                </KeyCapButton>
              );
            })}
          </KeyCapSocket>
        </div>

        <div>
          <label htmlFor="date" className={PAPER_LABEL}>
            {copy.step2.dateLabel}
          </label>
          <div className="mt-2">
            <DatePickerInput
              hideLabel
              value={form.date}
              onChange={(val) => onChange({ date: val })}
              groupClassName={RECESSED_GROUP}
            />
          </div>
          <p className={PAPER_HINT}>{copy.step2.dateFlexible}</p>
        </div>
      </div>

      <fieldset className="space-y-6 border-t border-black/10 dark:border-white/10 pt-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <legend className="font-sato text-2xl font-semibold text-neutral-900 dark:text-white">{copy.step2.budgetTitle}</legend>
          <CurrencyKeyToggle currency={form.currency} onChange={onCurrencyChange} />
        </div>

        <div className="flex flex-col gap-2.5">
          <span id="budget-tiers-label" className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {copy.step2.packageTiers}
          </span>
          <KeyCapSocket
            role="group"
            aria-labelledby="budget-tiers-label"
            className="grid w-full auto-rows-[minmax(3rem,1fr)] grid-cols-1 items-stretch justify-items-stretch gap-1.5 p-1.5 sm:grid-cols-2"
          >
            {tiers.map((tier) => {
              const price = tierPrice(tier, form.currency);
              const active = budget === price;
              return (
                <KeyCapButton
                  key={tier.id}
                  withSocket={false}
                  size="auto"
                  active={active}
                  aria-pressed={active}
                  onClick={() => onChange({ budget: String(price) })}
                  className="h-auto w-full self-stretch"
                  innerClassName="justify-between gap-3 px-3.5 py-3 text-sm"
                >
                  <span className="flex items-center gap-2 text-left font-semibold">
                    <KeyCapLed on={active} />
                    {tier.title}
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums">
                    {price} {symbol}
                  </span>
                </KeyCapButton>
              );
            })}
          </KeyCapSocket>
        </div>

        <KeyCapSlider
          label={<span className="text-neutral-700 dark:text-neutral-300">{copy.step3.budgetLabel}</span>}
          inputLabel={copy.step2.budgetTitle}
          unit={symbol}
          icon={<Wallet className="size-4 text-neutral-500" />}
          min={range.min}
          max={max}
          step={range.step}
          value={budget}
          onValueChange={(value) => onChange({ budget: String(value) })}
          format={(value) => `${value} ${symbol}`}
        />

        <KeyCapSocket className="flex w-full items-end justify-end gap-4 rounded-2xl px-5 py-4">
          <output>
            <ShinyText variant="gold" speed={2.6} className="text-4xl font-black tracking-tight tabular-nums">
              <AnimatedNumber value={budget} />
              <span className="ml-1 text-2xl font-bold">{symbol}</span>
            </ShinyText>
          </output>
        </KeyCapSocket>
      </fieldset>

      <fieldset className="border-t border-black/10 dark:border-white/10 pt-6">
        <legend className="font-sato text-2xl font-semibold text-neutral-900 dark:text-white">
          {copy.step2.questionsTitle}
        </legend>
        <p className={PAPER_HINT}>{copy.step2.questionsHint}</p>
        <div className="mt-4 space-y-4">
          <QuestionGroup
            id="questions-package"
            label={copy.step2.questionsPackage}
            options={draft.questionOptions.filter((o) => o.group === "package")}
            draft={draft}
          />
          <QuestionGroup
            id="questions-general"
            label={copy.step2.questionsGeneral}
            options={draft.questionOptions.filter((o) => o.group === "general")}
            draft={draft}
          />
          <OwnQuestion copy={copy} draft={draft} />
        </div>
      </fieldset>
    </>
  );
}

/** One bank of question keys; each key adds its question to the letter or takes it out. */
function QuestionGroup({
  id,
  label,
  options,
  draft,
}: {
  id: string;
  label: string;
  options: QuestionOption[];
  draft: LetterDraft;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <span id={id} className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      <KeyCapSocket
        role="group"
        aria-labelledby={id}
        className="grid w-full grid-cols-1 items-stretch gap-1.5 p-1.5 sm:grid-cols-2"
      >
        {options.map((option) => {
          const active = draft.isPicked(option.id);
          return (
            <KeyCapButton
              key={option.id}
              withSocket={false}
              size="auto"
              active={active}
              aria-pressed={active}
              onClick={() => draft.toggleQuestion(option.id)}
              className="h-auto w-full self-stretch"
              innerClassName="justify-start gap-2.5 px-3.5 py-3 text-left text-sm normal-case tracking-normal font-medium"
            >
              <KeyCapLed on={active} />
              <span className="min-w-0">{option.text}</span>
            </KeyCapButton>
          );
        })}
      </KeyCapSocket>
    </div>
  );
}

/**
 * The sender's own question: typed into a recessed field and added with the key (or Enter).
 * Each one shows below as a lit key, like a picked question; pressing it takes it out again.
 */
function OwnQuestion({ copy, draft }: { copy: PostalCopy; draft: LetterDraft }) {
  const [text, setText] = useState("");
  const own = draft.questionOptions.filter((o) => o.group === "custom");
  const add = () => {
    if (draft.addCustomQuestion(text)) setText("");
  };

  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor="inquiry-own-question" className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        {copy.step2.questionsOwn}
      </label>
      <div className="flex items-stretch gap-2">
        <input
          id="inquiry-own-question"
          type="text"
          enterKeyHint="done"
          maxLength={300}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter adds the question here instead of submitting the form
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={copy.step2.questionsOwnPlaceholder}
          className={`min-w-0 flex-1 ${RECESSED_FIELD}`}
        />
        <KeyCapButton
          size="auto"
          onClick={add}
          disabled={!text.trim()}
          className="h-12 shrink-0"
          innerClassName="gap-1.5 px-4 text-sm"
        >
          <Plus className="size-4" aria-hidden="true" />
          {copy.step2.questionsOwnAdd}
        </KeyCapButton>
      </div>
      {own.length > 0 && (
        <KeyCapSocket
          role="group"
          aria-label={copy.step2.questionsOwn}
          className="grid w-full grid-cols-1 items-stretch gap-1.5 p-1.5 sm:grid-cols-2"
        >
          {own.map((option) => (
            <KeyCapButton
              key={option.id}
              withSocket={false}
              size="auto"
              active
              aria-pressed
              onClick={() => draft.toggleQuestion(option.id)}
              className="h-auto w-full self-stretch"
              innerClassName="justify-start gap-2.5 px-3.5 py-3 text-left text-sm normal-case tracking-normal font-medium"
            >
              <KeyCapLed on />
              <span className="min-w-0 break-words">{option.text}</span>
            </KeyCapButton>
          ))}
        </KeyCapSocket>
      )}
    </div>
  );
}
