import { useState, useMemo, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Link, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/lib/LanguageContext";
import { getBlogPosts } from "@/lib/contentful";
import type { BlogPost } from "@/data/photos";
import { cn } from "@/lib/utils";
import {
  useSiteSettings,
  FALLBACK_SECTIONS_VISIBILITY,
} from "@/hooks/useSiteSettings";
import { toast } from "sonner";

// Sections
import { Hero } from "@/components/sections/Hero";
import { BonsaiZenSection } from "@/components/sections/BonsaiZenSection";
import { FeaturedGallery } from "@/components/sections/FeaturedGallery";
import { Testimonials } from "@/components/sections/Testimonials";
import { TrustBanner } from "@/components/sections/TrustBanner";
import { AboutBelial } from "@/components/sections/AboutBelial";
import { AboutTimeline } from "@/components/sections/AboutTimeline";
import { CurrentObsession } from "@/components/sections/CurrentObsession";
import { PlaylistGrid } from "@/components/sections/PlaylistGrid";
import { ClientServices } from "@/components/sections/ClientServices";
import { PackagesPreview } from "@/components/sections/PackagesPreview";
import { GearShowcase } from "@/components/sections/GearShowcase";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { FaqAccordion } from "@/components/sections/FaqAccordion";
import { CtaSection } from "@/components/sections/CtaSection";
import { ContactSocials } from "@/components/sections/ContactSocials";
import { CopyableInquiry } from "@/components/sections/CopyableInquiry";
import { PostalInquiry } from "@/components/sections/PostalInquiry";
import { BlogList } from "@/components/sections/BlogList";
import { ProjectList } from "@/components/sections/ProjectList";
import { FluidGlassBarSection } from "@/components/sections/FluidGlassBarSection";

// Icons
import {
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  RotateCw,
  Grid,
  Search,
  ArrowLeft,
  Sparkles,
  Layout,
  User,
  Briefcase,
  Mail,
  Check,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Sliders,
} from "lucide-react";

interface SectionMeta {
  id: string;
  name: string;
  description: string;
  category: "Home" | "About & Story" | "Services & Pricing" | "Contact & Lists";
  component: React.ComponentType<any>;
  defaultProps?: Record<string, any>;
}

const SECTIONS_CATALOG: SectionMeta[] = [
  // Home
  {
    id: "fluid-glass-bar",
    name: "FluidGlass Bar (React Bits)",
    description:
      "3D refractive light-transmission glass bar dock with realtime IOR & dispersion studio",
    category: "Home",
    component: FluidGlassBarSection,
  },
  {
    id: "hero",
    name: "Hero Showcase",
    description:
      "Full-bleed interactive slider with Sakura rain and CTA triggers",
    category: "Home",
    component: Hero,
  },
  {
    id: "bonsai-zen",
    name: "Bonsai Zen Section",
    description:
      "Interactive Bonsai tree cultivation, watering mechanics & Zen philosophy",
    category: "Home",
    component: BonsaiZenSection,
  },
  {
    id: "featured-gallery",
    name: "Featured Gallery",
    description: "Masonry grid curated showcase with responsive photo loading",
    category: "Home",
    component: FeaturedGallery,
  },
  {
    id: "testimonials",
    name: "Testimonials",
    description:
      "3D perspective notes with curl folds, client ratings & story links",
    category: "Home",
    component: Testimonials,
  },
  {
    id: "trust-banner",
    name: "Trust Banner",
    description:
      "Client brand badges, social proof marquee and reliability metrics",
    category: "Home",
    component: TrustBanner,
  },

  // About & Story
  {
    id: "about-belial",
    name: "About Belial",
    description:
      "Bio, philosophy, photography journey and portrait presentation",
    category: "About & Story",
    component: AboutBelial,
  },
  {
    id: "about-timeline",
    name: "About Timeline",
    description: "Chronological history, career milestones and exhibitions",
    category: "About & Story",
    component: AboutTimeline,
  },
  {
    id: "current-obsession",
    name: "Current Obsession",
    description:
      "Track spotlight, music obsession player & currently curated media",
    category: "About & Story",
    component: CurrentObsession,
  },
  {
    id: "playlist-grid",
    name: "Playlist Grid",
    description: "Spotify / Apple Music playlists & aesthetic vinyl grid cards",
    category: "About & Story",
    component: PlaylistGrid,
  },

  // Services & Pricing
  {
    id: "client-services",
    name: "Client Services",
    description: "Service categories, portrait, wedding & commercial offerings",
    category: "Services & Pricing",
    component: ClientServices,
  },
  {
    id: "gear-showcase",
    name: "Studio Gear & Mobile Setup",
    description:
      "Canon Selphy printer, Fujifilm Instax Evo, mobile backdrop system and studio lighting suite",
    category: "Services & Pricing",
    component: GearShowcase,
  },
  {
    id: "packages-preview",
    name: "Packages Preview",
    description: "Pricing tiers, deliverables comparison & inquiry buttons",
    category: "Services & Pricing",
    component: PackagesPreview,
  },
  {
    id: "process-steps",
    name: "Process Steps",
    description:
      "4-stage workflow walkthrough from booking to final gallery delivery",
    category: "Services & Pricing",
    component: ProcessSteps,
  },
  {
    id: "faq-accordion",
    name: "FAQ Accordion",
    description:
      "Interactive collapsible Q&A items for clients with category filters",
    category: "Services & Pricing",
    component: FaqAccordion,
  },

  // Contact & Lists
  {
    id: "cta-section",
    name: "Call to Action (CTA)",
    description:
      "High-impact booking banner with dual action buttons and background glow",
    category: "Contact & Lists",
    component: CtaSection,
  },
  {
    id: "contact-socials",
    name: "Contact & Socials",
    description: "Direct booking channels, social nodes, email & location info",
    category: "Contact & Lists",
    component: ContactSocials,
  },
  {
    id: "copyable-inquiry",
    name: "Copyable Inquiry",
    description:
      "Interactive smart template generator with instant copy button",
    category: "Contact & Lists",
    component: CopyableInquiry,
  },
  {
    id: "postal-inquiry",
    name: "Postal Inquiry & Letter",
    description:
      "4-step shadcn stepper with tactile stationery letter dispatch & dev preview",
    category: "Contact & Lists",
    component: PostalInquiry,
  },
  {
    id: "blog-list",
    name: "Blog List / Stories",
    description:
      "Postcard grid and interactive map switcher with category filters",
    category: "Contact & Lists",
    component: BlogList,
  },
  {
    id: "project-list",
    name: "Project List",
    description: "Client case studies, gallery links and editorial spreads",
    category: "Contact & Lists",
    component: ProjectList,
  },
];

type ViewportMode = "full" | "desktop" | "tablet" | "mobile";

const VIEWPORT_CONFIG: Record<
  ViewportMode,
  { label: string; width: string; icon: any; desc: string }
> = {
  full: { label: "100%", width: "100%", icon: Maximize2, desc: "Full Window" },
  desktop: { label: "1440px", width: "1440px", icon: Monitor, desc: "Desktop" },
  tablet: { label: "768px", width: "768px", icon: Tablet, desc: "Tablet" },
  mobile: { label: "375px", width: "375px", icon: Smartphone, desc: "Mobile" },
};

const CATEGORIES = [
  "Home",
  "About & Story",
  "Services & Pricing",
  "Contact & Lists",
] as const;

export function SectionSandbox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage } = useLanguage();
  const { settings, updateSettings } = useSiteSettings();

  const urlSection = searchParams.get("section");
  const [activeSectionId, setActiveSectionId] = useState<string>(
    urlSection && SECTIONS_CATALOG.some((s) => s.id === urlSection)
      ? urlSection
      : "hero",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [viewportMode, setViewportMode] = useState<ViewportMode>("full");
  const [remountKey, setRemountKey] = useState(0);
  const [showGridOverlay, setShowGridOverlay] = useState(false);
  const [isLightCanvas, setIsLightCanvas] = useState(false);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [isTogglingLive, setIsTogglingLive] = useState(false);

  useEffect(() => {
    getBlogPosts().then(setBlogPosts);
  }, []);

  // Synchronize section from URL params
  useEffect(() => {
    if (
      urlSection &&
      SECTIONS_CATALOG.some((s) => s.id === urlSection) &&
      urlSection !== activeSectionId
    ) {
      setActiveSectionId(urlSection);
    }
  }, [urlSection]);

  const selectSection = (id: string) => {
    setActiveSectionId(id);
    setSearchParams({ section: id });
  };

  // Active section metadata
  const activeSection = useMemo(() => {
    return (
      SECTIONS_CATALOG.find((s) => s.id === activeSectionId) ||
      SECTIONS_CATALOG[0]
    );
  }, [activeSectionId]);

  // Section visibility map
  const sectionsVisibility = useMemo(() => {
    return settings?.sectionsVisibility || FALLBACK_SECTIONS_VISIBILITY;
  }, [settings?.sectionsVisibility]);

  const isCurrentSectionLive = sectionsVisibility[activeSectionId] !== false;

  const handleToggleSectionVisibility = async (
    sectionId: string,
    currentStatus: boolean,
    e?: React.MouseEvent,
  ) => {
    if (e) e.stopPropagation();
    try {
      setIsTogglingLive(true);
      const nextStatus = !currentStatus;
      const updated = {
        ...sectionsVisibility,
        [sectionId]: nextStatus,
      };

      await updateSettings({
        sectionsVisibility: updated,
      });

      const sectionMeta = SECTIONS_CATALOG.find((s) => s.id === sectionId);
      const sectionName = sectionMeta?.name || sectionId;
      if (nextStatus) {
        toast.success(`"${sectionName}" is now VISIBLE on the live site.`);
      } else {
        toast.warning(`"${sectionName}" is now HIDDEN on the live site.`);
      }
    } catch (err: any) {
      toast.error("Failed to update section visibility: " + err.message);
    } finally {
      setIsTogglingLive(false);
    }
  };

  // Filtered sections by search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return SECTIONS_CATALOG;
    const q = searchQuery.toLowerCase();
    return SECTIONS_CATALOG.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  // Keyboard navigation between sections
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;
      if (isInput) return;

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const currentIndex = SECTIONS_CATALOG.findIndex(
          (s) => s.id === activeSectionId,
        );
        if (currentIndex === -1) return;

        if (e.key === "ArrowDown") {
          const nextIndex = (currentIndex + 1) % SECTIONS_CATALOG.length;
          selectSection(SECTIONS_CATALOG[nextIndex].id);
        } else {
          const prevIndex =
            (currentIndex - 1 + SECTIONS_CATALOG.length) %
            SECTIONS_CATALOG.length;
          selectSection(SECTIONS_CATALOG[prevIndex].id);
        }
      } else if (e.key.toLowerCase() === "r") {
        setRemountKey((k) => k + 1);
      } else if (e.key.toLowerCase() === "v") {
        const modes: ViewportMode[] = ["full", "desktop", "tablet", "mobile"];
        const nextMode =
          modes[(modes.indexOf(viewportMode) + 1) % modes.length];
        setViewportMode(nextMode);
      }
    },
    [activeSectionId, viewportMode],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const ActiveComponent = activeSection.component;

  return (
    <div className="fixed inset-0 h-screen w-screen bg-[#070709] text-neutral-200 flex flex-col overflow-hidden font-sans select-none z-50">
      {/* 1. TOP STUDIO TOOLBAR */}
      <header className="h-14 border-b border-white/10 bg-[#0d0d11] px-4 flex items-center justify-between gap-4 shrink-0 z-30">
        {/* Left: Brand & Admin Link */}
        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white border border-white/10 text-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin Hub</span>
          </Link>
          <div className="h-4 w-px bg-white/10 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-sm text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Dev Section Sandbox
            </span>
            <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
              LIVE HMR
            </span>
          </div>
        </div>

        {/* Center: Viewport Switcher */}
        <div className="flex items-center bg-black/60 p-1 rounded-lg border border-white/10 gap-0.5">
          {(Object.keys(VIEWPORT_CONFIG) as ViewportMode[]).map((mode) => {
            const cfg = VIEWPORT_CONFIG[mode];
            const Icon = cfg.icon;
            const isActive = viewportMode === mode;
            return (
              <button
                key={mode}
                onClick={() => setViewportMode(mode)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs transition-all",
                  isActive
                    ? "bg-amber-500 text-black font-bold shadow-sm"
                    : "text-neutral-400 hover:text-white hover:bg-white/5",
                )}
                title={`${cfg.desc} (${cfg.label}) - Shortcut: V`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">{cfg.desc}</span>
                <span className="text-[10px] opacity-75">{cfg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: State Toggles & Utilities */}
        <div className="flex items-center gap-2">
          {/* Live Site Visibility Toggle for Active Section */}
          <button
            onClick={() =>
              handleToggleSectionVisibility(
                activeSectionId,
                isCurrentSectionLive,
              )
            }
            disabled={isTogglingLive}
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-all active:scale-95 shadow-xs",
              isCurrentSectionLive
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
                : "bg-rose-500/15 border-rose-500/30 text-rose-300 hover:bg-rose-500/25",
            )}
            title={
              isCurrentSectionLive
                ? `Live site: Section is VISIBLE (Click to Hide)`
                : `Live site: Section is HIDDEN (Click to Show)`
            }
          >
            {isCurrentSectionLive ? (
              <>
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">Live: Visible</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Live: Hidden</span>
              </>
            )}
          </button>

          <Link
            to="/dev/site-settings"
            className="hidden xl:flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white border border-white/10 text-xs transition-colors"
            title="Open site settings"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>Studio</span>
          </Link>

          <div className="h-4 w-px bg-white/10 hidden sm:block" />

          {/* Language Switcher */}
          <div className="flex items-center bg-black/60 p-0.5 rounded-md border border-white/10">
            <button
              onClick={() => setLanguage("en")}
              className={cn(
                "px-2 py-0.5 text-xs rounded transition-colors",
                language === "en"
                  ? "bg-white/20 text-white font-bold"
                  : "text-neutral-400 hover:text-white",
              )}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("pl")}
              className={cn(
                "px-2 py-0.5 text-xs rounded transition-colors",
                language === "pl"
                  ? "bg-white/20 text-white font-bold"
                  : "text-neutral-400 hover:text-white",
              )}
            >
              PL
            </button>
          </div>

          {/* Grid Overlay Toggle */}
          <button
            onClick={() => setShowGridOverlay((prev) => !prev)}
            className={cn(
              "p-2 rounded-md border text-xs transition-colors",
              showGridOverlay
                ? "bg-blue-500/20 border-blue-400/40 text-blue-300"
                : "bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10",
            )}
            title="Toggle the 12-column grid"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>

          {/* Canvas Tone Toggle */}
          <button
            onClick={() => setIsLightCanvas((prev) => !prev)}
            className={cn(
              "p-2 rounded-md border text-xs transition-colors",
              isLightCanvas
                ? "bg-amber-500/20 border-amber-400/40 text-amber-300"
                : "bg-white/5 border-white/10 text-neutral-400 hover:text-white hover:bg-white/10",
            )}
            title="Toggle light or dark background"
          >
            {isLightCanvas ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </button>

          {/* Re-mount / Re-animate Trigger */}
          <button
            onClick={() => setRemountKey((k) => k + 1)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-400/30 text-xs font-semibold transition-all active:scale-95"
            title="Re-mount section to replay entrance animations (Shortcut: R)"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Re-animate</span>
          </button>
        </div>
      </header>

      {/* 2. MAIN STUDIO WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Section Catalog & Search */}
        <aside className="w-64 md:w-80 bg-[#09090c] border-r border-white/10 flex flex-col shrink-0 h-full">
          {/* Search Box */}
          <div className="p-3 border-b border-white/10">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search sections (18)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400/50 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Section List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-4 custom-scrollbar">
            {CATEGORIES.map((category) => {
              const categorySections = filteredSections.filter(
                (s) => s.category === category,
              );
              if (categorySections.length === 0) return null;

              const getCategoryIcon = () => {
                switch (category) {
                  case "Home":
                    return Layout;
                  case "About & Story":
                    return User;
                  case "Services & Pricing":
                    return Briefcase;
                  case "Contact & Lists":
                    return Mail;
                }
              };
              const CatIcon = getCategoryIcon();

              return (
                <div key={category} className="space-y-1">
                  <div className="px-2 py-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    <span className="flex items-center gap-1.5">
                      <CatIcon className="w-3 h-3 text-amber-500/70" />
                      {category}
                    </span>
                    <span className="text-[10px] bg-white/5 px-1.5 py-0.2 rounded text-neutral-400">
                      {categorySections.length}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    {categorySections.map((section) => {
                      const isActive = section.id === activeSectionId;
                      const isLive = sectionsVisibility[section.id] !== false;
                      return (
                        <div
                          key={section.id}
                          onClick={() => selectSection(section.id)}
                          className={cn(
                            "w-full text-left px-2.5 py-2 rounded-md text-xs transition-all flex items-center justify-between group cursor-pointer",
                            isActive
                              ? "bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold"
                              : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5 border border-transparent",
                          )}
                        >
                          <div className="truncate pr-2 flex-1">
                            <div className="truncate flex items-center gap-1.5">
                              <span>{section.name}</span>
                              {!isLive && (
                                <span className="text-[9px] px-1 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                  HIDDEN
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-neutral-500 truncate font-normal group-hover:text-neutral-400">
                              {section.description}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Live Site Toggle Button on hover or active */}
                            <button
                              onClick={(e) =>
                                handleToggleSectionVisibility(
                                  section.id,
                                  isLive,
                                  e,
                                )
                              }
                              className={cn(
                                "p-1 rounded transition-colors",
                                isLive
                                  ? "text-emerald-400 hover:bg-emerald-500/20"
                                  : "text-rose-400 hover:bg-rose-500/20",
                              )}
                              title={
                                isLive
                                  ? "Visible on live site (click to hide)"
                                  : "Hidden on live site (click to show)"
                              }
                            >
                              {isLive ? (
                                <Eye className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
                              ) : (
                                <EyeOff className="w-3.5 h-3.5 opacity-90 group-hover:opacity-100" />
                              )}
                            </button>
                            {isActive && (
                              <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {filteredSections.length === 0 && (
              <div className="p-4 text-center text-xs text-neutral-500">
                No matching sections found.
              </div>
            )}
          </div>

          {/* Quick Info & Keyboard Hints */}
          <div className="p-3 border-t border-white/10 bg-black/40 text-[10px] text-neutral-500 space-y-1">
            <div className="flex justify-between">
              <span>Navigate:</span>
              <span className="text-neutral-400">↑ / ↓</span>
            </div>
            <div className="flex justify-between">
              <span>Re-animate:</span>
              <span className="text-neutral-400">R</span>
            </div>
            <div className="flex justify-between">
              <span>Viewport:</span>
              <span className="text-neutral-400">V</span>
            </div>
          </div>
        </aside>

        {/* Right Area: Live Canvas Container */}
        <main
          className={cn(
            "flex-1 h-full overflow-hidden flex flex-col relative transition-colors duration-300",
            isLightCanvas ? "bg-[#f5f5f7]" : "bg-[#050507]",
          )}
        >
          {/* Subheader: Active Section Title and Breadcrumb */}
          <div className="h-10 px-4 border-b border-white/5 flex items-center justify-between bg-black/20 text-xs shrink-0">
            <div className="flex items-center gap-2 text-neutral-400">
              <span className="text-neutral-500">{activeSection.category}</span>
              <span>/</span>
              <span className="text-white font-bold">{activeSection.name}</span>
            </div>
            <div className="text-[11px] text-neutral-500 flex items-center gap-2">
              <span>
                ID:{" "}
                <code className="text-amber-400/80">{activeSection.id}</code>
              </span>
              {viewportMode !== "full" && (
                <span className="px-1.5 py-0.5 rounded bg-white/5 text-neutral-300 border border-white/10">
                  {VIEWPORT_CONFIG[viewportMode].width} Frame
                </span>
              )}
            </div>
          </div>

          {/* Centered Scrollable Canvas */}
          <div className="flex-1 overflow-y-auto flex items-start justify-center p-0 md:p-4 custom-scrollbar relative">
            {/* Alignment Grid Overlay */}
            {showGridOverlay && (
              <div className="absolute inset-0 pointer-events-none z-40 max-w-7xl mx-auto px-4 grid grid-cols-12 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full bg-blue-500/5 border-x border-blue-500/10 flex items-start justify-center pt-2 text-[8px] text-blue-400/30"
                  >
                    col {i + 1}
                  </div>
                ))}
              </div>
            )}

            {/* Viewport Frame */}
            <motion.div
              layout
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className={cn(
                "relative transition-all duration-300 shadow-2xl",
                viewportMode === "full"
                  ? "w-full min-h-full"
                  : "rounded-xl border border-white/15 overflow-hidden my-auto bg-[#0a0a0e] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)]",
              )}
              style={{
                width: VIEWPORT_CONFIG[viewportMode].width,
                maxWidth: "100%",
              }}
            >
              {/* Active Section with dynamic key for re-mount animation */}
              <div
                key={`${activeSectionId}-${remountKey}`}
                className="w-full relative"
              >
                <ActiveComponent
                  {...(activeSection.defaultProps || {})}
                  {...(activeSection.id === "blog-list"
                    ? { posts: blogPosts }
                    : {})}
                />
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
}
