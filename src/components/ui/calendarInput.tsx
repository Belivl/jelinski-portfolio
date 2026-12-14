"use client";

import { cn } from "@/lib/utils";

import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { enUS, pl } from "react-day-picker/locale";
import { useLanguage } from "@/lib/LanguageContext";

/** Calendar locale (month/weekday names, week start) and date-format locale per site language. */
const LOCALES = {
  en: { picker: enUS, format: "en-US" },
  pl: { picker: pl, format: "pl-PL" },
} as const;

function formatDate(date: Date | undefined, locale: string) {
  if (!date) {
    return "";
  }

  return date.toLocaleDateString(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function isValidDate(date: Date | undefined) {
  if (!date) {
    return false;
  }
  return !isNaN(date.getTime());
}

function getTomorrow() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}

export function DatePickerInput({
  value: externalValue,
  onChange: externalOnChange,
  hideLabel = false,
  groupClassName,
}: {
  value?: string;
  onChange?: (value: string) => void;
  hideLabel?: boolean;
  /** Restyle the field (e.g. for light paper backgrounds). */
  groupClassName?: string;
}) {
  const { t, language } = useLanguage();
  const locale = LOCALES[language];
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(() => {
    const parsed = externalValue ? new Date(externalValue) : undefined;
    return isValidDate(parsed) ? parsed : getTomorrow();
  });
  const [month, setMonth] = React.useState<Date | undefined>(date);
  const [value, setValue] = React.useState(externalValue || formatDate(date, locale.format));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return (
    <Field className="mx-auto w-full gap-1">
      {!hideLabel && (
        <FieldLabel htmlFor="date">{t.contact.inquiry.form.date}</FieldLabel>
      )}
      <InputGroup className={cn("h-10 rounded-md bg-neutral-950 border-neutral-800", groupClassName)}>
        <InputGroupInput
          id="date"
          value={value}
          placeholder={formatDate(getTomorrow(), locale.format)}
          onChange={(e) => {
            const date = new Date(e.target.value);
            const newValue = e.target.value;
            setValue(newValue);
            externalOnChange?.(newValue);
            if (isValidDate(date)) {
              setDate(date);
              setMonth(date);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <InputGroupButton
                id="date-picker"
                variant="ghost"
                size="icon-xs"
                aria-label={t.contact.inquiry.form.pickDate}
              >
                <CalendarIcon />
              </InputGroupButton>
            </PopoverTrigger>
            <PopoverContent
              className="w-auto overflow-hidden p-0"
              align="end"
              alignOffset={-8}
              sideOffset={10}
            >
              <Calendar
                mode="single"
                locale={locale.picker}
                selected={date}
                month={month}
                onMonthChange={setMonth}
                onSelect={(date) => {
                  setDate(date);
                  const formattedDate = formatDate(date, locale.format);
                  setValue(formattedDate);
                  externalOnChange?.(formattedDate);
                  setOpen(false);
                }}
                disabled={{ before: today }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
