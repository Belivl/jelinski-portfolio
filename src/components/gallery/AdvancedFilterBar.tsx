import { useState, useMemo } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { KeySegment } from "./KeySegment";
import { KEYCAP_SOCKET, keycapBezel, keycapFace } from "@/components/ui/keycap/styles";
import { COMMERCIAL_CATEGORIES, PERSONAL_CATEGORIES, getCategoryIcon } from "./categories";
import { playKeyPress } from "@/lib/mechanicalAudio";
import type { Photo, BlogPost } from "@/data/photos.ts";
import { TAG_CATEGORIES } from "@/data/tags";
import { useLanguage } from "@/lib/LanguageContext";
import * as SelectPrimitive from "@radix-ui/react-select";

export interface FilterState {
  category: string;
  camera: string | null;
  tags: string[];
  year: string;
  searchQuery: string;
  sortBy?: "date-desc" | "date-asc" | "title-asc" | "title-desc" | "random";
}

interface AdvancedFilterBarProps {
  categories: string[];
  availableCameras: string[];
  availableTags: string[];
  availableYears: string[];
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  photos: Photo[];
  posts?: BlogPost[];
  viewMode?: "photos" | "stories" | "map";
  /** Time order of the results; the sort control shows only when onSortChange is given. */
  sortOrder?: "desc" | "asc";
  onSortChange?: (order: "desc" | "asc") => void;
  onCloseMobile?: () => void;
}

export function AdvancedFilterBar({
  categories,
  availableCameras,
  availableTags,
  availableYears,
  filters,
  onFilterChange,
  photos,
  posts = [],
  viewMode = "photos",
  sortOrder = "desc",
  onSortChange,
  onCloseMobile,
}: AdvancedFilterBarProps) {
  const { t } = useLanguage();
  const sb = t.gallery.sidebar;
  const [isPersonalOpen, setIsPersonalOpen] = useState(
    PERSONAL_CATEGORIES.includes(filters.category),
  );
  const [showAllTags, setShowAllTags] = useState(false);
  const [tagSearch, setTagSearch] = useState("");

  // Calculate counts per category based on active view mode
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    if (viewMode === "stories" || viewMode === "map") {
      counts.all = posts.length;
      posts.forEach((p) => {
        const cat = p.category;
        if (cat) {
          counts[cat] = (counts[cat] || 0) + 1;
        }
      });
    } else {
      counts.all = photos.length;
      photos.forEach((p) => {
        const cat = p.category;
        if (cat) {
          counts[cat] = (counts[cat] || 0) + 1;
        }
      });
    }
    return counts;
  }, [photos, posts, viewMode]);

  // Years that actually have photos (or stories) in the current view, newest first
  const yearOptions = useMemo(() => {
    const items: { date?: string }[] = viewMode === "photos" ? photos : posts;
    const present = new Set<string>();
    items.forEach((item) => {
      const head = item.date?.split("-")[0] ?? "";
      const yr = head.length === 2 ? `20${head}` : head;
      if (yr.length === 4) present.add(yr);
    });
    return availableYears.filter((yr) => present.has(yr)).sort((a, b) => b.localeCompare(a));
  }, [photos, posts, viewMode, availableYears]);

  const cameraCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    photos.forEach((p) => {
      if (p.camera) counts[p.camera] = (counts[p.camera] || 0) + 1;
    });
    return counts;
  }, [photos]);

  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    photos.forEach((p) => p.tags?.forEach((tag) => (counts[tag] = (counts[tag] || 0) + 1)));
    return counts;
  }, [photos]);

  // Every available tag lands in exactly one group; tags not listed in TAG_CATEGORIES go to "Other"
  const tagGroups = useMemo(() => {
    const seen = new Set<string>();
    const groups: { group: string; tags: string[] }[] = [];
    for (const [group, tags] of Object.entries(TAG_CATEGORIES)) {
      const present = tags.filter((tag) => availableTags.includes(tag) && !seen.has(tag));
      present.forEach((tag) => seen.add(tag));
      if (present.length) groups.push({ group, tags: present });
    }
    const other = availableTags.filter((tag) => !seen.has(tag));
    if (other.length) groups.push({ group: "Other", tags: other });
    return groups.map((g) => ({
      ...g,
      tags: [...g.tags].sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0)),
    }));
  }, [availableTags, tagCounts]);

  const TOP_TAGS = 12;
  const topTags = useMemo(
    () => [...availableTags].sort((a, b) => (tagCounts[b] || 0) - (tagCounts[a] || 0)).slice(0, TOP_TAGS),
    [availableTags, tagCounts],
  );
  const tagQuery = tagSearch.trim().toLowerCase();

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFilterChange({ ...filters, tags: newTags });
  };

  const selectCategory = (cat: string) => {
    onFilterChange({ ...filters, category: cat });
    if (onCloseMobile) onCloseMobile();
  };

  const clearFilters = () => {
    onFilterChange({
      category: "all",
      camera: null,
      tags: [],
      year: "all",
      searchQuery: "",
      sortBy: filters.sortBy || "date-desc",
    });
  };

  const isPersonalActive = PERSONAL_CATEGORIES.includes(filters.category);
  const activeFiltersCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.camera && viewMode === "photos" ? 1 : 0) +
    (filters.year !== "all" ? 1 : 0) +
    (viewMode === "photos" ? filters.tags.length : 0) +
    (filters.searchQuery ? 1 : 0);

  // Commercial categories keep the order defined in COMMERCIAL_CATEGORIES
  const commercialList = useMemo(() => {
    return COMMERCIAL_CATEGORIES.filter(
      (c) =>
        c === "all" || categories.includes(c) || (categoryCounts[c] || 0) > 0,
    );
  }, [categories, categoryCounts]);

  // Filter available personal categories based on config/existence
  const personalList = PERSONAL_CATEGORIES.filter(
    (c) => categories.includes(c) || (categoryCounts[c] || 0) > 0,
  );

  return (
    <aside className="w-full flex flex-col gap-6 text-neutral-800 dark:text-neutral-200">
      {/* Header: the filter count and one way to clear everything */}
      <div className="space-y-3 px-1">
        <div className="flex h-7 items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{sb.filters}</h2>
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-neutral-600 dark:text-neutral-400 underline decoration-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 dark:hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {sb.clearAll} ({activeFiltersCount})
            </button>
          )}
        </div>
      </div>

      {/* SEARCH: free text across titles, places and stories in the current view */}
      <div className="relative px-1">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-neutral-500" />
        <input
          type="search"
          value={filters.searchQuery || ""}
          onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
          placeholder={
            viewMode === "photos"
              ? t.gallery.searchPhotosPlaceholder
              : viewMode === "stories"
                ? t.gallery.searchStoriesPlaceholder
                : t.gallery.searchMapPlaceholder
          }
          aria-label={t.gallery.openSearch}
          className="w-full h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-background dark:bg-neutral-950 pr-2 pl-9 text-[13px] text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-500 focus:border-amber-400 focus:outline-none"
        />
      </div>

      {/* 1. COMMERCIAL WORK (Primary Priority) */}
      <div className="space-y-2">
        <h3 className="px-1 text-[13px] font-medium text-neutral-600 dark:text-neutral-400">{t.gallery.clientWork}</h3>

        <nav className="flex flex-col gap-1.5">
          {commercialList.map((cat) => (
            <CategoryKey
              key={cat}
              label={t.gallery.tagCategories[cat as keyof typeof t.gallery.tagCategories] || cat}
              icon={getCategoryIcon(cat)}
              count={categoryCounts[cat] || 0}
              active={filters.category === cat}
              onSelect={() => selectCategory(cat)}
            />
          ))}
        </nav>
      </div>

      {/* 2. PERSONAL WORK: a native disclosure; its summary names the active category when closed */}
      <details
        open={isPersonalOpen}
        onToggle={(e) => setIsPersonalOpen(e.currentTarget.open)}
        className="group/personal"
      >
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-1 py-1 text-[13px] font-medium text-neutral-600 dark:text-neutral-400 transition-colors select-none hover:text-neutral-900 dark:hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 [&::-webkit-details-marker]:hidden">
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 -rotate-90 transition-transform group-open/personal:rotate-0 motion-reduce:transition-none"
          />
          <span>{sb.personalWork}</span>
          {isPersonalActive && !isPersonalOpen && (
            <span className="ml-auto truncate capitalize text-amber-700 dark:text-amber-400">{t.gallery.tagCategories[filters.category as keyof typeof t.gallery.tagCategories] || filters.category}</span>
          )}
        </summary>
        <div className="mt-2 space-y-1">
                {personalList.map((cat) => (
                  <CategoryKey
                    key={cat}
                    compact
                    label={t.gallery.tagCategories[cat as keyof typeof t.gallery.tagCategories] || cat}
                    icon={getCategoryIcon(cat)}
                    count={categoryCounts[cat] || 0}
                    active={filters.category === cat}
                    onSelect={() => selectCategory(cat)}
                  />
                ))}
        </div>
      </details>

      {/* SORT: newest / oldest first as two keys; the pressed one is the current order */}
      {onSortChange && (
        <div className="space-y-2 px-1">
          <h3 id="filter-sort-label" className="text-[13px] font-medium text-neutral-600 dark:text-neutral-400">{sb.sort}</h3>
          <KeySegment
            ariaLabelledBy="filter-sort-label"
            value={sortOrder}
            onChange={onSortChange}
            options={[
              { value: "desc", label: t.blog.newestFirst, icon: ArrowDown },
              { value: "asc", label: t.blog.oldestFirst, icon: ArrowUp },
            ]}
          />
        </div>
      )}

      {/* 3. YEAR: a keycap dropdown listing only years that have photos (or stories) in this view, newest first */}
      {yearOptions.length > 0 && (
        <div className="space-y-2 px-1">
          <h3 id="filter-year-label" className="text-[13px] font-medium text-neutral-600 dark:text-neutral-400">{sb.year}</h3>
          <YearKeySelect
            value={yearOptions.includes(filters.year) ? filters.year : "all"}
            years={yearOptions}
            anyLabel={sb.anyYear}
            onChange={(year) => onFilterChange({ ...filters, year })}
          />
        </div>
      )}

      {/* 4. CAMERA: few enough to list; each row a radio with its photo count */}
      {viewMode === "photos" && availableCameras.length > 0 && (
        <fieldset className="space-y-1.5 px-1">
          <legend className="mb-2 text-[13px] font-medium text-neutral-600 dark:text-neutral-400">{sb.camera}</legend>
          {[{ value: "all", label: sb.anyCamera, count: photos.length }, ...availableCameras.filter(Boolean).map((c) => ({ value: c, label: c, count: cameraCounts[c] || 0 })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))].map(
            (opt) => {
              const selected = (filters.camera ?? "all") === opt.value;
              return (
                <label
                  key={opt.value}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-black/[0.03] dark:hover:bg-white/5 has-focus-visible:outline-2 has-focus-visible:outline-amber-400"
                >
                  <input
                    type="radio"
                    name="filter-camera"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onFilterChange({ ...filters, camera: opt.value === "all" ? null : opt.value })}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="grid size-3.5 shrink-0 place-items-center rounded-full border border-neutral-500 peer-checked:border-amber-400 after:size-1.5 after:rounded-full after:bg-amber-400 after:opacity-0 peer-checked:after:opacity-100"
                  />
                  <span className={cn("min-w-0 flex-1 truncate", selected ? "text-neutral-900 dark:text-white" : "text-neutral-700 dark:text-neutral-300")}>
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-neutral-500 tabular-nums">{opt.count}</span>
                </label>
              );
            },
          )}
        </fieldset>
      )}

      {/* 5. TAGS: always visible; most-used first, grouped list on demand or while searching */}
      {viewMode === "photos" && availableTags.length > 0 && (
        <fieldset className="space-y-3 px-1">
          <legend className="mb-3 text-[13px] font-medium text-neutral-600 dark:text-neutral-400">{sb.tags}</legend>
          <div className="relative">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              value={tagSearch}
              onChange={(e) => setTagSearch(e.target.value)}
              placeholder={sb.searchTags}
              aria-label={sb.searchTags}
              className="w-full rounded-lg border border-neutral-200 dark:border-neutral-800 bg-background dark:bg-neutral-950 py-1.5 pr-2 pl-8 text-[13px] text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {tagQuery || showAllTags ? (
            (() => {
              const groups = tagGroups
                .map((g) => ({ ...g, tags: g.tags.filter((tag) => tag.toLowerCase().includes(tagQuery)) }))
                .filter((g) => g.tags.length > 0);
              if (groups.length === 0) {
                return <p className="text-[13px] text-neutral-500">{sb.noTagsMatch.replace("{query}", tagSearch.trim())}</p>;
              }
              return (
                <div className="space-y-3">
                  {groups.map((g) => (
                    <div key={g.group} className="space-y-1.5">
                      <p className="text-[12px] text-neutral-500 font-semibold">
                        {sb.tagGroups[g.group as keyof typeof sb.tagGroups] ?? g.group}
                      </p>
                      <TagPills tags={g.tags} selectedTags={filters.tags} counts={tagCounts} onToggle={toggleTag} />
                    </div>
                  ))}
                </div>
              );
            })()
          ) : (
            <TagPills tags={topTags} selectedTags={filters.tags} counts={tagCounts} onToggle={toggleTag} />
          )}

          {!tagQuery && availableTags.length > TOP_TAGS && (
            <button
              type="button"
              onClick={() => setShowAllTags((v) => !v)}
              aria-expanded={showAllTags}
              className="text-xs font-medium text-neutral-600 dark:text-neutral-400 underline decoration-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 dark:hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              {showAllTags ? sb.showFewerTags : sb.showAllTags.replace("{count}", String(availableTags.length))}
            </button>
          )}
        </fieldset>
      )}
    </aside>
  );
}

/** Tags are checkboxes: several can be on at once, and toggling one never closes the mobile drawer. */
function TagPills({
  tags,
  selectedTags,
  counts,
  onToggle,
}: {
  tags: string[];
  selectedTags: string[];
  counts: Record<string, number>;
  onToggle: (tag: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => {
        const selected = selectedTags.includes(tag);
        return (
          <label key={tag} className="cursor-pointer">
            <input type="checkbox" checked={selected} onChange={() => onToggle(tag)} className="peer sr-only" />
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber-400",
                selected
                  ? "border-amber-100 bg-amber-500 font-medium text-neutral-900"
                  : "border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-600 hover:text-neutral-900 dark:hover:text-white",
              )}
            >
              {selected && <Check aria-hidden className="size-3" />}{tag}
              <span className={cn("tabular-nums", selected ? "text-neutral-600" : "text-neutral-500")}>
                {counts[tag] || 0}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/**
 * One category as a socketed mechanical key with its photo count. `compact` is the denser
 * variant used inside "Personal work". Pressed (active) keys sink and read amber.
 */
function CategoryKey({
  label,
  icon: Icon,
  count,
  active,
  compact = false,
  onSelect,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count: number;
  active: boolean;
  compact?: boolean;
  onSelect: () => void;
}) {
  return (
    <div className={cn("p-1 rounded-xl", KEYCAP_SOCKET)}>
      <div
        className={cn(
          "p-px rounded-[9px] transition-all duration-150",
          active
            ? cn(keycapBezel(true), "translate-y-0.5")
            : cn(
                "bg-linear-to-b from-(--key-bezel-from) via-(--key-bezel-via) to-(--key-bezel-to) shadow-(--key-bezel-shadow)",
                "hover:from-(--key-bezel-hover-from) hover:to-(--key-bezel-hover-to) hover:translate-y-px active:translate-y-0.5",
              ),
        )}
      >
        <button
          type="button"
          aria-pressed={active}
          onClick={() => {
            playKeyPress();
            onSelect();
          }}
          className={cn(
            "group relative w-full flex items-center justify-between rounded-[7px] text-xs transition-all duration-150 text-left overflow-hidden cursor-pointer select-none",
            compact ? "px-2.5 py-1.5" : "px-3 py-2",
            active
              ? cn(keycapFace(true), "font-bold")
              : cn(
                  "bg-linear-to-b from-(--key-face-from) to-(--key-face-to) shadow-(--key-face-shadow) hover:text-(--key-text-hover)",
                  compact ? "text-neutral-600 dark:text-neutral-400" : "text-(--key-text)",
                ),
          )}
        >
          <div className={cn("relative z-10 flex items-center min-w-0", compact ? "gap-2" : "gap-2.5")}>
            <Icon
              className={cn(
                "shrink-0 transition-all duration-150",
                compact ? "w-3.5 h-3.5" : "w-4 h-4",
                active
                  ? "text-amber-700 dark:text-amber-400"
                  : compact
                    ? "text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
                    : "text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200",
              )}
            />
            <span className="truncate capitalize">{label}</span>
          </div>
          <span
            className={cn(
              "relative z-10 text-[10px] font-bold px-1.5 py-0.5 rounded-sm shrink-0 transition-colors border-b border-px",
              active
                ? "text-neutral-900 dark:text-neutral-100 font-bold border-black/10 dark:border-white/15"
                : "bg-black/5 dark:bg-black/50 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200 border-white/30",
            )}
          >
            {count}
          </span>
        </button>
      </div>
    </div>
  );
}

/**
 * Year picker as a socketed mechanical key that opens a list. The key reads pressed (amber)
 * while a specific year is selected; "any year" leaves it at rest.
 */
function YearKeySelect({
  value,
  years,
  anyLabel,
  onChange,
}: {
  value: string;
  years: string[];
  anyLabel: string;
  onChange: (year: string) => void;
}) {
  const active = value !== "all";
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={(year) => {
        playKeyPress();
        onChange(year);
      }}
    >
      <div className={cn("p-1 rounded-xl", KEYCAP_SOCKET)}>
        <div
          className={cn(
            "group p-px rounded-[9px] transition-all duration-150",
            keycapBezel(active),
            active ? "translate-y-0.5" : "hover:translate-y-px active:translate-y-0.5",
          )}
        >
          <SelectPrimitive.Trigger
            aria-labelledby="filter-year-label"
            className={cn(
              "relative w-full flex items-center justify-between gap-2 rounded-[7px] px-3 py-2 text-xs tabular-nums transition-all duration-150 cursor-pointer select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400",
              keycapFace(active),
              active ? "font-bold" : "hover:text-(--key-text-hover)",
            )}
          >
            <SelectPrimitive.Value />
            <SelectPrimitive.Icon asChild>
              <ChevronDown
                aria-hidden
                className={cn(
                  "size-4 shrink-0 transition-colors",
                  active ? "text-amber-700 dark:text-amber-400" : "text-neutral-600 dark:text-neutral-400",
                )}
              />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>
        </div>
      </div>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "z-60 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-y-auto rounded-xl border border-(--key-socket-border) p-1 shadow-lg",
            "bg-linear-to-b from-(--key-face-from) to-(--key-face-to)",
          )}
        >
          <SelectPrimitive.Viewport className="flex flex-col gap-1">
            {["all", ...years].map((year) => (
              <SelectPrimitive.Item
                key={year}
                value={year}
                className={cn(
                  "flex cursor-pointer select-none items-center justify-between gap-2 rounded-[7px] px-3 py-1.5 text-xs tabular-nums outline-none transition-colors",
                  "text-(--key-text) data-highlighted:bg-black/5 dark:data-highlighted:bg-white/10 data-highlighted:text-(--key-text-hover)",
                  "data-[state=checked]:font-bold data-[state=checked]:text-amber-700 dark:data-[state=checked]:text-amber-400",
                )}
              >
                <SelectPrimitive.ItemText>{year === "all" ? anyLabel : year}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check aria-hidden className="size-3.5" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
