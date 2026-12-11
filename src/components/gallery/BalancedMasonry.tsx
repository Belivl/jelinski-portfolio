import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  distributeToColumns,
  resolveColumnCount,
  type BreakpointCols,
} from "@/lib/masonryLayout";

/**
 * Masonry that places each item into the currently SHORTEST column
 * (react-masonry-css deals items round-robin, ignoring height, so columns end unevenly).
 *
 * Heights are estimated from aspect ratios (width / height) supplied by the caller,
 * since every column has the same width. With greedy placement the columns finish
 * within about one photo's height of each other.
 */

interface BalancedMasonryProps<T> {
  items: T[];
  breakpointCols: BreakpointCols;
  getKey: (item: T, index: number) => string;
  /** width / height; undefined → `fallbackAspectRatio`. */
  getAspectRatio: (item: T, index: number) => number | undefined;
  renderItem: (item: T, index: number) => ReactNode;
  fallbackAspectRatio?: number;
  /** Vertical gap between cards, as a fraction of column width (mb-4 ≈ 16px on ~300px columns). */
  gapRatio?: number;
  className?: string;
  columnClassName?: string;
}

function useColumnCount(breakpoints: BreakpointCols) {
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 1280 : window.innerWidth,
  );
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth(window.innerWidth));
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return resolveColumnCount(breakpoints, width);
}

export function BalancedMasonry<T>({
  items,
  breakpointCols,
  getKey,
  getAspectRatio,
  renderItem,
  fallbackAspectRatio = 1,
  gapRatio = 0.05,
  className,
  columnClassName,
}: BalancedMasonryProps<T>) {
  const columnCount = useColumnCount(breakpointCols);

  const ratios = items.map((item, i) => {
    const r = getAspectRatio(item, i);
    return r && Number.isFinite(r) && r > 0 ? r : fallbackAspectRatio;
  });
  const ratiosKey = ratios.join(",");

  const columns = useMemo(
    () => distributeToColumns(ratiosKey ? ratiosKey.split(",").map(Number) : [], columnCount, gapRatio),
    [ratiosKey, columnCount, gapRatio],
  );

  return (
    <div className={cn("flex w-auto", className)}>
      {columns.map((indices, c) => (
        <div
          key={c}
          className={columnClassName}
          style={{ width: `${100 / columnCount}%` }}
        >
          {indices.map((i) => (
            <div key={getKey(items[i], i)} className="contents">
              {renderItem(items[i], i)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
