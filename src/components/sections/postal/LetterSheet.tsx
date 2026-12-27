import { Trash2 } from "lucide-react";
import { SopotPierSketch, GdanskCraneSketch, RealSopotPostageStamp } from "@/components/ui/LetterSketches";
import type { LetterDraft } from "./useLetterDraft";
import { currencySymbol, type InquiryForm, type LetterContent, type PostalCopy } from "./inquiry";

/** A textarea that grows with its content, styled to disappear into the letter paper. */
function AutoGrowTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const fit = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };
  return (
    <textarea
      {...props}
      ref={(el) => {
        if (el) fit(el);
      }}
      onChange={(e) => {
        props.onChange?.(e);
        fit(e.target);
      }}
    />
  );
}

/** Letterhead: editable salutation, the city sketch and a postmarked stamp, then the intro. */
export function LetterTop({ copy, draft, location, date }: { copy: PostalCopy; draft: LetterDraft; location: string; date: string }) {
  const loc = location.toLowerCase();
  const isGdansk = loc.includes("gdańsk") || loc.includes("gdansk");
  return (
    // Phones stack salutation, art, intro. From sm the art takes the top-right corner and the
    // salutation and intro share a narrower column beside it, so the intro starts right under the
    // salutation instead of below the art. The last, flexible row takes up any height the art has
    // beyond the text, so it never pushes the intro down.
    <div className="grid grid-cols-1 gap-y-3 [grid-template-areas:'hello'_'art'_'intro'] sm:grid-cols-[minmax(0,1fr)_auto] sm:grid-rows-[auto_auto_1fr] sm:gap-x-6 sm:gap-y-2 sm:[grid-template-areas:'hello_art'_'intro_art'_'._art']">
      <div className="[grid-area:hello] pt-1 sm:pt-3 min-w-0">
        <input
          type="text"
          value={draft.salutation}
          onChange={(e) => draft.setSalutation(e.target.value)}
          aria-label={copy.letter.salutationAria}
          className="w-full bg-transparent border-b border-transparent hover:border-neutral-400 focus:border-neutral-800 text-neutral-900 font-editorial font-semibold text-2xl sm:text-3xl lg:text-4xl focus:outline-none transition-colors py-0.5 tracking-tight"
        />
      </div>
      <div className="[grid-area:art] flex items-start justify-end gap-2 sm:gap-4 self-end sm:self-start">
        <div className="w-28 sm:w-40 md:w-48 opacity-85 shrink-0 pt-1">
          {isGdansk ? <GdanskCraneSketch className="w-full" /> : <SopotPierSketch className="w-full" />}
        </div>
        <div className="shrink-0 -mt-1 sm:-mt-2">
          <RealSopotPostageStamp city={isGdansk ? "GDAŃSK" : "SOPOT"} date={date.trim() || "14.08.2027"} price="4,50 zł" />
        </div>
      </div>
      <div className="[grid-area:intro] min-w-0">
        <AutoGrowTextarea
          value={draft.intro}
          onChange={(e) => draft.setIntro(e.target.value)}
          rows={2}
          aria-label={copy.letter.introAria}
          className="w-full bg-transparent border border-transparent hover:border-neutral-400 focus:border-neutral-800 text-neutral-800 font-editorial text-lg sm:text-[19px] leading-relaxed focus:outline-none transition-colors resize-none p-1 rounded-sm overflow-hidden block"
        />
      </div>
    </div>
  );
}

function DetailLine({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-baseline gap-2">
      <span className="text-neutral-500 select-none">•</span>
      <span className="font-semibold text-neutral-900">{label}</span>
      <span>{children}</span>
    </li>
  );
}

/** The shoot details (from the form) and the editable list of questions. */
export function LetterBody({
  copy,
  draft,
  letter,
  form,
}: {
  copy: PostalCopy;
  draft: LetterDraft;
  letter: LetterContent;
  form: InquiryForm;
}) {
  const L = copy.letter;
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <span className="stationery-highlight font-editorial italic font-semibold text-lg sm:text-xl text-neutral-900">
          {L.detailsHeader}
        </span>
        <ul className="space-y-2 font-editorial text-base sm:text-[17px] text-neutral-800 pl-1">
          <DetailLine label={L.place}>{letter.location}, Poland</DetailLine>
          <DetailLine label={L.proposedDate}>{letter.date}</DetailLine>
          <DetailLine label={L.typeOfEvent}>{letter.tierTitle}</DetailLine>
          <DetailLine label={L.estimatedDuration}>{letter.tierDuration}</DetailLine>
          {form.hasBudget && (
            <DetailLine label={L.estimatedBudget}>
              około {form.budget} {currencySymbol(form.currency)}
            </DetailLine>
          )}
          {form.details.trim() && (
            <li className="flex items-baseline gap-2 pt-1">
              <span className="text-neutral-500 select-none">•</span>
              <div>
                <span className="font-semibold text-neutral-900">{L.visionNotes} </span>
                <span className="italic">"{form.details.trim()}"</span>
              </div>
            </li>
          )}
        </ul>
      </div>

      <div className="space-y-3 pt-1">
        {draft.questions.length > 0 && (
          <span className="stationery-highlight font-editorial italic font-semibold text-lg sm:text-xl text-neutral-900">
            {L.questionsHeader}
          </span>
        )}
        <ul className="space-y-1.5 font-editorial text-base sm:text-[17px] text-neutral-800 pl-1">
          {draft.questions.map((q, idx) => (
            <li key={idx} className="group relative flex items-start gap-2.5">
              <span className="text-neutral-500 font-bold select-none leading-relaxed">•</span>
              <input
                type="text"
                value={q}
                onChange={(e) => draft.editQuestion(idx, e.target.value)}
                aria-label={`Question ${idx + 1}`}
                className="flex-1 bg-transparent border-b border-transparent hover:border-neutral-400 focus:border-neutral-800 text-neutral-800 focus:outline-none transition-colors py-0.5 text-base sm:text-[17px] font-editorial"
              />
              <button
                type="button"
                onClick={() => draft.removeQuestion(idx)}
                title={L.removeQuestion}
                aria-label={L.removeQuestion}
                className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-red-700 text-neutral-400 p-1 transition-opacity cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Editable closing paragraph, thanks, sign-off and the sender's "handwritten" signature. */
export function LetterClosing({ copy, draft, clientName }: { copy: PostalCopy; draft: LetterDraft; clientName: string }) {
  return (
    <div className="space-y-6">
      <div className="font-editorial text-base sm:text-[17px] text-neutral-700 leading-relaxed space-y-2">
        <AutoGrowTextarea
          value={draft.closing}
          onPointerDownCapture={(e) => e.stopPropagation()}
          onChange={(e) => draft.setClosing(e.target.value)}
          rows={1}
          aria-label={copy.letter.closingAria}
          className="w-full bg-transparent border border-transparent hover:border-neutral-400 focus:border-neutral-800 text-neutral-700 focus:outline-none transition-colors resize-none py-0.5 px-1 rounded-sm overflow-hidden block"
        />
        <p className="font-medium text-neutral-900">{copy.letter.thanks}</p>
      </div>
      <div className="pt-4 border-t border-[#e2d8c3] flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div className="space-y-1">
          <span className="font-editorial text-base sm:text-lg text-neutral-800 block">{copy.letter.signoff}</span>
          <div
            className="font-handwriting text-3xl sm:text-4xl text-[#92400e] tracking-wide transform -rotate-2 select-text pt-0.5"
            style={{ textShadow: "0.5px 0.5px 1px rgba(146, 64, 14, 0.2)" }}
          >
            {clientName}
          </div>
        </div>
      </div>
    </div>
  );
}
