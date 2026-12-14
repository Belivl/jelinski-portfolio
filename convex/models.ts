import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth";
import { linkKindValidator, normalizeLinkUrl, visibilityValidator, type ModelLink } from "./modelCredits";

/** Models with a public credit: hidden ones are left out, name-only ones lose their links. */
export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const models = await ctx.db.query("models").collect();
    return models
      .filter((m) => m.visibility !== "hidden")
      .map((m) => ({ _id: m._id, name: m.name, links: m.visibility === "link" ? m.links : [] }));
  },
});

/** Every model with how many photos credit them (for the Models manager). Admin only. */
export const listAll = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    await requireAdmin(ctx, token);
    const [models, photos] = await Promise.all([
      ctx.db.query("models").withIndex("by_name").collect(),
      ctx.db.query("photos").collect(),
    ]);
    const counts = new Map<string, number>();
    for (const photo of photos) {
      for (const id of new Set((photo.credits ?? []).map((c) => c.modelId))) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return models.map((m) => ({ ...m, photoCount: counts.get(m._id) ?? 0 }));
  },
});

/** Create (no id) or update a model. Links are normalized; empty ones are dropped, invalid ones rejected. */
export const save = mutation({
  args: {
    token: v.string(),
    id: v.optional(v.id("models")),
    name: v.string(),
    links: v.array(v.object({ kind: linkKindValidator, url: v.string(), label: v.optional(v.string()) })),
    visibility: visibilityValidator,
  },
  handler: async (ctx, { token, id, name, links, visibility }) => {
    await requireAdmin(ctx, token);
    const cleanName = name.trim();
    if (!cleanName) throw new ConvexError("Name is required");

    const cleanLinks: ModelLink[] = [];
    for (const link of links) {
      if (!link.url.trim()) continue;
      const url = normalizeLinkUrl(link.kind, link.url);
      if (!url) throw new ConvexError(`Not a valid ${link.kind} link: ${link.url}`);
      const label = link.label?.trim();
      cleanLinks.push({ kind: link.kind, url, ...(label ? { label } : {}) });
    }

    const doc = { name: cleanName, links: cleanLinks, visibility };
    if (id) {
      await ctx.db.patch(id, doc);
      return id;
    }
    return await ctx.db.insert("models", doc);
  },
});

/** Delete a model and remove it from every photo's credits. Returns how many photos changed. */
export const remove = mutation({
  args: { token: v.string(), id: v.id("models") },
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    let changed = 0;
    for (const photo of await ctx.db.query("photos").collect()) {
      const credits = photo.credits ?? [];
      const kept = credits.filter((c) => c.modelId !== id);
      if (kept.length !== credits.length) {
        await ctx.db.patch(photo._id, { credits: kept });
        changed++;
      }
    }
    await ctx.db.delete(id);
    return changed;
  },
});
