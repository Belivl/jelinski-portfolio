import { motion, useReducedMotion } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import KeyCapButton, { KeyCapSocket } from "@/components/ui/KeyCapButton";
import { KeyCapDisclosure } from "@/components/ui/KeyCapDisclosure";
import { cn } from "@/lib/utils";
import { LiquidMetal } from "@paper-design/shaders-react";

interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  description: string;
  place?: string;
  logo?: string;
  website?: string;
  projectLink?: string;
}

function normalizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function AboutTimeline() {
  const { t } = useLanguage();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const experiences = (t.about.experiences ?? []) as ExperienceItem[];

  return (
    <section
      className="max-w-4xl mx-auto my-24 cursor-default"
      aria-labelledby="experience-heading"
    >
      <h2
        id="experience-heading"
        className="pb-12 text-3xl sm:text-5xl font-bold text-neutral-900 dark:text-white text-center mx-auto text-balance"
      >
        {t.about.experience}
      </h2>

      <div className="space-y-3.5">
        {experiences.map((exp, index) => {
          const open = expandedIndex === index;
          return (
            <motion.div
              key={`${exp.company}-${exp.period}-${index}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: prefersReducedMotion ? 0 : index * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              viewport={{ once: true }}
            >
              <KeyCapDisclosure
                open={open}
                onToggle={() => setExpandedIndex(open ? null : index)}
                faceClassName={cn(
                  "relative overflow-hidden gap-3 sm:gap-4 py-3.5 pr-3.5 sm:py-4 sm:pr-5",
                  exp.logo ? "pl-[6.75rem] sm:pl-[7.75rem]" : "pl-3.5 sm:pl-5",
                )}
                header={<ExperienceHeader exp={exp} open={open} />}
                trailing={
                  <span
                    className={cn(
                      "hidden sm:inline-block text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-[5px] border transition-colors bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10",
                      open
                        ? "text-amber-400/90"
                        : "text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300",
                    )}
                  >
                    {exp.period}
                  </span>
                }
                drawerClassName="space-y-4"
              >
                <ExperienceDetails exp={exp} />
              </KeyCapDisclosure>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}


const STICKER_EDGE =
  "drop-shadow(2.5px 0 0 #fff) drop-shadow(-2.5px 0 0 #fff) drop-shadow(0 2.5px 0 #fff) drop-shadow(0 -2.5px 0 #fff) drop-shadow(0 4px 6px rgba(0,0,0,0.45))";

const STICKER_TILT = -8;

const LOGO_STICKERS: Record<
  string,
  { metal?: boolean; backing?: boolean; iconOnly?: boolean }
> = {
  "/jelinskiphoto.svg": { metal: false },
  "https://fasttony.com/wp-content/uploads/2024/08/fasttony-og.svg": {
    iconOnly: true,
  },
  "https://balticsail.pl/wp-content/uploads/2024/01/bsg_logo.svg": {
    backing: true,
  },
};

function LogoSticker({ src, open }: { src: string; open: boolean }) {
  const look = LOGO_STICKERS[src] ?? {};
  const reducedMotion = useReducedMotion();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute left-5 sm:left-6 size-[3.9rem] sm:size-[4.4rem] transition-[top,translate,rotate] duration-300 ease-out motion-reduce:transition-none",
        open
          ? "-top-4"
          : "top-[calc(100%-2.9rem)] sm:top-[calc(100%-3.4rem)] group-hover:-translate-y-3",
      )}
      style={open ? undefined : { rotate: `${STICKER_TILT}deg` }}
    >
      {look.metal ? (
        <span className="block size-full p-1" style={{ filter: STICKER_EDGE }}>
          <LiquidMetal
            image={src}
            className="size-full"
            fit="contain"
            scale={1}
            colorBack="#00000000"
            colorTint="#d4a64a"
            repetition={2}
            softness={1}
            shiftRed={0.3}
            shiftBlue={0.3}
            distortion={0.07}
            contour={0.1}
            angle={70}
            speed={reducedMotion ? 0 : 0.6}
            maxPixelCount={160 * 160 * 4}
          />
        </span>
      ) : (
        <span
          className={cn(
            "flex size-full items-center justify-center",
            look.backing && "rounded-full bg-[#121212] p-[3px]",
          )}
          style={{ filter: look.backing ? STICKER_EDGE : undefined }}
        >
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            className={cn(
              "size-full",
              look.iconOnly ? "object-cover object-left" : "object-contain",
            )}
            style={{ filter: look.backing ? undefined : STICKER_EDGE }}
          />
        </span>
      )}
    </span>
  );
}

function ExperienceHeader({
  exp,
  open,
}: {
  exp: ExperienceItem;
  open: boolean;
}) {
  return (
    <>
      {exp.logo && <LogoSticker src={exp.logo} open={open} />}
      <div className="min-w-0">
        <p className="text-xs sm:text-sm text-neutral-500 truncate">
          {exp.company}
        </p>
        <h3
          className={cn(
            "font-bold text-sm sm:text-base md:text-lg tracking-tight leading-snug transition-colors",
            open
              ? "text-neutral-600 dark:text-neutral-400"
              : "text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-900 dark:group-hover:text-white",
          )}
        >
          {exp.role}
        </h3>
      </div>
    </>
  );
}

function ExperienceDetails({ exp }: { exp: ExperienceItem }) {
  const { t } = useLanguage();
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="sm:hidden text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-[5px] border bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10 text-amber-400/90">
          {exp.period}
        </span>
        {exp.place && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[5px] border bg-black/5 dark:bg-black/50 border-black/10 dark:border-white/10 text-neutral-600 dark:text-neutral-400">
            <MapPin className="w-3 h-3" aria-hidden="true" />
            {exp.place}
          </span>
        )}
      </div>

      <p className="text-sm sm:text-base text-neutral-700 dark:text-neutral-300 leading-relaxed max-w-3xl">
        {exp.description}
      </p>

      {(exp.website || exp.projectLink) && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <KeyCapSocket className="p-1">
            {exp.projectLink && (
              <KeyCapButton to={exp.projectLink} size="sm" withSocket={false}>
                <span className="flex items-center gap-2">
                  {t.about.projectView}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </KeyCapButton>
            )}
            {exp.website && (
              <KeyCapButton
                href={normalizeExternalUrl(exp.website)}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                withSocket={false}
              >
                <span className="flex items-center gap-2">
                  {t.about.officialWebsite}
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </KeyCapButton>
            )}
          </KeyCapSocket>
        </div>
      )}
    </>
  );
}
