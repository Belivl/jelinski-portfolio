/**
 * Pure layout math for BalancedMasonry (kept separate so it can be unit-tested
 * and so the component file only exports components).
 */

/** Same semantics as react-masonry-css: keys are max-widths in px, plus `default`. */
export type BreakpointCols = Record<string, number>;

export function resolveColumnCount(breakpoints: BreakpointCols, width: number): number {
  let cols = breakpoints.default ?? 2;
  let matched = Infinity;
  for (const [key, value] of Object.entries(breakpoints)) {
    if (key === "default") continue;
    const bp = Number(key);
    if (width <= bp && bp < matched) {
      matched = bp;
      cols = value;
    }
  }
  return Math.max(1, cols);
}

/**
 * Greedy shortest-column placement. Returns, per column, the indices of the items in it.
 * Item order is preserved within each column, so reading order stays roughly top-to-bottom.
 */
export function distributeToColumns(
  aspectRatios: number[],
  columnCount: number,
  gapRatio = 0.05,
): number[][] {
  const columns: number[][] = Array.from({ length: columnCount }, () => []);
  const heights = new Array<number>(columnCount).fill(0);
  aspectRatios.forEach((ratio, i) => {
    let target = 0;
    for (let c = 1; c < columnCount; c++) {
      // Strictly shorter wins, so ties go to the leftmost column.
      if (heights[c] < heights[target] - 1e-6) target = c;
    }
    columns[target].push(i);
    heights[target] += 1 / ratio + gapRatio;
  });
  return columns;
}
