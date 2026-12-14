import { Languages, X } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { translations } from "@/lib/translations";
import { track } from "@/lib/analytics";

/**
 * Thin, dismissible bar offering the other site language when the first-visit language was a
 * guess (see detectLanguage). Written in the suggested language so a visitor who can't read the
 * current one still understands it. Hidden for good once the visitor switches or dismisses.
 */
export function LanguageBar() {
  const { suggestedLanguage, setLanguage, dismissSuggestion } = useLanguage();
  if (!suggestedLanguage) return null;

  const copy = translations[suggestedLanguage].languageBar;

  return (
    <div
      lang={suggestedLanguage}
      role="region"
      aria-label={copy.message}
      className="w-full bg-neutral-900/95 dark:bg-neutral-950/95 border-b border-white/10 text-neutral-200 text-xs px-4 py-2 backdrop-blur-xl"
    >
      <div className="container mx-auto flex items-center justify-between gap-3 max-w-7xl">
        <div className="flex items-center gap-2 min-w-0">
          <Languages className="w-3.5 h-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
          <p className="font-medium truncate">{copy.message}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              track("language-bar", { action: "switch", to: suggestedLanguage });
              setLanguage(suggestedLanguage);
            }}
            className="rounded-md bg-white px-2.5 py-1 font-semibold text-neutral-900 hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            {copy.switch}
          </button>
          <button
            type="button"
            onClick={() => {
              track("language-bar", { action: "dismiss", to: suggestedLanguage });
              dismissSuggestion();
            }}
            aria-label={copy.dismiss}
            className="p-1.5 rounded-md text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
