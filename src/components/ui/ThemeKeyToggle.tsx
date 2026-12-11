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
}

export function ThemeKeyToggle({ className }: ThemeKeyToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const isDark = theme === "dark";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <KeyCapButton
          size="icon-sm"
          socketClassName={cn("h-10 w-10", className)}
          onClick={toggleTheme}
          aria-label={t.tooltips.theme}
        >
          {isDark ? (
            <Sun className="w-4 h-4 transition-transform duration-200 group-hover:rotate-45" />
          ) : (
            <Moon className="w-4 h-4 transition-transform duration-200 group-hover:-rotate-12" />
          )}
        </KeyCapButton>
      </TooltipTrigger>
      <TooltipContent side="top">
        <p>{t.tooltips.theme}</p>
      </TooltipContent>
    </Tooltip>
  );
}
