import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { cardValidator, sampleCards } from "./cardModel";
import { requireAdmin } from "./auth";
export const list = query({
  args: {},
  handler: async (ctx) => {
    try {
      const binder = await ctx.db
        .query("cardBinders")
        .withIndex("by_key", (q) => q.eq("key", "personal"))
        .first();
      if (binder && Array.isArray(binder.cards)) {
        return binder.cards;
      }
    } catch {
      try {
        const binder = await ctx.db
          .query("cardBinders")
          .filter((q) => q.eq(q.field("key"), "personal"))
          .first();
        if (binder && Array.isArray(binder.cards)) {
          return binder.cards;
        }
      } catch {
        // Table or index not yet created
      }
    }
    return sampleCards;
  },
});
export const save = mutation({
  args: { token: v.string(), card: cardValidator }, returns: v.null(),
  handler: async (ctx, { token, card }) => {
    await requireAdmin(ctx, token);
    const clean = { ...card, name: card.name.trim(), game: card.game.trim(), image: card.image.trim() };
    if (!clean.id || clean.id.length > 100 || !clean.name || clean.name.length > 120 || !clean.game || clean.game.length > 80 || clean.image.length > 2048) throw new Error("Provide a name, game, and image URL within the allowed limits.");
    try { if (new URL(clean.image).protocol !== "https:") throw new Error(); }
    catch { throw new Error("Use an HTTPS image URL."); }
    const binder = await ctx.db.query("cardBinders").withIndex("by_key", q => q.eq("key", "personal")).unique();
    const cards = [...(binder?.cards ?? sampleCards)];
    const index = cards.findIndex(c => c.id === clean.id);
    if (index === -1) cards.push(clean); else cards[index] = clean;
    if (cards.length > 500) throw new Error("This binder holds up to 500 cards.");
    if (binder) await ctx.db.patch(binder._id, { cards });
    else await ctx.db.insert("cardBinders", { key: "personal", cards });
    return null;
  },
});
export const remove = mutation({
  args: { token: v.string(), id: v.string() }, returns: v.null(),
  handler: async (ctx, { token, id }) => {
    await requireAdmin(ctx, token);
    const binder = await ctx.db.query("cardBinders").withIndex("by_key", q => q.eq("key", "personal")).unique();
    const cards = (binder?.cards ?? sampleCards).filter(c => c.id !== id);
    if (binder) await ctx.db.patch(binder._id, { cards });
    else await ctx.db.insert("cardBinders", { key: "personal", cards });
    return null;
  },
});
export const reorder = mutation({
  args: {
    token: v.string(),
    cardIds: v.optional(v.array(v.string())),
    cardSlots: v.optional(v.array(v.object({ id: v.string(), slot: v.number() }))),
  },
  returns: v.null(),
  handler: async (ctx, { token, cardIds, cardSlots }) => {
    await requireAdmin(ctx, token);
    const binder = await ctx.db.query("cardBinders").withIndex("by_key", q => q.eq("key", "personal")).unique();
    const current = binder?.cards ?? sampleCards;
    const cardMap = new Map(current.map(c => [c.id, c]));

    let updatedCards: typeof current = [];

    if (cardSlots && cardSlots.length > 0) {
      const slotMap = new Map(cardSlots.map(s => [s.id, s.slot]));
      for (const card of current) {
        const newSlot = slotMap.get(card.id);
        if (newSlot !== undefined) {
          updatedCards.push({ ...card, slot: newSlot });
        } else {
          updatedCards.push(card);
        }
      }
      updatedCards.sort((a, b) => {
        if (a.status !== b.status) return a.status === "owned" ? -1 : 1;
        return (a.slot ?? 0) - (b.slot ?? 0);
      });
    } else if (cardIds && cardIds.length > 0) {
      for (let i = 0; i < cardIds.length; i++) {
        const id = cardIds[i];
        const found = cardMap.get(id);
        if (found) {
          updatedCards.push({ ...found, slot: i });
          cardMap.delete(id);
        }
      }
      let nextSlot = cardIds.length;
      for (const remaining of cardMap.values()) {
        updatedCards.push({ ...remaining, slot: nextSlot++ });
      }
    } else {
      updatedCards = current;
    }

    if (binder) await ctx.db.patch(binder._id, { cards: updatedCards });
    else await ctx.db.insert("cardBinders", { key: "personal", cards: updatedCards });
    return null;
  },
});

