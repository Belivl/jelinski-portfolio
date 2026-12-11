

/** Ragged bottom edge for a torn paper scrap; deterministic per seed so it doesn't change between renders. */
export function tornEdge(seed: number) {
  const points = ["0 0", "100% 0"];
  const teeth = 28;
  for (let k = 0; k <= teeth; k++) {
    const x = 100 - (k / teeth) * 100;
    const depth = 3 + (((seed * 31 + k * 17) % 7) / 7) * 9; // 3–12px
    points.push(`${x.toFixed(2)}% calc(100% - ${depth.toFixed(1)}px)`);
  }
  return `polygon(${points.join(", ")})`;
}
