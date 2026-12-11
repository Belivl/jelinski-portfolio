import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";
import { DEFAULT_ZEN_GARDEN, sanitizeZenGarden, zenGardenValidator } from "./zenGarden";
import { DEFAULT_ART_BANNERS, artBannersValidator, sanitizeArtBanners } from "./artBanners";

const DEFAULT_SETTINGS = {
  key: "global",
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
  sectionsVisibility: {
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
  },
  pricingOverrides: [
    { id: "portraits", title: "Portraits & Personal Photos", pricePLN: 500, turnaroundDays: 7, isActive: true },
    { id: "sessions", title: "Birthdays & Special Occasions", pricePLN: 700, turnaroundDays: 5, isActive: true },
    { id: "events", title: "Corporate & Cultural Events", pricePLN: 1400, turnaroundDays: 2, isActive: true },
    { id: "weddings", title: "Weddings & Celebrations", pricePLN: 1400, turnaroundDays: 14, isActive: true },
  ],
  calculatorConfig: {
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
  },
  binderConfig: {
    rows: 3,
    columns: 2,
  },
  pocketBinderConfig: {
    rows: 3,
    columns: 2,
  },
  zenGarden: DEFAULT_ZEN_GARDEN,
  artBanners: DEFAULT_ART_BANNERS,
};

/**
 * Get the global dynamic site settings
 */
export const getSiteSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .first();

    if (!settings) {
      return DEFAULT_SETTINGS;
    }

    return {
      ...settings,
      features: {
        ...DEFAULT_SETTINGS.features,
        ...(settings.features || {}),
      },
      pricingOverrides:
        settings.pricingOverrides && settings.pricingOverrides.length > 0
          ? settings.pricingOverrides
          : DEFAULT_SETTINGS.pricingOverrides,
      binderConfig: settings.binderConfig || DEFAULT_SETTINGS.binderConfig,
      pocketBinderConfig: settings.pocketBinderConfig || DEFAULT_SETTINGS.pocketBinderConfig,
      zenGarden: settings.zenGarden || DEFAULT_SETTINGS.zenGarden,
      artBanners: settings.artBanners || DEFAULT_SETTINGS.artBanners,
    };
  },
});

/**
 * Update global dynamic site settings
 */
export const updateSiteSettings = mutation({
  args: {
    token: v.string(),
    obsession: v.optional(
      v.object({
        title: v.string(),
        artist: v.string(),
        album: v.optional(v.string()),
        url: v.string(),
        isVisible: v.boolean(),
      }),
    ),
    vacation: v.optional(
      v.object({
        isEnabled: v.boolean(),
        startDate: v.string(),
        endDate: v.string(),
        message: v.string(),
        disableBooking: v.boolean(),
      }),
    ),
    broadcastBanner: v.optional(
      v.object({
        isEnabled: v.boolean(),
        text: v.string(),
        linkUrl: v.optional(v.string()),
        linkText: v.optional(v.string()),
        type: v.string(),
      }),
    ),
    features: v.optional(
      v.object({
        enableBlog: v.boolean(),
        enableBooking: v.boolean(),
        enableGalleryFilters: v.boolean(),
        enablePriceCalculator: v.boolean(),
        maintenanceMode: v.boolean(),
        enableLightboxLikes: v.optional(v.boolean()),
        enableLightboxComments: v.optional(v.boolean()),
        enableLightboxSharing: v.optional(v.boolean()),
        enableLightboxViewTracking: v.optional(v.boolean()),
        enableSounds: v.optional(v.boolean()),
      }),
    ),
    sectionsVisibility: v.optional(v.record(v.string(), v.boolean())),
    pricingOverrides: v.optional(
      v.array(
        v.object({
          id: v.string(),
          title: v.string(),
          pricePLN: v.number(),
          turnaroundDays: v.optional(v.number()),
          isActive: v.boolean(),
        }),
      ),
    ),
    calculatorConfig: v.optional(
      v.object({
        serviceTypes: v.array(
          v.object({
            id: v.string(),
            baseHours: v.number(),
            basePhotos: v.number(),
            basePricePLN: v.number(),
            basePriceEUR: v.number(),
            hourlyRatePLN: v.number(),
            hourlyRateEUR: v.number(),
            photoRatePLN: v.number(),
            photoRateEUR: v.number(),
          }),
        ),
        locations: v.array(
          v.object({
            id: v.string(),
            feePLN: v.number(),
            feeEUR: v.number(),
          }),
        ),
        addons: v.array(
          v.object({
            id: v.string(),
            pricePLN: v.number(),
            priceEUR: v.number(),
            isActive: v.optional(v.boolean()),
          }),
        ),
      }),
    ),
    binderConfig: v.optional(
      v.object({
        rows: v.number(),
        columns: v.number(),
      }),
    ),
    zenGarden: v.optional(zenGardenValidator),
    artBanners: v.optional(artBannersValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .first();

    const timestamp = Date.now();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...(args.obsession !== undefined ? { obsession: args.obsession } : {}),
        ...(args.vacation !== undefined ? { vacation: args.vacation } : {}),
        ...(args.broadcastBanner !== undefined
          ? { broadcastBanner: args.broadcastBanner }
          : {}),
        ...(args.features !== undefined
          ? {
              features: {
                ...DEFAULT_SETTINGS.features,
                ...(existing.features || {}),
                ...args.features,
              },
            }
          : {}),
        ...(args.sectionsVisibility !== undefined
          ? { sectionsVisibility: args.sectionsVisibility }
          : {}),
        ...(args.pricingOverrides !== undefined
          ? { pricingOverrides: args.pricingOverrides }
          : {}),
        ...(args.calculatorConfig !== undefined
          ? { calculatorConfig: args.calculatorConfig }
          : {}),
        ...(args.binderConfig !== undefined
          ? { binderConfig: args.binderConfig }
          : {}),
        ...(args.artBanners !== undefined
          ? { artBanners: sanitizeArtBanners(args.artBanners) }
          : {}),
        ...(args.zenGarden !== undefined
          ? { zenGarden: sanitizeZenGarden(args.zenGarden) }
          : {}),
        updatedAt: timestamp,
      });
      return { success: true, updated: true };
    } else {
      await ctx.db.insert("siteSettings", {
        key: "global",
        obsession: args.obsession || DEFAULT_SETTINGS.obsession,
        vacation: args.vacation || DEFAULT_SETTINGS.vacation,
        broadcastBanner:
          args.broadcastBanner || DEFAULT_SETTINGS.broadcastBanner,
        features: args.features
          ? { ...DEFAULT_SETTINGS.features, ...args.features }
          : DEFAULT_SETTINGS.features,
        sectionsVisibility:
          args.sectionsVisibility || DEFAULT_SETTINGS.sectionsVisibility,
        pricingOverrides:
          args.pricingOverrides || DEFAULT_SETTINGS.pricingOverrides,
        calculatorConfig:
          args.calculatorConfig || DEFAULT_SETTINGS.calculatorConfig,
        binderConfig:
          args.binderConfig || DEFAULT_SETTINGS.binderConfig,
        zenGarden: args.zenGarden
          ? sanitizeZenGarden(args.zenGarden)
          : DEFAULT_SETTINGS.zenGarden,
        artBanners: args.artBanners
          ? sanitizeArtBanners(args.artBanners)
          : DEFAULT_SETTINGS.artBanners,
        updatedAt: timestamp,
      });
      return { success: true, created: true };
    }
  },
});

export const updateBinderConfig = mutation({
  args: {
    token: v.string(),
    rows: v.number(),
    columns: v.number(),
  },
  handler: async (ctx, { token, rows, columns }) => {
    await requireAdmin(ctx, token);
    const clampedRows = Math.max(1, Math.min(10, Math.round(rows)));
    const clampedCols = Math.max(1, Math.min(10, Math.round(columns)));

    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .first();

    const timestamp = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        binderConfig: { rows: clampedRows, columns: clampedCols },
        updatedAt: timestamp,
      });
    } else {
      await ctx.db.insert("siteSettings", {
        ...DEFAULT_SETTINGS,
        binderConfig: { rows: clampedRows, columns: clampedCols },
        updatedAt: timestamp,
      });
    }
    return { rows: clampedRows, columns: clampedCols };
  },
});

export const updatePocketBinderConfig = mutation({
  args: {
    token: v.string(),
    rows: v.number(),
    columns: v.number(),
  },
  handler: async (ctx, { token, rows, columns }) => {
    await requireAdmin(ctx, token);
    const clampedRows = Math.max(1, Math.min(10, Math.round(rows)));
    const clampedCols = Math.max(1, Math.min(10, Math.round(columns)));

    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .first();

    const timestamp = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        pocketBinderConfig: { rows: clampedRows, columns: clampedCols },
        updatedAt: timestamp,
      });
    } else {
      await ctx.db.insert("siteSettings", {
        ...DEFAULT_SETTINGS,
        pocketBinderConfig: { rows: clampedRows, columns: clampedCols },
        updatedAt: timestamp,
      });
    }
    return { rows: clampedRows, columns: clampedCols };
  },
});

/**
 * Synchronize pricing overrides with the current Featured Section versions
 */
export const syncFeaturedPricingOverrides = mutation({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (args.token) {
      await requireAdmin(ctx, args.token);
    }
    const existing = await ctx.db
      .query("siteSettings")
      .withIndex("by_key", (q) => q.eq("key", "global"))
      .first();

    const canonicalOverrides = DEFAULT_SETTINGS.pricingOverrides;

    if (existing) {
      await ctx.db.patch(existing._id, {
        pricingOverrides: canonicalOverrides,
        updatedAt: Date.now(),
      });
      return { success: true, count: canonicalOverrides.length };
    } else {
      await ctx.db.insert("siteSettings", {
        ...DEFAULT_SETTINGS,
        updatedAt: Date.now(),
      });
      return { success: true, created: true };
    }
  },
});
