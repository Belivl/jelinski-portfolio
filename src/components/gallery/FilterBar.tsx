import { useLanguage } from "@/lib/LanguageContext";
import { LayoutGrid } from "lucide-react";
import { CATEGORY_STAMPS } from "@/components/ui/PostageStamp";
import { CoverKeyTabs } from "./CoverKeyTabs";

interface FilterBarProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  /** Visible heading above the keys; also the group's accessible name. */
  title?: string;
}

/** Project category filter: a compact bank of keys ("all" first), each with its postage-stamp icon. */
export function FilterBar({
  categories,
  activeCategory,
  onCategoryChange,
  title,
}: FilterBarProps) {
  const { t } = useLanguage();
  const all = categories.includes("all") ? categories : ["all", ...categories];
  const labelOf = (c: string) =>
    t.gallery.tagCategories[
      c.toLowerCase() as keyof typeof t.gallery.tagCategories
    ] || c;

  return (
    // Mobile: heading above a full-width key grid; from sm, heading beside the keys
    <div className="my-6 flex w-full flex-col items-stretch gap-3 px-4 sm:px-0 sm:flex-row sm:items-center sm:gap-8">
      {title && (
        <h3 className="flex items-center gap-2 font-sato text-xl font-bold uppercase text-neutral-400 sm:ml-4">
          {title} :
        </h3>
      )}
      <CoverKeyTabs
        size="md"
        label={title ?? t.blog.filterByCategory}
        items={all.map((c) => ({
          id: c,
          label: labelOf(c),
          // Same icon as the category's stamp on the project cards
          icon:
            c === "all" ? LayoutGrid : CATEGORY_STAMPS[c.toLowerCase()]?.Icon,
        }))}
        value={activeCategory}
        onChange={onCategoryChange}
        // Mobile: "All" across the top, the categories in two even columns under it
        className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center [&>*]:w-full sm:[&>*]:w-auto [&>*:first-child]:col-span-2"
      />
    </div>
  );
}
