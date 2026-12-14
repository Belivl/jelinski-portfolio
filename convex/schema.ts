import { cardValidator } from "./cardModel";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { zenGardenValidator } from "./zenGarden";
import { artBannersValidator } from "./artBanners";
import { modelFields, photoCreditValidator } from "./modelCredits";

export default defineSchema({
  adminSessions: defineTable({
    tokenHash: v.string(),
    expiresAt: v.number(),
  })
    .index("by_tokenHash", ["tokenHash"])
    .index("by_expiresAt", ["expiresAt"]),

  cardBinders: defineTable({ key: v.string(), cards: v.array(cardValidator) }).index("by_key", ["key"]),
  comments: defineTable({
    photoId: v.string(),
    content: v.string(),
    authorAlias: v.string(),
    visitorId: v.string(),
    isApproved: v.boolean(),
  })
    .index("by_photoId", ["photoId"])
    .index("by_photoId_isApproved", ["photoId", "isApproved"])
    .index("by_isApproved", ["isApproved"])
    .index("by_authorAlias", ["authorAlias"])
    .index("by_visitorId", ["visitorId"]),

  likes: defineTable({
    photoId: v.string(),
    visitorId: v.string(),
  })
    .index("by_photoId", ["photoId"])
    .index("by_visitorId", ["visitorId"])
    .index("by_visitorId_photoId", ["visitorId", "photoId"]),

  views: defineTable({
    photoId: v.string(),
    visitorId: v.string(),
  })
    .index("by_photoId", ["photoId"])
    .index("by_visitorId", ["visitorId"])
    .index("by_visitorId_photoId", ["visitorId", "photoId"]),

  photosMetadata: defineTable({
    photoId: v.string(),
    likesCount: v.number(),
    viewsCount: v.number(),
  }).index("by_photoId", ["photoId"]),

  rateLimits: defineTable({
    visitorId: v.string(),
    key: v.string(), // e.g. "comments", "likes"
    lastInteraction: v.number(),
  }).index("by_visitorId_key", ["visitorId", "key"]),

  photos: defineTable({
    url: v.string(),
    title: v.optional(v.string()),
    category: v.string(),
    camera: v.string(),
    tags: v.array(v.string()),
    date: v.optional(v.string()),
    place: v.optional(v.string()),
    titleKey: v.optional(v.string()),
    placeKey: v.optional(v.string()),
    blogPostId: v.optional(v.string()),
    objectTop: v.optional(v.boolean()),
    objectPosition: v.optional(v.string()),
    externalId: v.optional(v.string()),
    /** People on the photo (see models). Shown, merged per story, on the story page. */
    credits: v.optional(v.array(photoCreditValidator)),
  })
    .index("by_category", ["category"])
    .index("by_date", ["date"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["category"],
    }),

  /** Models and other collaborators credited on photos, with their public links. */
  models: defineTable(modelFields).index("by_name", ["name"]),

  siteSettings: defineTable({
    key: v.string(), // "global"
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
        type: v.string(), // "amber" | "emerald" | "blue" | "rose"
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
      })
    ),
    pocketBinderConfig: v.optional(
      v.object({
        rows: v.number(),
        columns: v.number(),
      })
    ),
    zenGarden: v.optional(zenGardenValidator),
    artBanners: v.optional(artBannersValidator),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
});
