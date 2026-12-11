import { AnimatePresence, motion } from "motion/react";
import { DollarSign } from "lucide-react";
import { DatePickerInput } from "@/components/ui/calendarInput";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { InputGroup, InputGroupInput, InputGroupTextarea } from "@/components/ui/input-group";
import { CURRENCIES, PROJECT_TYPES, projectTypeName, type InquiryCopy, type InquiryFields } from "./message";

/** Project type picker, contact fields, and an optional budget (slider, currency, manual value). */
export function InquiryForm({
  copy,
  fields,
  onChange,
}: {
  copy: InquiryCopy;
  fields: InquiryFields;
  onChange: (patch: Partial<InquiryFields>) => void;
}) {
  const onInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ [e.target.name]: e.target.value } as Partial<InquiryFields>);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <SectionHeader>{copy.title}</SectionHeader>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {PROJECT_TYPES.map((type) => {
            const isActive = fields.projectType === type.id;
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange({ projectType: type.id })}
                className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-200 group ${
                  isActive
                    ? "bg-neutral-100 border-neutral-100 text-black shadow-lg scale-[1.02]"
                    : "bg-card border-t-neutral-700 border-l-neutral-700 border-b-neutral-800 border-r-neutral-800 text-neutral-400 hover:border-amber-600 hover:bg-neutral-800"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive
                      ? "text-black"
                      : "text-neutral-500 group-hover:text-primary"
                  }`}
                />
                <span className="text-xs font-semibold">{projectTypeName(copy, type.id)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <Field className="gap-1">
            <FieldLabel htmlFor="name">{copy.form.fullName}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="name"
                name="name"
                autoComplete="name"
                placeholder={copy.form.placeholders.name}
                value={fields.name}
                onChange={onInput}
              />
            </InputGroup>
          </Field>

          <Field className="gap-1">
            <FieldLabel htmlFor="email">
              {copy.form.email || "Email"}
            </FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={
                  copy.form.placeholders.email || "example@mail.com"
                }
                value={fields.email}
                onChange={onInput}
              />
            </InputGroup>
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="w-full">
              <DatePickerInput
                value={fields.date}
                onChange={(value) => onChange({ date: value })}
              />
            </div>
            <Field className="w-full gap-1">
              <FieldLabel htmlFor="location">
                {copy.form.location}
              </FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="location"
                  name="location"
                  placeholder={copy.form.placeholders.location}
                  value={fields.location}
                  onChange={onInput}
                />
              </InputGroup>
            </Field>
          </div>
        </div>

        <Field className="gap-1">
          <FieldLabel htmlFor="details">{copy.form.details}</FieldLabel>
          <InputGroup>
            <InputGroupTextarea
              id="details"
              name="details"
              rows={3}
              spellCheck="false"
              placeholder={copy.form.placeholders.details}
              value={fields.details}
              onChange={onInput}
            />
          </InputGroup>
        </Field>
        {/* Budget Section */}
        <div className="space-y-4 p-4 rounded-md bg-input/30 border border-input hover:border-primary/50 transition-colors duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-500" />
              <Label htmlFor="budget-toggle" className="cursor-pointer">
                {copy.form.budget.toggle}
              </Label>
            </div>
            <button
              id="budget-toggle"
              type="button"
              role="switch"
              aria-checked={fields.hasBudget}
              onClick={() => onChange({ hasBudget: !fields.hasBudget })}
              className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none ${
                fields.hasBudget ? "bg-primary" : "bg-zinc-700"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ${
                  fields.hasBudget ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <AnimatePresence>
            {fields.hasBudget && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div className="pt-2 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      {copy.form.budget.range}
                    </span>
                    <span className="text-sm font-bold text-white underline decoration-primary/50 underline-offset-4">
                      {fields.budget}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="100"
                    max="4000"
                    step="100"
                    value={fields.budget}
                    onChange={(e) => onChange({ budget: e.target.value })}
                    aria-label={copy.form.budget.range}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-primary"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex gap-1 flex-1">
                      {CURRENCIES.map((curr) => (
                        <button
                          key={curr.id}
                          type="button"
                        onClick={() => onChange({ currency: curr.id })}
                          className={`flex-1 h-8 text-[10px] font-bold rounded-md border transition-all duration-200 ${
                            fields.currency === curr.id
                              ? "bg-white border-white text-black"
                              : "bg-zinc-900/50 border-white/5 text-gray-400 hover:border-white/20"
                          }`}
                        >
                          {curr.id}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 flex-1">
                      <FieldTitle className="text-[10px] text-gray-500 shrink-0">
                        {copy.form.budget.manual}
                      </FieldTitle>
                      <InputGroup className="h-7">
                        <InputGroupInput
                          name="budget"
                          value={fields.budget}
                          onChange={onInput}
                          className="text-xs py-0 px-2"
                        />
                      </InputGroup>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
