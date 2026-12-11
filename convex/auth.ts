import { v } from "convex/values";
import {
  action,
  internalMutation,
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { checkRateLimit } from "./helpers";

/**
 * Server-side admin authentication.
 *
 * The admin password lives ONLY in the Convex deployment env var `ADMIN_PASSWORD`
 * (never a VITE_* variable). `login` checks it and issues a random session token;
 * the client stores the token and passes it as `token` to every admin function,
 * which calls `requireAdmin`. Only a SHA-256 hash of each token is stored.
 */

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const LOGIN_MIN_INTERVAL_MS = 2000; // global throttle against brute force

async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function findValidSession(ctx: QueryCtx | MutationCtx, token: string) {
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const session = await ctx.db
    .query("adminSessions")
    .withIndex("by_tokenHash", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  if (!session || session.expiresAt <= Date.now()) return null;
  return session;
}

/** True if `token` belongs to a live admin session (for queries that should degrade, not throw). */
export async function isAdminSession(ctx: QueryCtx | MutationCtx, token: string) {
  return (await findValidSession(ctx, token)) !== null;
}

/** Throws unless `token` belongs to a live admin session. */
export async function requireAdmin(ctx: QueryCtx | MutationCtx, token: string) {
  const session = await findValidSession(ctx, token);
  if (!session) throw new Error("Unauthorized");
}

export const login = action({
  args: { password: v.string() },
  returns: v.union(v.string(), v.null()),
  handler: async (ctx, { password }) => {
    const expected = process.env.ADMIN_PASSWORD;
    if (!expected) {
      throw new Error("ADMIN_PASSWORD is not configured on the Convex deployment.");
    }
    await ctx.runMutation(internal.auth.throttleLogin, {});

    // Compare fixed-length digests so the comparison time doesn't leak the length/prefix.
    const [given, wanted] = await Promise.all([sha256Hex(password), sha256Hex(expected)]);
    let diff = 0;
    for (let i = 0; i < wanted.length; i++) diff |= given.charCodeAt(i) ^ wanted.charCodeAt(i);
    if (diff !== 0) return null;

    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    await ctx.runMutation(internal.auth.createSession, {
      tokenHash: await sha256Hex(token),
      expiresAt: Date.now() + SESSION_TTL_MS,
    });
    return token;
  },
});

export const throttleLogin = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    await checkRateLimit(ctx, {
      visitorId: "__admin__",
      key: "adminLogin",
      minIntervalMs: LOGIN_MIN_INTERVAL_MS,
    });
    return null;
  },
});

export const createSession = internalMutation({
  args: { tokenHash: v.string(), expiresAt: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const expired = await ctx.db
      .query("adminSessions")
      .withIndex("by_expiresAt", (q) => q.lt("expiresAt", Date.now()))
      .take(100);
    for (const s of expired) await ctx.db.delete(s._id);
    await ctx.db.insert("adminSessions", args);
    return null;
  },
});

export const validateSession = query({
  args: { token: v.string() },
  returns: v.boolean(),
  handler: async (ctx, { token }) => (await findValidSession(ctx, token)) !== null,
});

export const logout = mutation({
  args: { token: v.string() },
  returns: v.null(),
  handler: async (ctx, { token }) => {
    const session = await findValidSession(ctx, token);
    if (session) await ctx.db.delete(session._id);
    return null;
  },
});
