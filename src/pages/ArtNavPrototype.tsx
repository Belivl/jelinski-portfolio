// PROTOTYPE — throwaway, do not ship.
// Question: what should the /art section banners look like?
// Two variants on /dev/art-prototype, switchable via ?variant=B|C (floating bar or ←/→):
//   B = Editorial (full-bleed photos, serif display type, thin amber line)
//   C = Hybrid (same strips inside the site's keycap socket, Oswald type, amber LED)
// Both share the agreed mechanics: expanding strips, hover preview, rotated labels on narrow
// panels, stacked bands on mobile, sticky chip bar after scrolling past the banners.
// Section state lives in ?section= here; the real build will use /art/<slug> routes.
// Images/positions are hard-coded; the real build reads them from siteSettings.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Navbar } from "@/components/layout/Navbar";
import { SmartImage } from "@/components/ui/SmartImage";
import { CoverKeyTabs } from "@/components/gallery/CoverKeyTabs";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { ProjectList } from "@/components/sections/ProjectList";
import { AboutBelial } from "@/components/sections/AboutBelial";
import { DesignGallery, DESIGN_IMAGES } from "@/components/galleries/DesignGallery";
import { ArtGallery, ART_IMAGES } from "@/components/galleries/ArtGallery";
import { ThreeDGallery, THREED_IMAGES } from "@/components/galleries/ThreeDGallery";
import { PrototypeSwitcher } from "@/components/prototype/PrototypeSwitcher";
import { projects } from "@/data/projectData";
import { PROJECT_TABS, type ProjectTabId } from "@/data/categoryCovers";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";

type SectionId = ProjectTabId;
type Variant = "B" | "C";

const VARIANTS = [
  { key: "B", name: "Editorial" },
  { key: "C", name: "Hybrid" },
];

const SLUGS: Record<SectionId, string> = {
  projects: "projects",
  design: "design",
  art: "illustration",
  "3d": "3d",
};

// Focal points: placeholders until site settings supplies them.
const POSITIONS: Record<SectionId, string> = {
  projects: "center",
  design: "center",
  art: "center 30%",
  "3d": "center",
};

const LABELS: Record<SectionId, string> = {
  projects: "Projects",
  design: "Design",
  art: "Art",
  "3d": "3D",
};

// Draft copy, will move to translations.ts.
const TAGLINES: Record<"en" | "pl", Record<SectionId, string>> = {
  en: {
    projects: "Case studies, from brief to delivery",
    design: "Brand identities, posters & layouts",
    art: "Illustration & digital painting",
    "3d": "Renders, still lifes & scenes",
  },
  pl: {
    projects: "Studia przypadków, od briefu do realizacji",
    design: "Identyfikacje, plakaty i layouty",
    art: "Ilustracja i malarstwo cyfrowe",
    "3d": "Rendery, martwe natury i sceny",
  },
};

const COUNTS: Record<SectionId, number> = {
  projects: projects.length,
  design: DESIGN_IMAGES.length,
  art: ART_IMAGES.length,
  "3d": THREED_IMAGES.length,
};

function countLabel(id: SectionId, n: number, lang: string) {
  const isProject = id === "projects";
  if (lang === "pl") {
    const few = n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14);
    const forms = isProject ? ["projekt", "projekty", "projektów"] : ["praca", "prace", "prac"];
    return `${n} ${n === 1 ? forms[0] : few ? forms[1] : forms[2]}`;
  }
  return `${n} ${isProject ? (n === 1 ? "project" : "projects") : n === 1 ? "work" : "works"}`;
}

interface Item {
  id: SectionId;
  label: string;
  tagline: string;
  count: string;
  image: string;
  position: string;
}

function useIsDesktop() {
  const query = "(min-width: 768px)";
  const [is, setIs] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setIs(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return is;
}

function useHeaderHeight() {
  const [h, setH] = useState(64);
  useEffect(() => {
    const el = document.querySelector("header");
    if (!el) return;
    const ro = new ResizeObserver(() => setH(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return h;
}

// ---------------------------------------------------------------------------
// Shared strip mechanics (agreed in the design session, same for both variants)
// ---------------------------------------------------------------------------

interface PanelState {
  wide: boolean;
  active: boolean;
  desktop: boolean;
}

function StripRow({
  items,
  active,
  hovered,
  setHovered,
  onSelect,
  desktop,
  className,
  panelClassName,
  renderPanel,
}: {
  items: Item[];
  active: SectionId;
  hovered: SectionId | null;
  setHovered: (id: SectionId | null) => void;
  onSelect: (id: SectionId) => void;
  desktop: boolean;
  className?: string;
  panelClassName?: string;
  renderPanel: (item: Item, s: PanelState) => ReactNode;
}) {
  const wideId = desktop ? (hovered ?? active) : active;
  return (
    <nav
      aria-label="Art sections"
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "flex",
        desktop ? "h-[clamp(360px,55vh,560px)] flex-row" : "flex-col",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === active;
        const wide = item.id === wideId;
        return (
          <motion.button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelect(item.id)}
            onMouseEnter={() => desktop && setHovered(item.id)}
            onFocus={() => desktop && setHovered(item.id)}
            initial={false}
            animate={desktop ? { flexGrow: wide ? 5 : 1 } : { height: isActive ? 184 : 84 }}
            transition={{ type: "spring", stiffness: 240, damping: 32 }}
            style={desktop ? { flexBasis: 0, minWidth: 0 } : undefined}
            className={cn(
              "group relative overflow-hidden text-left outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset cursor-pointer",
              panelClassName,
            )}
          >
            {renderPanel(item, { wide, active: isActive, desktop })}
          </motion.button>
        );
      })}
    </nav>
  );
}

function BannerImage({ item, lit }: { item: Item; lit: boolean }) {
  return (
    <SmartImage
      src={item.image}
      alt=""
      priority
      showAltOnHover={false}
      sizes="(min-width: 768px) 70vw, 100vw"
      transformation={[{ width: 1600, quality: 80 }]}
      objectPosition={item.position}
      className={cn(
        "absolute object-cover transition-[filter,transform] duration-700 ease-out",
        lit ? "brightness-100 grayscale-0 scale-100" : "brightness-[0.5] grayscale-[70%] scale-105",
      )}
    />
  );
}

const fade = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.12 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

// ---------------------------------------------------------------------------
// Variant B: Editorial
// ---------------------------------------------------------------------------

function EditorialPanel({ item, s }: { item: Item; s: PanelState }) {
  const showDetail = s.desktop ? s.wide : s.active;
  return (
    <>
      <BannerImage item={item} lit={s.wide} />
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/25 to-black/10" />

      <AnimatePresence mode="popLayout" initial={false}>
        {showDetail ? (
          <motion.div
            key="detail"
            {...fade}
            className="absolute inset-x-0 bottom-0 p-5 md:p-10"
          >
            <p className="mb-2 font-cinematic text-[11px] md:text-xs uppercase tracking-[0.35em] text-white/70">
              {item.count}
            </p>
            <h2 className="font-editorial italic text-5xl md:text-7xl lg:text-8xl leading-[0.85] text-white whitespace-nowrap">
              {item.label}
            </h2>
            <p className="mt-3 max-w-sm text-sm md:text-base text-white/80">{item.tagline}</p>
          </motion.div>
        ) : s.desktop ? (
          <motion.div key="rail" {...fade} className="absolute inset-0 flex flex-col items-center justify-end pb-8">
            <span className="[writing-mode:vertical-rl] rotate-180 font-editorial italic text-3xl lg:text-4xl text-white/90 whitespace-nowrap">
              {item.label}
            </span>
          </motion.div>
        ) : (
          <motion.div key="band" {...fade} className="absolute inset-0 flex items-center px-5">
            <span className="font-editorial italic text-3xl text-white/90">{item.label}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.span
        aria-hidden
        initial={false}
        animate={{ scaleX: s.active ? 1 : 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-amber-400"
      />
    </>
  );
}

function EditorialChips({ items, active, onSelect, years, activeYear, onYear }: ChipProps) {
  return (
    <div className="border-b border-white/10 bg-neutral-950/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-1 sm:gap-6 px-4 py-2 overflow-x-auto">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelect(item.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 px-2 py-1.5 transition-colors",
                isActive ? "text-white" : "text-white/50 hover:text-white/85",
              )}
            >
              <span className="relative size-7 overflow-hidden">
                <SmartImage
                  src={item.image}
                  alt=""
                  showAltOnHover={false}
                  transformation={[{ width: 64, quality: 70 }]}
                  objectPosition={item.position}
                  className={cn("absolute object-cover", !isActive && "grayscale")}
                />
              </span>
              <span className="font-editorial italic text-xl leading-none">{item.label}</span>
              {isActive && (
                <motion.span layoutId="ed-chip-line" className="absolute inset-x-2 -bottom-2 h-[2px] bg-amber-400" />
              )}
            </button>
          );
        })}
      </div>
      {years.length > 0 && (
        <div className="flex justify-center gap-4 border-t border-white/5 px-4 py-1.5 overflow-x-auto">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              aria-current={y === activeYear ? "location" : undefined}
              onClick={() => onYear(y)}
              className={cn(
                "font-cinematic text-sm tabular-nums tracking-wider transition-colors",
                y === activeYear ? "text-amber-400" : "text-white/45 hover:text-white/80",
              )}
            >
              {y}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Variant C: Hybrid (keycap socket + amber LED)
// ---------------------------------------------------------------------------

function HybridPanel({ item, s }: { item: Item; s: PanelState }) {
  const showDetail = s.desktop ? s.wide : s.active;
  return (
    <>
      <BannerImage item={item} lit={s.wide} />
      <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />
      {/* bevel highlight like the keycaps */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-2px_6px_rgba(0,0,0,0.6)]" />
      {s.active && <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-amber-400/50" />}

      {/* LED */}
      <span
        aria-hidden
        className={cn(
          "absolute top-3 right-3 size-2 rounded-full transition-all duration-200",
          s.active
            ? "bg-amber-400 shadow-[0_0_8px_2px_rgba(245,158,11,0.7)]"
            : "bg-neutral-800 border border-white/10 shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)]",
        )}
      />

      <AnimatePresence mode="popLayout" initial={false}>
        {showDetail ? (
          <motion.div key="detail" {...fade} className="absolute inset-x-0 bottom-0 p-5 md:p-8">
            <span className="mb-3 inline-block rounded-md border border-white/10 bg-black/70 px-2 py-1 font-mono text-[11px] uppercase tabular-nums tracking-wider text-amber-400 shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
              {item.count}
            </span>
            <h2 className="font-cinematic text-5xl md:text-6xl lg:text-7xl font-bold uppercase leading-[0.9] tracking-tight text-white whitespace-nowrap">
              {item.label}
            </h2>
            <p className="mt-2 max-w-sm text-sm text-neutral-300">{item.tagline}</p>
          </motion.div>
        ) : s.desktop ? (
          <motion.div key="rail" {...fade} className="absolute inset-0 flex flex-col items-center justify-end pb-6">
            <span className="[writing-mode:vertical-rl] rotate-180 font-cinematic text-5xl lg:text-6xl xl:text-7xl font-bold uppercase leading-none tracking-tight text-neutral-100 whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              {item.label}
            </span>
          </motion.div>
        ) : (
          <motion.div key="band" {...fade} className="absolute inset-0 flex items-center px-5">
            <span className="font-cinematic text-2xl font-bold uppercase tracking-wide text-neutral-100">{item.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function HybridChips({ items, active, onSelect, years, activeYear, onYear }: ChipProps) {
  return (
    <div className="border-b border-white/10 bg-neutral-900/90 backdrop-blur-md py-2 px-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
      <CoverKeyTabs
        size="md"
        label="Art sections"
        items={items.map((i) => ({ id: i.id, label: i.label, image: i.image }))}
        value={active}
        onChange={(id) => onSelect(id as SectionId)}
      />
      {years.length > 0 && (
        <KeyCapSocket role="group" aria-label="Jump to year" className="gap-1.5 p-1.5 max-w-full overflow-x-auto">
          {years.map((y) => (
            <KeyCapButton
              key={y}
              withSocket={false}
              size="auto"
              active={y === activeYear}
              aria-current={y === activeYear ? "location" : undefined}
              onClick={() => onYear(y)}
              className="h-10"
              innerClassName={cn(
                "px-3 font-cinematic text-sm font-bold tabular-nums tracking-wide",
                y === activeYear && "text-amber-400",
              )}
            >
              {y}
            </KeyCapButton>
          ))}
        </KeyCapSocket>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface ChipProps {
  items: Item[];
  active: SectionId;
  onSelect: (id: SectionId) => void;
  years: string[];
  activeYear: string | null;
  onYear: (year: string) => void;
}

const isSection = (v: string | null): v is SectionId =>
  v === "projects" || v === "design" || v === "art" || v === "3d";

export function ArtNavPrototype() {
  const { t, language } = useLanguage();
  const [params, setParams] = useSearchParams();
  const variant: Variant = params.get("variant") === "B" ? "B" : "C";
  const sectionParam = params.get("section");
  const section: SectionId = isSection(sectionParam) ? sectionParam : "projects";

  const [hovered, setHovered] = useState<SectionId | null>(null);
  const [chipsVisible, setChipsVisible] = useState(false);
  const desktop = useIsDesktop();
  const headerH = useHeaderHeight();
  const bannerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [years, setYears] = useState<string[]>([]);
  const [activeYear, setActiveYear] = useState<string | null>(null);
  const chipBarH = years.length > 0 && !desktop ? 112 : 64;
  const timelineOffset = headerH + chipBarH + 16;

  // Timeline: read the year sections the gallery rendered (they mount after the section fade).
  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;
    const read = () => {
      const found = Array.from(root.querySelectorAll<HTMLElement>("[data-timeline-year]")).map(
        (el) => el.dataset.timelineYear!,
      );
      setYears((prev) => (prev.join() === found.join() ? prev : found));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  // Timeline: the active year is the last section whose top has passed the sticky bars.
  useEffect(() => {
    const onScroll = () => {
      const root = contentRef.current;
      if (!root) return;
      let current: string | null = null;
      root.querySelectorAll<HTMLElement>("[data-timeline-year]").forEach((el) => {
        if (el.getBoundingClientRect().top <= timelineOffset + 8) current = el.dataset.timelineYear!;
      });
      setActiveYear(current ?? years[0] ?? null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [years, timelineOffset]);

  const jumpToYear = (year: string) =>
    document.getElementById(`year-${year}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };

  // Chip bar appears once the banner block has scrolled up under the navbar.
  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setChipsVisible(!entry.isIntersecting && entry.boundingClientRect.top < headerH),
      { rootMargin: `-${Math.round(headerH)}px 0px 0px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [headerH, variant]);

  const select = (id: SectionId, fromChips = false) => {
    setParam("section", id);
    if (fromChips && contentRef.current) {
      const top = contentRef.current.getBoundingClientRect().top + window.scrollY - timelineOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const lang = language === "pl" ? "pl" : "en";
  const tagLabels = t.gallery.tagCategories as Record<string, string>;
  const items: Item[] = PROJECT_TABS.map((tab) => ({
    id: tab.id,
    label: tagLabels[tab.id] || LABELS[tab.id],
    tagline: TAGLINES[lang][tab.id],
    count: countLabel(tab.id, COUNTS[tab.id], lang),
    image: tab.image,
    position: POSITIONS[tab.id],
  }));

  const rowProps = {
    items,
    active: section,
    hovered,
    setHovered,
    onSelect: (id: SectionId) => select(id),
    desktop,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="pt-10 md:pt-14 pb-32">
        <header className="mx-auto mb-10 container px-4 text-center">
          <h1 className="mb-4 font-script1 font-bold text-4xl md:text-6xl capitalize">{t.projects.title}</h1>
          <p className="mx-auto max-w-2xl text-lg font-medium text-gray-400" style={{ textWrap: "balance" }}>
            {t.projects.description}
          </p>
        </header>

        <div ref={bannerRef}>
          {variant === "B" ? (
            <StripRow
              {...rowProps}
              className={cn("w-full", desktop ? "gap-[2px]" : "gap-[2px]")}
              renderPanel={(item, s) => <EditorialPanel item={item} s={s} />}
            />
          ) : (
            <div className="mx-auto container px-4">
              <div className="rounded-2xl p-1.5 bg-[#0a0a0c] border border-black/90 border-b-gray-600 shadow-[inset_0_3px_7px_rgba(0,0,0,0.95),inset_0_0_0_1px_rgba(255,255,255,0.06),0_1px_2px_rgba(255,255,255,0.08)]">
                <StripRow
                  {...rowProps}
                  className="gap-1.5"
                  panelClassName="rounded-xl border border-black/80"
                  renderPanel={(item, s) => <HybridPanel item={item} s={s} />}
                />
              </div>
            </div>
          )}
        </div>

        <AnimatePresence>
          {chipsVisible && (
            <motion.div
              key={`chips-${variant}`}
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 z-40"
              style={{ top: headerH }}
            >
              {variant === "B" ? (
                <EditorialChips items={items} active={section} onSelect={(id) => select(id, true)} years={years} activeYear={activeYear} onYear={jumpToYear} />
              ) : (
                <HybridChips items={items} active={section} onSelect={(id) => select(id, true)} years={years} activeYear={activeYear} onYear={jumpToYear} />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div
          ref={contentRef}
          className="mt-14"
          style={{ "--timeline-offset": `${timelineOffset}px` } as CSSProperties}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              {section === "projects" && (
                <>
                  <ProjectList />
                  <AboutBelial />
                </>
              )}
              {section === "design" && <DesignGallery />}
              {section === "art" && <ArtGallery />}
              {section === "3d" && <ThreeDGallery />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <PrototypeSwitcher
        variants={VARIANTS}
        current={variant}
        onChange={(key) => setParam("variant", key)}
        state={{
          section: `${section} → /art/${SLUGS[section]}`,
          hover: hovered ?? "—",
          chips: chipsVisible ? "on" : "off",
          year: activeYear ?? "—",
          layout: desktop ? "strips" : "bands",
        }}
      />
    </div>
  );
}
