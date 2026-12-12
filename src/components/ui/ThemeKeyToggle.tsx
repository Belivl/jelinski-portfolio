import { useTheme } from "@/lib/ThemeContext";
import { useLanguage } from "@/lib/LanguageContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Sun, Moon } from "lucide-react";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";

interface ThemeKeyToggleProps {
  className?: string;
  /** Bigger touch-friendly key below the sm breakpoint */
  mobileLarge?: boolean;
}

export function ThemeKeyToggle({ className, mobileLarge }: ThemeKeyToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <KeyCapButton
          size="icon-sm"
          className={cn(mobileLarge && "size-11 sm:size-7")}
          socketClassName={cn("h-10 w-10", mobileLarge && "size-13 sm:size-10", className)}
          onClick={toggleTheme}
          aria-label={t.tooltips.theme}
        >
          {isDark ? (
            <Sun className={cn("w-4 h-4 transition-transform duration-200 group-hover:rotate-45", mobileLarge && "size-5 sm:size-4")} />
          ) : (
            <Moon className={cn("w-4 h-4 transition-transform duration-200 group-hover:-rotate-12", mobileLarge && "size-5 sm:size-4")} />
          )}
        </KeyCapButton>
      </TooltipTrigger>
      <TooltipContent side="top">
        <p>{t.tooltips.theme}</p>
      </TooltipContent>
    </Tooltip>
  );
}
