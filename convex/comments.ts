import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { checkRateLimit } from "./helpers";
import { isAdminSession, requireAdmin } from "./auth";

export const getApproved = query({
  args: { photoId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("comments")
      .withIndex("by_photoId_isApproved", (q) =>
        q.eq("photoId", args.photoId).eq("isApproved", true)
      )
      .collect();
  },
});

export const add = mutation({
  args: {
    photoId: v.string(),
    content: v.string(),
    authorAlias: v.string(),
    visitorId: v.string(),
  },
  handler: async (ctx, args) => {
    await checkRateLimit(ctx, {
      visitorId: args.visitorId,
      key: "comments",
      minIntervalMs: 30000, // 30 seconds
    });

    return await ctx.db.insert("comments", {
      ...args,
      isApproved: false, // Moderated by default
    });
  },
});

export const countApproved = query({
  args: { photoId: v.string() },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_photoId_isApproved", (q) =>
        q.eq("photoId", args.photoId).eq("isApproved", true)
      )
      .collect();
    return comments.length;
  },
});

// ---- Moderation (admin only) ----

/** Newest unapproved comments. Returns null (not an error) without a valid admin session. */
export const listPending = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    if (!(await isAdminSession(ctx, token))) return null;
    return await ctx.db
      .query("comments")
      .withIndex("by_isApproved", (q) => q.eq("isApproved", false))
      .order("desc")
      .take(100);
  },
});

export const approve = mutation({
  args: { token: v.string(), id: v.id("comments") },
  returns: v.null(),
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    await ctx.db.patch(id, { isApproved: true });
    return null;
  },
});

export const remove = mutation({
  args: { token: v.string(), id: v.id("comments") },
  returns: v.null(),
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    await ctx.db.delete(id);
    return null;
  },
});
