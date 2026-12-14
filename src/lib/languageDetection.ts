import type { Language } from "./translations";

const SUPPORTED: readonly Language[] = ["en", "pl"];

/** Languages whose speakers usually read Polish more easily than English. */
const POLISH_LEANING = new Set(["uk", "be", "ru", "cs", "sk"]);

export interface LanguageDetection {
  /** Language to show on first visit. */
  language: Language;
  /**
   * The other language to offer in the language bar, or null when the browser asked for a
   * supported language outright and the choice needs no second opinion.
   */
  suggest: Language | null;
}

/**
 * Pick the first supported language from the browser's ordered preference list
 * (e.g. ["uk", "pl", "en"] → pl). When none match, guess from location and language family:
 * visitors in Poland get Polish and are offered English; Slavic-language visitors elsewhere
 * get English and are offered Polish.
 */
export function detectLanguage(languages: readonly string[], timeZone: string | undefined): LanguageDetection {
  const primaries = languages.map((l) => l.toLowerCase().split("-")[0]);

  const match = primaries.find((l): l is Language => (SUPPORTED as readonly string[]).includes(l));
  if (match) return { language: match, suggest: null };

  if (timeZone === "Europe/Warsaw") return { language: "pl", suggest: "en" };
  if (primaries.some((l) => POLISH_LEANING.has(l))) return { language: "en", suggest: "pl" };
  return { language: "en", suggest: null };
}

/** detectLanguage() fed from the current browser. */
export function detectBrowserLanguage(): LanguageDetection {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  let timeZone: string | undefined;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  return detectLanguage(languages, timeZone);
}
