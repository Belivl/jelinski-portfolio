import { PAPER_ERROR, PAPER_LABEL, RECESSED_FIELD } from "./paper";
import type { InquiryForm, PostalCopy } from "./inquiry";

export type SenderErrors = { name?: boolean; email?: boolean };

/** Step 3: who the letter is from. Errors appear after a Continue attempt and clear as they are fixed. */
export function SenderStep({
  copy,
  form,
  errors,
  onChange,
}: {
  copy: PostalCopy;
  form: InquiryForm;
  errors: SenderErrors;
  onChange: (patch: Partial<InquiryForm>) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div>
        <label htmlFor="sender-name" className={PAPER_LABEL}>
          {copy.step3.nameLabel} <span aria-hidden="true">*</span>
        </label>
        <input
          id="sender-name"
          name="name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          enterKeyHint="next"
          value={form.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={copy.step3.namePlaceholder}
          aria-invalid={errors.name || undefined}
          aria-describedby={errors.name ? "sender-name-error" : undefined}
          className={`mt-2 ${RECESSED_FIELD}`}
        />
        {errors.name && (
          <p id="sender-name-error" className={PAPER_ERROR}>
            {copy.step3.nameError}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="sender-email" className={PAPER_LABEL}>
          {copy.step3.emailLabel} <span aria-hidden="true">*</span>
        </label>
        <input
          id="sender-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
          value={form.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder={copy.step3.emailPlaceholder}
          aria-invalid={errors.email || undefined}
          aria-describedby={errors.email ? "sender-email-error" : undefined}
          className={`mt-2 ${RECESSED_FIELD}`}
        />
        {errors.email && (
          <p id="sender-email-error" className={PAPER_ERROR}>
            {copy.step3.emailError}
          </p>
        )}
      </div>
    </div>
  );
}
