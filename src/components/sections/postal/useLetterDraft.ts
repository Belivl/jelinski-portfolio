import { useMemo, useRef, useState } from "react";
import type { PhotographyOffer, PostalCopy } from "./inquiry";

export interface QuestionOption {
  /**
   * `<offer>:<index>` for package questions, `general:<index>` for the shared list (stable across
   * languages), `custom:<n>` for ones the sender wrote.
   */
  id: string;
  text: string;
  group: "package" | "general" | "custom";
}

/**
 * The editable parts of the letter. Each one shows its default until the sender edits it;
 * `reset` goes back to defaults. Questions start empty: the sender picks them in the details
 * step (from the chosen package's list and a general list), then may edit them on the letter.
 */
export function useLetterDraft(copy: PostalCopy, offer: PhotographyOffer, location: string) {
  const [salutation, setSalutation] = useState<string | null>(null);
  const [intro, setIntro] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  // Questions the sender wrote in the details step; picked while they exist, dropped when unpicked
  const [custom, setCustom] = useState<QuestionOption[]>([]);
  const nextCustomId = useRef(0);
  // Set once the sender edits the list on the letter itself
  const [questions, setQuestions] = useState<string[] | null>(null);

  const questionsMap = copy.letter.questions as Record<PhotographyOffer, readonly string[]>;
  const questionOptions = useMemo<QuestionOption[]>(
    () => [
      ...(questionsMap[offer] || questionsMap.portraits).map((text, i) => ({
        id: `${offer}:${i}`,
        text,
        group: "package" as const,
      })),
      ...copy.letter.generalQuestions.map((text, i) => ({ id: `general:${i}`, text, group: "general" as const })),
      ...custom,
    ],
    [questionsMap, copy.letter.generalQuestions, offer, custom],
  );

  // Picks from another package are kept but not shown, so they return if that package is chosen again
  const resolvedQuestions = useMemo(() => {
    if (questions) return questions;
    const byId = new Map(questionOptions.map((o) => [o.id, o.text]));
    return picked.flatMap((id) => byId.get(id) ?? []);
  }, [questions, picked, questionOptions]);

  const toggleQuestion = (id: string) => {
    const option = questionOptions.find((o) => o.id === id);
    if (!option) return;
    const on = !picked.includes(id);
    setPicked(on ? [...picked, id] : picked.filter((p) => p !== id));
    // A written question has no key to come back to once switched off
    if (!on && option.group === "custom") setCustom((prev) => prev.filter((c) => c.id !== id));
    // Keep letter edits: add or drop just this question
    if (questions)
      setQuestions(on ? [...questions, option.text] : questions.filter((q) => q !== option.text));
  };

  return {
    salutation: salutation ?? copy.letter.salutation,
    intro: intro ?? copy.letter.introTemplate.replace("{location}", location),
    closing: closing ?? copy.letter.closing,
    questions: resolvedQuestions,
    questionOptions,
    isPicked: (id: string) => picked.includes(id),
    toggleQuestion,
    /** Adds the sender's own question, picked, to the list and the letter. Returns false if blank. */
    addCustomQuestion: (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return false;
      const option: QuestionOption = { id: `custom:${nextCustomId.current++}`, text: trimmed, group: "custom" };
      setCustom((prev) => [...prev, option]);
      setPicked((prev) => [...prev, option.id]);
      if (questions) setQuestions([...questions, trimmed]);
      return true;
    },
    setSalutation,
    setIntro,
    setClosing,
    editQuestion: (index: number, value: string) =>
      setQuestions(resolvedQuestions.map((q, i) => (i === index ? value : q))),
    removeQuestion: (index: number) => {
      const removed = resolvedQuestions[index];
      setQuestions(resolvedQuestions.filter((_, i) => i !== index));
      // Unpick it too, so the details step stays in step with the letter
      const option = questionOptions.find((o) => o.text === removed);
      if (option) setPicked((prev) => prev.filter((p) => p !== option.id));
      if (option?.group === "custom") setCustom((prev) => prev.filter((c) => c.id !== option.id));
    },
    addQuestion: () => setQuestions([...resolvedQuestions, copy.letter.defaultNewQuestion]),
    reset: () => {
      setSalutation(null);
      setIntro(null);
      setClosing(null);
      setPicked([]);
      setCustom([]);
      setQuestions(null);
    },
  };
}

export type LetterDraft = ReturnType<typeof useLetterDraft>;
