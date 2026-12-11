import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export interface CoverKeyTab {
  id: string;
  label: string;
  /** Small cover shown on the key (grayscale until hovered or chosen). */
  image?: string;
  /** Icon shown on the key instead of a cover image. */
  icon?: LucideIcon;
}

/**
 * A bank of keys for switching between views or filters, each with a little cover image.
 * The chosen key stays pressed. `size="lg"` for primary tabs, `"md"` for secondary filters.
 */
export function CoverKeyTabs({
  items,
  value,
  onChange,
  size = "lg",
  label,
  className,
}: {
  items: CoverKeyTab[];
  value: string;
  onChange: (id: string) => void;
  size?: "lg" | "md";
  /** Accessible name for the group. */
  label: string;
  className?: string;
}) {
  const lg = size === "lg";
  return (
    <KeyCapSocket
      role="group"
      aria-label={label}
      className={cn(
        "w-full gap-1.5 p-1.5",
        lg ? "grid grid-cols-2 sm:grid-cols-4" : "flex flex-wrap justify-center sm:inline-flex sm:w-auto",
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <KeyCapButton
            key={item.id}
            withSocket={false}
            size="auto"
            active={active}
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={cn(lg ? "h-14 w-full" : "h-10")}
            innerClassName={cn(
              "justify-start normal-case tracking-normal font-semibold",
              lg ? "gap-3 px-2 text-sm" : "gap-2 px-6  text-xs",
            )}
          >
            {item.icon && !item.image && (
              <item.icon
                aria-hidden="true"
                className={cn(
                  "shrink-0 transition-opacity duration-200",
                  lg ? "size-5" : "size-4",
                  active ? "opacity-100" : "opacity-60 group-hover:opacity-100",
                )}
              />
            )}
            {item.image && (
              <span
                className={cn(
                  "relative shrink-0 overflow-hidden rounded-[5px] border border-black/60",
                  lg ? "size-10" : "size-7",
                )}
              >
                <SmartImage
                  src={item.image}
                  alt=""
                  sizes={lg ? "40px" : "28px"}
                  transformation={[{ width: lg ? 96 : 64, quality: 70 }]}
                  showAltOnHover={false}
                  className={cn(
                    "absolute h-full w-full object-cover transition-[filter,opacity] duration-200",
                    active ? "grayscale-0 opacity-100" : "grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100",
                  )}
                />
              </span>
            )}
            <span className="truncate">{item.label}</span>
          </KeyCapButton>
        );
      })}
    </KeyCapSocket>
  );
}
