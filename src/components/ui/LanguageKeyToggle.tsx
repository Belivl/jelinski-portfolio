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
}

export function LanguageKeyToggle({
  language,
  onChange,
  className,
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
      className={cn("h-10 gap-1", className)}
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
                className="w-9 h-8"
                onClick={() => {
                  if (!isActive) onChange(opt.code);
                }}
                aria-pressed={isActive}
                aria-label={`Switch to ${opt.label}`}
              >
                <span className=" font-bold text-[11px]">{opt.label}</span>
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
