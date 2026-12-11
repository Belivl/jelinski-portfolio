import { describe, expect, test } from "vitest";
import { distributeToColumns, resolveColumnCount } from "./masonryLayout";

const heightOf = (col: number[], ratios: number[], gap = 0.05) =>
  col.reduce((h, i) => h + 1 / ratios[i] + gap, 0);

describe("distributeToColumns", () => {
  test("columns finish within one item of each other, unlike round-robin", () => {
    // Portrait (2/3) every 4th photo: round-robin puts them ALL in column 0.
    const ratios = Array.from({ length: 40 }, (_, i) => (i % 4 === 0 ? 2 / 3 : 3 / 2));
    const cols = distributeToColumns(ratios, 4);
    const heights = cols.map((c) => heightOf(c, ratios));
    const tallestItem = 1.5 + 0.05;
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(tallestItem);

    const roundRobin = [0, 1, 2, 3].map((c) => ratios.map((_, i) => i).filter((i) => i % 4 === c));
    const rrHeights = roundRobin.map((c) => heightOf(c, ratios));
    expect(Math.max(...rrHeights) - Math.min(...rrHeights)).toBeGreaterThan(tallestItem);
  });

  test("keeps every item exactly once and preserves order within a column", () => {
    const ratios = [1, 0.5, 2, 1.3, 0.8, 1.7, 0.6];
    const cols = distributeToColumns(ratios, 3);
    expect(cols.flat().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const c of cols) expect(c).toEqual([...c].sort((a, b) => a - b));
  });
});

describe("resolveColumnCount", () => {
  const bp = { default: 4, "1400": 4, "1100": 3, "768": 2, "500": 2 };
  test("matches react-masonry-css max-width semantics", () => {
    expect(resolveColumnCount(bp, 1920)).toBe(4);
    expect(resolveColumnCount(bp, 1100)).toBe(3);
    expect(resolveColumnCount(bp, 900)).toBe(3);
    expect(resolveColumnCount(bp, 700)).toBe(2);
  });
});
