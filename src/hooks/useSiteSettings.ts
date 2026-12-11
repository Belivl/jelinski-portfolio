import { useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import type { FunctionArgs } from "convex/server";
import { api } from "../../convex/_generated/api";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_ZEN_GARDEN, type ZenGardenConfig } from "../../convex/zenGarden";
import { DEFAULT_ART_BANNERS, type ArtBanner } from "../../convex/artBanners";

export interface ObsessionConfig {
  title: string;
  artist: string;
  album?: string;
  url: string;
  isVisible: boolean;
}

export interface VacationConfig {
  isEnabled: boolean;
  startDate: string;
  endDate: string;
  message: string;
  disableBooking: boolean;
}

export interface BroadcastBannerConfig {
  isEnabled: boolean;
  text: string;
  linkUrl?: string;
  linkText?: string;
  type: string; // "amber" | "emerald" | "blue" | "rose"
}

export interface FeaturesConfig {
  enableBlog: boolean;
  enableBooking: boolean;
  enableGalleryFilters: boolean;
  enablePriceCalculator: boolean;
  maintenanceMode: boolean;
  enableLightboxLikes?: boolean;
  enableLightboxComments?: boolean;
  enableLightboxSharing?: boolean;
  enableLightboxViewTracking?: boolean;
  enableSounds?: boolean;
}

export interface PricingOverride {
  id: string;
  title: string;
  pricePLN: number;
  turnaroundDays?: number;
  isActive: boolean;
}

export interface CalculatorServiceTypeConfig {
  id: string;
  baseHours: number;
  basePhotos: number;
  basePricePLN: number;
  basePriceEUR: number;
  hourlyRatePLN: number;
  hourlyRateEUR: number;
  photoRatePLN: number;
  photoRateEUR: number;
}

export interface CalculatorLocationConfig {
  id: string;
  feePLN: number;
  feeEUR: number;
}

export interface CalculatorAddonConfig {
  id: string;
  pricePLN: number;
  priceEUR: number;
  isActive?: boolean;
}

export interface CalculatorConfig {
  serviceTypes: CalculatorServiceTypeConfig[];
  locations: CalculatorLocationConfig[];
  addons: CalculatorAddonConfig[];
}

export const FALLBACK_CALCULATOR_CONFIG: CalculatorConfig = {
  serviceTypes: [
    {
      id: "portrait",
      baseHours: 1.5,
      basePhotos: 12,
      basePricePLN: 450,
      basePriceEUR: 110,
      hourlyRatePLN: 180,
      hourlyRateEUR: 45,
      photoRatePLN: 25,
      photoRateEUR: 6,
    },
    {
      id: "brand",
      baseHours: 2,
      basePhotos: 25,
      basePricePLN: 850,
      basePriceEUR: 200,
      hourlyRatePLN: 220,
      hourlyRateEUR: 55,
      photoRatePLN: 20,
      photoRateEUR: 5,
    },
    {
      id: "event",
      baseHours: 4,
      basePhotos: 80,
      basePricePLN: 1300,
      basePriceEUR: 300,
      hourlyRatePLN: 250,
      hourlyRateEUR: 60,
      photoRatePLN: 10,
      photoRateEUR: 2.5,
    },
  ],
  locations: [
    { id: "outdoor", feePLN: 0, feeEUR: 0 },
    { id: "studio", feePLN: 250, feeEUR: 60 },
    { id: "travel", feePLN: 150, feeEUR: 35 },
  ],
  addons: [
    { id: "selphyPrints", pricePLN: 180, priceEUR: 45, isActive: true },
    { id: "instaxPrints", pricePLN: 120, priceEUR: 30, isActive: true },
    { id: "mobileStudio", pricePLN: 200, priceEUR: 50, isActive: true },
    { id: "express24", pricePLN: 200, priceEUR: 50, isActive: true },
    { id: "makeup", pricePLN: 250, priceEUR: 60, isActive: true },
    { id: "secondShooter", pricePLN: 450, priceEUR: 110, isActive: true },
    { id: "prints", pricePLN: 180, priceEUR: 45, isActive: true },
  ],
};

export interface SiteSettings {
  obsession?: ObsessionConfig;
  vacation?: VacationConfig;
  broadcastBanner?: BroadcastBannerConfig;
  features?: FeaturesConfig;
  sectionsVisibility?: Record<string, boolean>;
  pricingOverrides?: PricingOverride[];
  calculatorConfig?: CalculatorConfig;
  zenGarden?: ZenGardenConfig;
  artBanners?: ArtBanner[];
  updatedAt?: number;
}

export const FALLBACK_SECTIONS_VISIBILITY: Record<string, boolean> = {
  // Home
  "fluid-glass-bar": true,
  "hero": true,
  "trust-banner": true,
  "featured-gallery": true,
  "process-steps": true,
  "testimonials": true,
  "faq-accordion": true,
  "cta-section": true,

  // Services & Pricing
  "packages-preview": true,
  "gear-showcase": true,
  "pricing-calculator": true,
  "client-services": true,

  // About
  "about-timeline": true,
  "bonsai-zen": true,
  "card-binder": true,
  "current-obsession": true,
  "playlist-grid": true,

  // Projects & Art
  "about-belial": true,
  "project-list": true,
  "design-gallery": true,
  "art-gallery": true,
  "threed-gallery": true,

  // Contact & Gallery
  "copyable-inquiry": true,
  "postal-inquiry": true,
  "contact-socials": true,
  "blog-list": true,
  "hero-camera-burst": true,
};

export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  obsession: {
    title: "Bird of Paradise",
    artist: "Graveyard",
    album: "Hisingen Blues",
    url: "https://open.spotify.com/embed/track/2gF4D4UkMzqLYBoiWG2luc?utm_source=generator&theme=0",
    isVisible: true,
  },
  vacation: {
    isEnabled: false,
    startDate: "",
    endDate: "",
    message: "Currently on travel assignment. Responses may be delayed.",
    disableBooking: false,
  },
  broadcastBanner: {
    isEnabled: false,
    text: "🎉 Now taking commercial booking requests for next season!",
    linkUrl: "/contact",
    linkText: "Get in touch",
    type: "amber",
  },
  features: {
    enableBlog: true,
    enableBooking: false,
    enableGalleryFilters: true,
    enablePriceCalculator: true,
    maintenanceMode: false,
    enableLightboxLikes: false,
    enableLightboxComments: false,
    enableLightboxSharing: false,
    enableLightboxViewTracking: true,
    enableSounds: true,
  },
  sectionsVisibility: FALLBACK_SECTIONS_VISIBILITY,
  pricingOverrides: [
    { id: "portraits", title: "Portraits & Personal Photos", pricePLN: 500, turnaroundDays: 7, isActive: true },
    { id: "sessions", title: "Birthdays & Special Occasions", pricePLN: 700, turnaroundDays: 5, isActive: true },
    { id: "events", title: "Corporate & Cultural Events", pricePLN: 1400, turnaroundDays: 2, isActive: true },
    { id: "weddings", title: "Weddings & Celebrations", pricePLN: 1400, turnaroundDays: 14, isActive: true },
  ],
  calculatorConfig: FALLBACK_CALCULATOR_CONFIG,
  zenGarden: DEFAULT_ZEN_GARDEN,
  artBanners: DEFAULT_ART_BANNERS,
};

export function getPackageOverride(
  settings: SiteSettings | undefined | null,
  packageIdOrCategoryId: string,
): PricingOverride | undefined {
  if (!settings?.pricingOverrides || settings.pricingOverrides.length === 0) return undefined;

  const aliases: Record<string, string[]> = {
    portraits: ["portraits", "portrait", "portrait-session"],
    portrait: ["portrait", "portraits", "portrait-session"],
    sessions: ["sessions", "session", "birthday", "birthdays"],
    session: ["sessions", "session", "birthday", "birthdays"],
    events: ["events", "event", "event-coverage"],
    event: ["event", "events", "event-coverage"],
    weddings: ["weddings", "wedding"],
    wedding: ["wedding", "weddings"],
  };

  const lookupIds = aliases[packageIdOrCategoryId.toLowerCase()] || [packageIdOrCategoryId.toLowerCase()];

  return settings.pricingOverrides.find((item) => {
    if (!item.isActive) return false;
    const itemId = item.id.toLowerCase();
    if (lookupIds.includes(itemId)) return true;
    return lookupIds.some((id) => item.title.toLowerCase().includes(id));
  });
}

export function isSectionVisible(
  settings: SiteSettings | undefined | null,
  sectionId: string,
  defaultValue = true,
): boolean {
  if (!settings || !settings.sectionsVisibility) return defaultValue;
  if (settings.sectionsVisibility[sectionId] !== undefined) {
    return settings.sectionsVisibility[sectionId];
  }
  return defaultValue;
}

export function useSiteSettings() {
  const settings = useQuery(api.siteSettings.getSiteSettings);
  const updateSettingsMutation = useMutation(api.siteSettings.updateSiteSettings);
  const { token } = useAuth();
  // Admin-only server-side; the session token is injected so callers don't pass it.
  const updateSettings = useCallback(
    (args: Omit<FunctionArgs<typeof api.siteSettings.updateSiteSettings>, "token">) =>
      updateSettingsMutation({ ...args, token }),
    [updateSettingsMutation, token],
  );

  const activeSettings: SiteSettings = settings || FALLBACK_SITE_SETTINGS;

  return {
    settings: activeSettings,
    isLoading: settings === undefined,
    updateSettings,
    isSectionVisible: (sectionId: string, defaultValue = true) =>
      isSectionVisible(activeSettings, sectionId, defaultValue),
  };
}
