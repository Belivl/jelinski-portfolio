import { useLanguage } from "@/lib/LanguageContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";

export type Currency = "PLN" | "EUR";

interface CurrencyKeyToggleProps {
  currency: Currency;
  onChange: (currency: Currency) => void;
  className?: string;
}

export function CurrencyKeyToggle({
  currency,
  onChange,
  className,
}: CurrencyKeyToggleProps) {
  const { t } = useLanguage();

  const options: Array<{ code: Currency; symbol: string; tooltip: string }> = [
    { code: "PLN", symbol: "zł", tooltip: t.pricing.currencyNames.PLN },
    { code: "EUR", symbol: "€", tooltip: t.pricing.currencyNames.EUR },
  ];

  return (
    <KeyCapSocket
      role="group"
      aria-label={t.pricing.currency}
      className={cn("h-10 gap-1", className)}
    >
      {options.map((opt) => {
        const isActive = currency === opt.code;

        return (
          <Tooltip key={opt.code}>
            <TooltipTrigger asChild>
              <KeyCapButton
                variant={isActive ? "active" : "dark"}
                active={isActive}
                withSocket={false}
                size="auto"
                className="h-8 min-w-16"
                innerClassName="gap-1.5 px-2.5"
                onClick={() => {
                  if (!isActive) onChange(opt.code);
                }}
                aria-pressed={isActive}
                aria-label={opt.tooltip}
              >
                <span aria-hidden="true" className="font-bold text-sm leading-none">
                  {opt.symbol}
                </span>
                <span className="font-semibold text-[10px] leading-none tracking-wide opacity-70">
                  {opt.code}
                </span>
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
