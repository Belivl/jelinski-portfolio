/// <reference types="vite/client" />
import { afterEach, describe, expect, test, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { sampleCards } from "./cardModel";
const modules = import.meta.glob("./**/*.*s");
afterEach(() => vi.unstubAllEnvs());

async function adminToken(t: ReturnType<typeof convexTest>) {
  vi.stubEnv("ADMIN_PASSWORD", "test-admin-password");
  const token = await t.action(api.auth.login, { password: "test-admin-password" });
  if (!token) throw new Error("login failed in test setup");
  return token;
}

describe("personal card binder", () => {
  test("public readers get samples; writes fail closed without an admin session", async () => {
    const t = convexTest(schema, modules);
    expect(await t.query(api.cards.list, {})).toHaveLength(sampleCards.length);
    await expect(t.mutation(api.cards.save, { token: "", card: sampleCards[0] })).rejects.toThrow("Unauthorized");
    await expect(t.mutation(api.cards.remove, { token: "wrong", id: sampleCards[0].id })).rejects.toThrow("Unauthorized");
    await expect(t.mutation(api.siteSettings.updateBinderConfig, { token: "wrong", rows: 2, columns: 2 })).rejects.toThrow("Unauthorized");
  });
  test("editor can add other games, edit, move to wishlist, delete, and leave an empty binder", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);
    const card = { ...sampleCards[0], id: "cyberpunk", name: "My card", game: "Cyberpunk TCG", foil: false };
    await t.mutation(api.cards.save, { token, card });
    await t.mutation(api.cards.save, { token, card: { ...card, status: "wishlist", name: "Edited card" } });
    const cards = await t.query(api.cards.list, {});
    expect(cards).toHaveLength(sampleCards.length + 1);
    expect(cards.find(c => c.id === card.id)).toMatchObject({ name: "Edited card", status: "wishlist", game: "Cyberpunk TCG" });
    for (const entry of cards) await t.mutation(api.cards.remove, { token, id: entry.id });
    expect(await t.query(api.cards.list, {})).toEqual([]);
  });
  test("rejects unsafe images and empty names without changing the binder", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);
    for (const change of [{ image: "javascript:alert(1)" }, { name: "   " }]) {
      await expect(t.mutation(api.cards.save, { token, card: { ...sampleCards[0], ...change } })).rejects.toThrow();
    }
    expect(await t.query(api.cards.list, {})).toHaveLength(sampleCards.length);
  });
});
