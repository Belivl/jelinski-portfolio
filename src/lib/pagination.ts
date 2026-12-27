/**
 * Page numbers to show in a pager (1-based), collapsing long runs into "ellipsis".
 * Always at most 7 entries: e.g. [1, "ellipsis", 4, 5, 6, "ellipsis", 12].
 */
export function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis", total];
  }
  if (current >= total - 3) {
    return [1, "ellipsis", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}

/**
 * Phone-width pager: at most 5 entries so prev/next and the pages fit one row.
 * Shows first, current and last, e.g. [1, "ellipsis", 6, "ellipsis", 12].
 */
export function getCompactPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 2) {
    return [1, 2, 3, "ellipsis", total];
  }
  if (current >= total - 1) {
    return [1, "ellipsis", total - 2, total - 1, total];
  }
  return [1, "ellipsis", current, "ellipsis", total];
}
