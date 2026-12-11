import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireAdmin } from "./auth";

export const wipeTable = mutation({
  args: {
    token: v.string(),
    table: v.union(
      v.literal("comments"),
      v.literal("likes"),
      v.literal("views"),
      v.literal("photos"),
      v.literal("photosMetadata"),
      v.literal("rateLimits")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const documents = await ctx.db.query(args.table).collect();
    for (const doc of documents) {
      await ctx.db.delete(doc._id);
    }
    return documents.length;
  },
});

export const deleteCommentsByContent = mutation({
  args: { token: v.string(), match: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const allComments = await ctx.db.query("comments").collect();
    const matches = allComments.filter((c) =>
      c.content.toLowerCase().includes(args.match.toLowerCase())
    );
    for (const comment of matches) {
      await ctx.db.delete(comment._id);
    }
    return matches.length;
  },
});

export const deleteCommentsByAuthor = mutation({
  args: { token: v.string(), authorAlias: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_authorAlias", (q) => q.eq("authorAlias", args.authorAlias))
      .collect();
    for (const comment of comments) {
      await ctx.db.delete(comment._id);
    }
    return comments.length;
  },
});

export const wipeVisitorData = mutation({
  args: { token: v.string(), visitorId: v.string() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.token);
    const tables = ["comments", "likes", "views"] as const;
    let count = 0;
    for (const table of tables) {
      const documents = await ctx.db
        .query(table)
        .withIndex("by_visitorId", (q) => q.eq("visitorId", args.visitorId))
        .collect();
      for (const doc of documents) {
        await ctx.db.delete(doc._id);
        count++;
      }
    }
    return count;
  },
});
