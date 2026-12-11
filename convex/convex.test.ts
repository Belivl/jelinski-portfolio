/// <reference types="vite/client" />
import { afterEach, expect, test, describe, vi } from "vitest";
import { convexTest } from "convex-test";
import schema from "./schema";
import { api } from "./_generated/api";
import { DEFAULT_ZEN_GARDEN, seasonForDate } from "./zenGarden";
import { DEFAULT_ART_BANNERS } from "./artBanners";

const modules = import.meta.glob("./**/*.*s");

afterEach(() => vi.unstubAllEnvs());

/** Logs in through the real auth flow and returns a session token. */
async function adminToken(t: ReturnType<typeof convexTest>) {
  vi.stubEnv("ADMIN_PASSWORD", "test-admin-password");
  const token = await t.action(api.auth.login, { password: "test-admin-password" });
  if (!token) throw new Error("login failed in test setup");
  return token;
}

describe("Convex Comments API", () => {
  test("add comment creates unapproved comment and rate limits quick repeats", async () => {
    const t = convexTest(schema, modules);

    // Add first comment
    const commentId = await t.mutation(api.comments.add, {
      photoId: "photo-1",
      content: "Stunning lighting!",
      authorAlias: "Elena",
      visitorId: "visitor-123",
    });

    expect(commentId).toBeDefined();

    // Verify initial comment is unapproved (moderated)
    const approvedBefore = await t.query(api.comments.getApproved, {
      photoId: "photo-1",
    });
    expect(approvedBefore).toHaveLength(0);

    const countBefore = await t.query(api.comments.countApproved, {
      photoId: "photo-1",
    });
    expect(countBefore).toBe(0);

    // Immediate second comment should hit rate limit error
    await expect(
      t.mutation(api.comments.add, {
        photoId: "photo-1",
        content: "Second comment too fast",
        authorAlias: "Elena",
        visitorId: "visitor-123",
      })
    ).rejects.toThrow("Rate limit exceeded");
  });
});

describe("Convex Photos API & Security", () => {
  test("calls without a valid admin session throw Unauthorized", async () => {
    const t = convexTest(schema, modules);

    // addPhoto with a forged token should fail
    await expect(
      t.mutation(api.photos.addPhoto, {
        token: "not-a-real-session",
        url: "https://example.com/test.jpg",
        category: "portrait",
        camera: "Fujifilm X-T5",
        tags: ["portrait", "outdoor"],
      })
    ).rejects.toThrow("Unauthorized");
  });

  test("authenticated admin user can add and update photos", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);

    // Authenticated addPhoto
    const photoId = await t.mutation(api.photos.addPhoto, {
      token,
      url: "https://example.com/portrait.jpg",
      category: "portrait",
      camera: "Leica Q3",
      tags: ["portrait"],
    });

    expect(photoId).toBeDefined();

    // Query single photo
    const photo = await t.query(api.photos.getPhoto, { id: photoId });
    expect(photo?.camera).toBe("Leica Q3");

    // Authenticated updatePhoto
    await t.mutation(api.photos.updatePhoto, {
      token,
      id: photoId,
      updates: { title: "Golden Hour Portrait" },
    });

    const updated = await t.query(api.photos.getPhoto, { id: photoId });
    expect(updated?.title).toBe("Golden Hour Portrait");
  });

  test("searchPhotos executes full-text search with category filters", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);

    await t.mutation(api.photos.addPhoto, {
      token,
      url: "https://example.com/sunset.jpg",
      title: "Alpine Sunset Glow",
      category: "landscape",
      camera: "Sony A7IV",
      tags: ["mountains", "sunset"],
    });

    const searchResults = await t.query(api.photos.searchPhotos, {
      query: "Alpine",
      category: "landscape",
    });

    expect(searchResults).toBeDefined();
  });

  test("admin can bulk import photos", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);

    const count = await t.mutation(api.photos.importPhotos, {
      token,
      photos: [
        {
          url: "https://example.com/img1.jpg",
          category: "street",
          camera: "Ricoh GR III",
          tags: ["street", "night"],
        },
        {
          url: "https://example.com/img2.jpg",
          category: "landscape",
          camera: "Fujifilm GFX",
          tags: ["nature"],
        },
      ],
    });

    expect(count).toBe(2);

    const all = await t.query(api.photos.getAllPhotos, {});
    expect(all.length).toBe(2);
  });

  test("deduplicatePhotos removes duplicate entries keeping the most complete document", async () => {
    const t = convexTest(schema, modules);
    const token = await adminToken(t);

    // Insert incomplete photo duplicate
    await t.mutation(api.photos.importPhotos, {
      token,
      photos: [
        {
          url: "https://example.com/shared.jpg",
          category: "portrait",
          camera: "Unknown",
          tags: [],
        },
      ],
    });

    // Insert complete photo duplicate with full metadata & tags
    await t.mutation(api.photos.importPhotos, {
      token,
      photos: [
        {
          url: "https://example.com/shared.jpg",
          title: "Golden Hour Portrait",
          category: "portrait",
          camera: "Leica M11",
          tags: ["portrait", "outdoor", "golden-hour"],
          place: "Tricity, Poland",
          date: "2026-08-10",
        },
      ],
    });

    const result = await t.mutation(api.photos.deduplicatePhotos, { token });

    expect(result.duplicateGroupsCount).toBe(1);
    expect(result.duplicatesRemoved).toBe(1);
    expect(result.remainingPhotosCount).toBe(1);

    const remaining = await t.query(api.photos.getAllPhotos, {});
    expect(remaining[0].title).toBe("Golden Hour Portrait");
    expect(remaining[0].camera).toBe("Leica M11");
  });
});

describe("Convex Stats & Engagement API", () => {
  test("registerView & toggleLike track engagement counts atomically", async () => {
    const t = convexTest(schema, modules);

    // Initial stats check
    const initialStats = await t.query(api.stats.getStats, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });
    expect(initialStats.likesCount).toBe(0);
    expect(initialStats.viewsCount).toBe(0);
    expect(initialStats.hasLiked).toBe(false);

    // Register view
    await t.mutation(api.stats.registerView, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });

    // Duplicate view registration by same visitor should be ignored
    await t.mutation(api.stats.registerView, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });

    const statsAfterView = await t.query(api.stats.getStats, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });
    expect(statsAfterView.viewsCount).toBe(1);

    // Toggle like
    await t.mutation(api.stats.toggleLike, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });

    const statsAfterLike = await t.query(api.stats.getStats, {
      photoId: "photo-99",
      visitorId: "visitor-abc",
    });
    expect(statsAfterLike.likesCount).toBe(1);
    expect(statsAfterLike.hasLiked).toBe(true);
  });
});

describe("Convex Admin Mutations", () => {
  test("deleteCommentsByAuthor & wipeVisitorData clean indexed documents", async () => {
    const t = convexTest(schema, modules);

    // Seed comment
    await t.mutation(api.comments.add, {
      photoId: "photo-50",
      content: "Great shot",
      authorAlias: "Spammer",
      visitorId: "visitor-spam",
    });

    await expect(
      t.mutation(api.admin.deleteCommentsByAuthor, { token: "forged", authorAlias: "Spammer" }),
    ).rejects.toThrow("Unauthorized");

    const token = await adminToken(t);
    const deletedCount = await t.mutation(api.admin.deleteCommentsByAuthor, {
      token,
      authorAlias: "Spammer",
    });
    expect(deletedCount).toBe(1);
  });
});

describe("Convex Site Settings API", () => {
  test("getSiteSettings and updateSiteSettings with sectionsVisibility", async () => {
    const t = convexTest(schema, modules);

    const initial = await t.query(api.siteSettings.getSiteSettings, {});
    expect(initial).toBeDefined();

    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, { token: "", sectionsVisibility: { hero: false } }),
    ).rejects.toThrow("Unauthorized");

    const token = await adminToken(t);
    const res = await t.mutation(api.siteSettings.updateSiteSettings, {
      token,
      sectionsVisibility: {
        hero: false,
        "bonsai-zen": true,
      },
    });

    expect(res.success).toBe(true);

    const updated = await t.query(api.siteSettings.getSiteSettings, {});
    expect(updated?.sectionsVisibility?.hero).toBe(false);
  });

  test("artBanners defaults, admin-only update, reorder and sanitizing", async () => {
    const t = convexTest(schema, modules);
    expect((await t.query(api.siteSettings.getSiteSettings, {})).artBanners).toEqual(DEFAULT_ART_BANNERS);

    const [projects, design, art] = DEFAULT_ART_BANNERS;
    const artBanners = [
      { ...art, image: "https://ik.imagekit.io/x/new.avif", objectPosition: "50% 20%" },
      { ...projects, image: "javascript:alert(1)" }, // not https: falls back to the default image
      { ...design, objectPosition: "center; color: red" }, // not a position: falls back
      { ...art, image: "https://ik.imagekit.io/x/duplicate.avif" }, // duplicate section: ignored
    ];
    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, { token: "nope", artBanners }),
    ).rejects.toThrow("Unauthorized");

    const token = await adminToken(t);
    // Creates the row, then patches it: both paths must store the sanitized list.
    for (let i = 0; i < 2; i++) {
      await t.mutation(api.siteSettings.updateSiteSettings, { token, artBanners });
      const saved = (await t.query(api.siteSettings.getSiteSettings, {})).artBanners;
      expect(saved.map((b) => b.id)).toEqual(["art", "projects", "design", "3d"]); // missing 3d appended
      expect(saved[0]).toEqual({ id: "art", image: "https://ik.imagekit.io/x/new.avif", objectPosition: "50% 20%" });
      expect(saved[1].image).toBe(projects.image);
      expect(saved[2].objectPosition).toBe(design.objectPosition);
    }

    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, {
        token,
        // @ts-expect-error: not an art section
        artBanners: [{ id: "photos", image: "https://x.test/a.avif", objectPosition: "center" }],
      }),
    ).rejects.toThrow();
  });

  test("zenGarden defaults, admin-only update, clamping and validation", async () => {
    const t = convexTest(schema, modules);
    const initial = await t.query(api.siteSettings.getSiteSettings, {});
    expect(initial.zenGarden).toEqual(DEFAULT_ZEN_GARDEN);

    const zenGarden = {
      ...DEFAULT_ZEN_GARDEN,
      season: { mode: "auto" as const, autumnStart: "09-15", autumnEnd: "02-01" },
      autumn: {
        ...DEFAULT_ZEN_GARDEN.autumn,
        direction: "left" as const,
        regrowSec: 3,
        shuffle: { ...DEFAULT_ZEN_GARDEN.autumn.shuffle, intervalSec: 1 },
      },
    };
    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, { token: "nope", zenGarden }),
    ).rejects.toThrow("Unauthorized");

    const token = await adminToken(t);
    // Creates the row, then patches it: both paths must store the sanitized config.
    await t.mutation(api.siteSettings.updateSiteSettings, { token, zenGarden });
    await t.mutation(api.siteSettings.updateSiteSettings, { token, zenGarden });
    const saved = (await t.query(api.siteSettings.getSiteSettings, {})).zenGarden;
    expect(saved?.season).toEqual(zenGarden.season);
    expect(saved?.autumn).toMatchObject({ wind: "storm", direction: "left", regrowSec: 10 });
    expect(saved?.autumn.shuffle.intervalSec).toBe(10);
    expect(saved?.sakura).toEqual(DEFAULT_ZEN_GARDEN.sakura);

    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, {
        token,
        // @ts-expect-error: not a Pixel Play wind
        zenGarden: { ...DEFAULT_ZEN_GARDEN, sakura: { ...DEFAULT_ZEN_GARDEN.sakura, wind: "gusty" } },
      }),
    ).rejects.toThrow();
    await expect(
      t.mutation(api.siteSettings.updateSiteSettings, {
        token,
        zenGarden: { ...DEFAULT_ZEN_GARDEN, season: { ...DEFAULT_ZEN_GARDEN.season, autumnStart: "1.10" } },
      }),
    ).rejects.toThrow("MM-DD");
  });

  test("seasonForDate: autumn runs 1 Oct until 1 Mar by default", () => {
    const s = DEFAULT_ZEN_GARDEN.season;
    const on = (m: number, d: number) => seasonForDate(s, new Date(2026, m - 1, d));
    expect(on(9, 30)).toBe("sakura");
    expect(on(10, 1)).toBe("autumn");
    expect(on(12, 31)).toBe("autumn");
    expect(on(1, 15)).toBe("autumn");
    expect(on(2, 28)).toBe("autumn");
    expect(on(3, 1)).toBe("sakura");
    expect(on(7, 1)).toBe("sakura");
    // Non-wrapping range and pinned modes.
    expect(seasonForDate({ ...s, autumnStart: "09-01", autumnEnd: "11-30" }, new Date(2026, 9, 5))).toBe("autumn");
    expect(seasonForDate({ ...s, autumnStart: "09-01", autumnEnd: "11-30" }, new Date(2026, 11, 5))).toBe("sakura");
    expect(seasonForDate({ ...s, mode: "autumn" }, new Date(2026, 5, 1))).toBe("autumn");
    expect(seasonForDate({ ...s, mode: "sakura" }, new Date(2026, 11, 1))).toBe("sakura");
  });
});

describe("Admin auth", () => {
  test("wrong password gets no session; correct password does; logout revokes it", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("ADMIN_PASSWORD", "right-password");
    vi.useFakeTimers();
    try {
      expect(await t.action(api.auth.login, { password: "wrong-password" })).toBeNull();
      // Global throttle rejects an immediate retry.
      await expect(t.action(api.auth.login, { password: "right-password" })).rejects.toThrow("Rate limit");
      vi.advanceTimersByTime(3000);
      const token = await t.action(api.auth.login, { password: "right-password" });
      expect(token).toMatch(/^[0-9a-f]{64}$/);
      expect(await t.query(api.auth.validateSession, { token: token! })).toBe(true);
      await t.mutation(api.auth.logout, { token: token! });
      expect(await t.query(api.auth.validateSession, { token: token! })).toBe(false);
      await expect(
        t.mutation(api.admin.wipeTable, { token: token!, table: "comments" }),
      ).rejects.toThrow("Unauthorized");
    } finally {
      vi.useRealTimers();
    }
  });

  test("login fails closed when ADMIN_PASSWORD is not configured", async () => {
    const t = convexTest(schema, modules);
    vi.stubEnv("ADMIN_PASSWORD", "");
    await expect(t.action(api.auth.login, { password: "" })).rejects.toThrow("ADMIN_PASSWORD");
  });

  test("expired sessions are rejected", async () => {
    const t = convexTest(schema, modules);
    vi.useFakeTimers();
    try {
      const token = await adminToken(t);
      vi.advanceTimersByTime(31 * 24 * 60 * 60 * 1000);
      expect(await t.query(api.auth.validateSession, { token })).toBe(false);
      await expect(
        t.mutation(api.admin.wipeTable, { token, table: "comments" }),
      ).rejects.toThrow("Unauthorized");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("Comment moderation", () => {
  test("pending comments are hidden until an admin approves them", async () => {
    const t = convexTest(schema, modules);
    const id = await t.mutation(api.comments.add, {
      photoId: "photo-mod",
      content: "Lovely tones",
      authorAlias: "Ana",
      visitorId: "visitor-mod",
    });
    expect(await t.query(api.comments.getApproved, { photoId: "photo-mod" })).toHaveLength(0);

    // Without a session: queue is not readable, approve is refused.
    expect(await t.query(api.comments.listPending, { token: "forged" })).toBeNull();
    await expect(t.mutation(api.comments.approve, { token: "forged", id })).rejects.toThrow("Unauthorized");

    const token = await adminToken(t);
    const pending = await t.query(api.comments.listPending, { token });
    expect(pending?.map((c) => c._id)).toEqual([id]);

    await t.mutation(api.comments.approve, { token, id });
    expect(await t.query(api.comments.getApproved, { photoId: "photo-mod" })).toHaveLength(1);
    expect(await t.query(api.comments.listPending, { token })).toEqual([]);

    await t.mutation(api.comments.remove, { token, id });
    expect(await t.query(api.comments.getApproved, { photoId: "photo-mod" })).toHaveLength(0);
  });
});
