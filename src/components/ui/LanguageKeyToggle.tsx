import { useLanguage } from "@/lib/LanguageContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";

interface LanguageKeyToggleProps {
  language: "en" | "pl";
  onChange: (lang: "en" | "pl") => void;
  className?: string;
  /** Bigger touch-friendly keys below the sm breakpoint */
  mobileLarge?: boolean;
}

export function LanguageKeyToggle({
  language,
  onChange,
  className,
  mobileLarge,
}: LanguageKeyToggleProps) {
  const { t } = useLanguage();

  const options: Array<{ code: "pl" | "en"; label: string; tooltip: string }> = [
    { code: "pl", label: "PL", tooltip: t.tooltips.pl },
    { code: "en", label: "EN", tooltip: t.tooltips.en },
  ];

  return (
    <KeyCapSocket
      role="group"
      aria-label="Language selection"
      className={cn("h-10 gap-1", mobileLarge && "h-13 gap-1.5 sm:h-10 sm:gap-1", className)}
    >
      {options.map((opt) => {
        const isActive = language === opt.code;

        return (
          <Tooltip key={opt.code}>
            <TooltipTrigger asChild>
              <KeyCapButton
                variant={isActive ? "active" : "dark"}
                active={isActive}
                withSocket={false}
                size="auto"
                className={cn("w-9 h-8", mobileLarge && "w-12 h-11 sm:w-9 sm:h-8")}
                onClick={() => {
                  if (!isActive) onChange(opt.code);
                }}
                aria-pressed={isActive}
                aria-label={`Switch to ${opt.label}`}
              >
                <span className={cn("font-bold text-[11px]", mobileLarge && "text-sm sm:text-[11px]")}>{opt.label}</span>
              </KeyCapButton>
            </TooltipTrigger>
            <TooltipContent side="top">
              <p>{opt.tooltip}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </KeyCapSocket>
  );
}
