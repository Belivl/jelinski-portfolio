/// <reference types="vite/client" />
import { afterEach, describe, expect, test, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { linkDisplayText, normalizeLinkUrl } from "./modelCredits";
const modules = import.meta.glob("./**/*.*s");
afterEach(() => vi.unstubAllEnvs());

async function adminToken(t: ReturnType<typeof convexTest>) {
  vi.stubEnv("ADMIN_PASSWORD", "test-admin-password");
  const token = await t.action(api.auth.login, { password: "test-admin-password" });
  if (!token) throw new Error("login failed in test setup");
  return token;
}

const photo = { url: "https://ik.imagekit.io/x/a.avif", category: "session", camera: "Sony", tags: [] };

describe("normalizeLinkUrl", () => {
  test("accepts the usual ways of typing an Instagram account", () => {
    for (const raw of ["@anna.k", "anna.k", "instagram.com/anna.k", "https://www.instagram.com/anna.k/?hl=pl"]) {
      expect(normalizeLinkUrl("instagram", raw)).toBe("https://www.instagram.com/anna.k/");
    }
  });
  test("adds https to bare websites and refuses non-web schemes", () => {
    expect(normalizeLinkUrl("website", "anna.pl")).toBe("https://anna.pl/");
    expect(normalizeLinkUrl("website", "javascript:alert(1)")).toBeNull();
    expect(normalizeLinkUrl("contact", "mailto:a@b.pl")).toBeNull();
    expect(normalizeLinkUrl("other", "   ")).toBeNull();
  });
  test("shows @handle for Instagram and the host for websites", () => {
    expect(linkDisplayText({ kind: "instagram", url: "https://www.instagram.com/anna.k/" })).toBe("@anna.k");
    expect(linkDisplayText({ kind: "website", url: "https://www.anna.pl/portfolio" })).toBe("anna.pl");
  });
});

describe("models", () => {
  test("writes and the full list fail closed without an admin session", async () => {
    const t = convexTest(schema, modules);
    await expect(
      t.mutation(api.models.save, { token: "", name: "Anna", links: [], visibility: "link" }),
    ).rejects.toThrow("Unauthorized");
    await expect(t.query(api.models.listAll, { token: "wrong" })).rejects.toThrow("Unauthorized");
  });

  test("save normalizes links and rejects bad input", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);
    const id = await t.mutation(api.models.save, {
      token,
      name: "  Anna  ",
      links: [{ kind: "instagram", url: "@anna.k" }, { kind: "website", url: "" }],
      visibility: "link",
    });
    const [saved] = await t.query(api.models.listAll, { token });
    expect(saved).toMatchObject({ _id: id, name: "Anna", links: [{ kind: "instagram", url: "https://www.instagram.com/anna.k/" }] });

    await expect(t.mutation(api.models.save, { token, name: " ", links: [], visibility: "link" })).rejects.toThrow();
    await expect(
      t.mutation(api.models.save, { token, name: "Bad", links: [{ kind: "website", url: "javascript:alert(1)" }], visibility: "link" }),
    ).rejects.toThrow();
  });

  test("public list leaves out hidden models and strips links from name-only ones", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);
    const ig = [{ kind: "instagram" as const, url: "@x" }];
    await t.mutation(api.models.save, { token, name: "Linked", links: ig, visibility: "link" });
    await t.mutation(api.models.save, { token, name: "NameOnly", links: ig, visibility: "name" });
    await t.mutation(api.models.save, { token, name: "Hidden", links: ig, visibility: "hidden" });

    const pub = await t.query(api.models.listPublic, {});
    expect(pub.map((m) => m.name).sort()).toEqual(["Linked", "NameOnly"]);
    expect(pub.find((m) => m.name === "NameOnly")!.links).toEqual([]);
    expect(pub.find((m) => m.name === "Linked")!.links).toHaveLength(1);
  });

  test("photos accept credits, and deleting a model removes it from every photo", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);
    const anna = await t.mutation(api.models.save, { token, name: "Anna", links: [], visibility: "link" });
    const kasia = await t.mutation(api.models.save, { token, name: "Kasia", links: [], visibility: "link" });
    const p1 = await t.mutation(api.photos.addPhoto, { token, ...photo, credits: [{ modelId: anna }, { modelId: kasia, role: "makeup" }] });
    const p2 = await t.mutation(api.photos.addPhoto, { token, ...photo });
    await t.mutation(api.photos.updatePhoto, { token, id: p2, updates: { credits: [{ modelId: anna }] } });

    expect((await t.query(api.models.listAll, { token })).find((m) => m._id === anna)!.photoCount).toBe(2);

    expect(await t.mutation(api.models.remove, { token, id: anna })).toBe(2);
    expect((await t.query(api.photos.getPhoto, { id: p1 }))!.credits).toEqual([{ modelId: kasia, role: "makeup" }]);
    expect((await t.query(api.photos.getPhoto, { id: p2 }))!.credits).toEqual([]);
    expect((await t.query(api.models.listAll, { token })).map((m) => m.name)).toEqual(["Kasia"]);
  });
});
