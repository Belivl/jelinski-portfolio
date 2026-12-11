import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAboutLayout } from "./aboutLayoutContext";

/**
 * A section heading. In the console layout: an amber LED and a left-aligned title, the same
 * for every section. Elsewhere it renders `classic`, the section's original heading, untouched.
 */
export function SectionTitle({
  id,
  title,
  subtitle,
  classic,
  className,
}: {
  id?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  classic: ReactNode;
  className?: string;
}) {
  if (useAboutLayout() !== "console") return <>{classic}</>;
  return (
    <header className={cn("mb-8", className)}>
      <div className="flex items-center gap-3.5">
        <h2 id={id} className="font-sato text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>
      </div>
      {subtitle && <p className="mt-2 pl-6 text-[0.95rem] text-foreground/60">{subtitle}</p>}
    </header>
  );
}
