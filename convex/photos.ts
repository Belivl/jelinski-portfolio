import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { requireAdmin } from "./auth";
import { photoCreditValidator } from "./modelCredits";

export const getPhotos = query({
  args: { 
    paginationOpts: paginationOptsValidator,
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    tag: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const baseQuery = ctx.db.query("photos");
    let finalQuery;

    const category = args.category;
    if (category && category !== "all") {
      finalQuery = baseQuery.withIndex("by_category", (q) => q.eq("category", category));
    } else {
      finalQuery = baseQuery.withIndex("by_date");
    }

    if (args.tag && args.tag !== "all") {
        finalQuery = finalQuery.filter((q) => 
            q.eq(q.field("category"), args.category || "all")
        );
    }
    
    const results = await finalQuery.order("desc").paginate(args.paginationOpts);
    
    return results;
  },
});

export const getAllPhotos = query({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.query("photos").order("desc").collect();
    }
});

export const searchPhotos = query({
  args: {
    query: v.string(),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const searchQuery = ctx.db.query("photos").withSearchIndex("search_title", (q) => {
      let search = q.search("title", args.query);
      if (args.category && args.category !== "all") {
        search = search.eq("category", args.category);
      }
      return search;
    });

    return await searchQuery.take(50);
  },
});

export const getPhoto = query({
  args: { id: v.id("photos") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const addPhoto = mutation({
  args: {
    token: v.string(),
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
    credits: v.optional(v.array(photoCreditValidator)),
  },
  handler: async (ctx, { token, ...photo }) => {
    await requireAdmin(ctx, token);
    return await ctx.db.insert("photos", photo);
  },
});

export const updatePhoto = mutation({
  args: {
    token: v.string(),
    id: v.id("photos"),
    updates: v.object({
      url: v.optional(v.string()),
      title: v.optional(v.string()),
      category: v.optional(v.string()),
      camera: v.optional(v.string()),
      tags: v.optional(v.array(v.string())),
      date: v.optional(v.string()),
      place: v.optional(v.string()),
      titleKey: v.optional(v.string()),
      placeKey: v.optional(v.string()),
      blogPostId: v.optional(v.string()),
      objectTop: v.optional(v.boolean()),
      objectPosition: v.optional(v.string()),
      externalId: v.optional(v.string()),
    credits: v.optional(v.array(photoCreditValidator)),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    return await ctx.db.patch(args.id, args.updates);
  },
});

export const deletePhoto = mutation({
  args: { token: v.string(), id: v.id("photos") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    return await ctx.db.delete(args.id);
  },
});

// Bulk mutation for data migrations
export const importPhotos = mutation({
    args: {
        token: v.string(),
        photos: v.array(v.object({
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
    credits: v.optional(v.array(photoCreditValidator)),
        }))
    },
    handler: async (ctx, args) => {
        await requireAdmin(ctx, args.token);
        let count = 0;
        for (const photo of args.photos) {
            await ctx.db.insert("photos", photo);
            count++;
        }
        return count;
    }
});

function getCompletenessScore(photo: any): number {
  let score = 0;
  if (photo.title && photo.title.trim().length > 0) score += 10;
  if (photo.date && photo.date.trim().length > 0) score += 5;
  if (photo.place && photo.place.trim().length > 0) score += 5;
  if (photo.titleKey && photo.titleKey.trim().length > 0) score += 5;
  if (photo.placeKey && photo.placeKey.trim().length > 0) score += 5;
  if (photo.blogPostId && photo.blogPostId.trim().length > 0) score += 5;
  if (photo.objectPosition && photo.objectPosition.trim().length > 0) score += 5;
  if (photo.externalId && photo.externalId.trim().length > 0) score += 10;
  if (photo.camera && photo.camera !== "Unknown") score += 5;
  if (Array.isArray(photo.tags)) score += photo.tags.length;
  return score;
}

export function normalizePhotoUrl(url: string): string {
  if (!url) return "";
  let clean = url.trim().toLowerCase();
  clean = clean.split("?")[0].split("#")[0];
  clean = clean.replace("https://ik.imagekit.io/j3l1n5k1/", "");
  clean = clean.replace("http://ik.imagekit.io/j3l1n5k1/", "");
  clean = clean.replace("https://ik.imagekit.io/", "");
  clean = clean.replace("http://ik.imagekit.io/", "");
  clean = clean.replace(/^\/+/, "").replace(/\/+$/, "");
  return clean;
}

export const deduplicatePhotos = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const allPhotos = await ctx.db.query("photos").collect();
    const grouped = new Map<string, typeof allPhotos>();

    for (const photo of allPhotos) {
      const normalizedUrl = normalizePhotoUrl(photo.url);
      if (!normalizedUrl) continue;
      const list = grouped.get(normalizedUrl) || [];
      list.push(photo);
      grouped.set(normalizedUrl, list);
    }

    let duplicatesRemoved = 0;
    let duplicateGroupsCount = 0;

    for (const [, photosGroup] of grouped.entries()) {
      if (photosGroup.length > 1) {
        duplicateGroupsCount++;
        photosGroup.sort((a, b) => getCompletenessScore(b) - getCompletenessScore(a));

        const losers = photosGroup.slice(1);
        for (const loser of losers) {
          await ctx.db.delete(loser._id);
          duplicatesRemoved++;
        }
      }
    }

    return {
      totalPhotosScanned: allPhotos.length,
      duplicateGroupsCount,
      duplicatesRemoved,
      remainingPhotosCount: allPhotos.length - duplicatesRemoved,
    };
  },
});
