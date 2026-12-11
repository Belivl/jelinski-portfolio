import { useState, useMemo, useEffect, useRef, lazy, Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BalancedMasonry } from "@/components/gallery/BalancedMasonry";
import type { BreakpointCols } from "@/lib/masonryLayout";
import { useImageAspectRatios } from "@/hooks/useImageAspectRatios";
import { useAllPhotosWithLoading } from "@/hooks/usePhotos";
import {
  AdvancedFilterBar,
  type FilterState,
} from "@/components/gallery/AdvancedFilterBar";
import { COMMERCIAL_CATEGORIES, normalizeCategory } from "@/components/gallery/categories";
import { PhotoLightbox } from "@/components/gallery/PhotoLightboxNew";
import { ViewModeSwitch } from "@/components/gallery/ViewModeSwitch";
import { SmartImage } from "@/components/ui/SmartImage";
import { PostCard, PostCardSkeleton } from "@/components/ui/PostCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLanguage } from "@/lib/LanguageContext";
import { siteConfig } from "@/config/site";
import { track } from "@/lib/analytics";
import { playKeyPress } from "@/lib/mechanicalAudio";
import { Button } from "@/components/ui/button";
import { getBlogPosts } from "@/lib/contentful";
import type { BlogPost } from "@/data/photos";
import {
  ArrowUp,
  SlidersHorizontal,
  X,
  Search,
  Columns3,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  GalleryVerticalEnd,
} from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupButton,
} from "@/components/ui/input-group";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";
import { getPageNumbers } from "@/lib/pagination";

// maplibre-gl is ~1 MB: load it only when someone opens the Map view
const BlogMap = lazy(() =>
  import("@/components/gallery/BlogMap").then((m) => ({ default: m.BlogMap })),
);

// Placeholder card shapes (width / height) while photos or their ratios load.
const SKELETON_SHAPES = Array.from(
  { length: 18 },
  (_, i) => [3 / 4, 16 / 9, 1][i % 3],
);

export function GalleryGrid() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  // ?category=<id> (e.g. from an offer's "View photos") opens that category's photos.
  const paramCategory = normalizeCategory(searchParams.get("category")?.trim() || undefined);

  // Read initial view mode from URL search param if present. Default: stories, or photos
  // when a category was requested (stories rarely cover one offer well).
  const paramView = searchParams.get("view");
  const initialView: "stories" | "photos" | "map" =
    paramView === "stories" || paramView === "map" || paramView === "photos"
      ? paramView
      : paramCategory
        ? "photos"
        : "stories";

  const [viewMode, setViewMode] = useState<"stories" | "photos" | "map">(
    initialView,
  );

  const [filters, setFilters] = useState<FilterState>({
    category: paramCategory ?? "all",
    camera: null,
    tags: [],
    year: "all",
    searchQuery: "",
  });

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null,
  );
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [gridColumns, setGridColumns] = useState<3 | 4 | 5 | 6>(4);
  const [storyColumns, setStoryColumns] = useState<2 | 3 | 4 | 5>(3);
  const [rawPosts, setPosts] = useState<BlogPost[]>([]);
  const [isPostsLoading, setIsPostsLoading] = useState(true);

  // Photos view pagination & viewport scroll anchor
  const gridTopRef = useRef<HTMLDivElement>(null);
  const paramPerPage = Number(searchParams.get("perPage"));
  const initialPerPage: 25 | 50 | 100 =
    paramPerPage === 25 || paramPerPage === 50 || paramPerPage === 100
      ? (paramPerPage as 25 | 50 | 100)
      : 50;
  const [photosPerPage, setPhotosPerPage] = useState<25 | 50 | 100>(
    initialPerPage,
  );

  const paramPage = Number(searchParams.get("page"));
  const [currentPage, setCurrentPage] = useState<number>(
    paramPage > 0 ? paramPage : 1,
  );

  // Fetch blog stories / postcards from Contentful or static source
  useEffect(() => {
    setIsPostsLoading(true);
    getBlogPosts()
      .then((data) => setPosts(data || []))
      .finally(() => setIsPostsLoading(false));
  }, []);

  // Synchronize view mode with URL search param
  const handleViewModeChange = (mode: "stories" | "photos" | "map") => {
    setViewMode(mode);
    track("gallery-view", { view: mode });
    if (mode === "stories" || mode === "map") {
      setFilters((prev) => ({ ...prev, tags: [] }));
    }
    setSearchParams((params) => {
      if (mode === "stories") {
        params.delete("view");
      } else {
        params.set("view", mode);
      }
      return params;
    });
  };

  const { photos: rawPhotos, isLoading: isPhotosLoading } = useAllPhotosWithLoading();

  // One id per category everywhere below (e.g. old "session" photos count as "portrait")
  const photos = useMemo(
    () => rawPhotos.map((p) => ({ ...p, category: normalizeCategory(p.category) })),
    [rawPhotos],
  );
  const posts = useMemo(
    () => rawPosts.map((p) => ({ ...p, category: normalizeCategory(p.category) })),
    [rawPosts],
  );

  // Extract categories based on developer configuration in siteConfig.gallery
  const categories: string[] = useMemo(() => {
    const configured = siteConfig.gallery.displayCategories;
    const photoCats = new Set<string>(photos.map((p) => p.category));
    const postCats = new Set<string>(
      posts.map((p) => p.category).filter((c): c is string => Boolean(c)),
    );

    if (!siteConfig.gallery.showEmptyCategories) {
      return configured.filter(
        (cat) => photoCats.has(cat) || postCats.has(cat),
      );
    }

    return Array.from(new Set([...configured, ...photoCats, ...postCats]));
  }, [photos, posts]);

  const cameras = useMemo(
    () => Array.from(new Set(photos.map((p) => p.camera))).sort(),
    [photos],
  );

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    photos.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    posts.forEach((p) => {
      const pTags = (p as any).tags;
      if (Array.isArray(pTags)) {
        pTags.forEach((t: string) => tags.add(t));
      }
    });
    return Array.from(tags).sort();
  }, [photos, posts]);

  // Extract all available years across photos and blog posts
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    photos.forEach((p) => {
      if (p.date) {
        const parts = p.date.split("-");
        const yr = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
        if (yr.length === 4) years.add(yr);
      }
    });
    posts.forEach((p) => {
      if (p.date) {
        const parts = p.date.split("-");
        const yr = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
        if (yr.length === 4) years.add(yr);
      }
    });
    return Array.from(years).sort().reverse();
  }, [photos, posts]);

  // Filter and sort Photos
  const filteredPhotos = useMemo(() => {
    return photos
      .filter((photo) => {
        // Year filter
        if (filters.year !== "all" && photo.date) {
          const parts = photo.date.split("-");
          const yr = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
          if (yr !== filters.year) return false;
        }

        // Search query filter
        if (filters.searchQuery && filters.searchQuery.trim() !== "") {
          const q = filters.searchQuery.toLowerCase();
          const matchTitle = (photo.title || "").toLowerCase().includes(q);
          const matchCategory = (photo.category || "")
            .toLowerCase()
            .includes(q);
          const matchTags = photo.tags.some((t) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchCategory && !matchTags) return false;
        }

        // Category filter
        // "all" = all commercial and events categories (Client, Event, Wedding, Birthday, Party, Social Event, Portrait Session)
        // Personal/artistic categories are shown only when the user explicitly clicks on them in the sidemenu
        if (filters.category !== "all") {
          if (photo.category !== filters.category) return false;
        } else {
          // In "all" default mode, only include commercial/event photos
          const isCommercial = COMMERCIAL_CATEGORIES.includes(photo.category);
          if (!isCommercial) return false;
        }

        // Camera filter
        if (filters.camera && photo.camera !== filters.camera) return false;

        // Tags filter (match ALL selected tags)
        if (filters.tags.length > 0) {
          const hasAllTags = filters.tags.every((tag) =>
            photo.tags.includes(tag),
          );
          if (!hasAllTags) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const parseDate = (dateStr: string | undefined) => {
          if (!dateStr) return new Date(0);
          const parts = dateStr.split("-");
          const year = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
          return new Date(`${year}-${parts[1]}-${parts[2]}`);
        };

        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);

        return sortOrder === "desc"
          ? dateB.getTime() - dateA.getTime()
          : dateA.getTime() - dateB.getTime();
      });
  }, [filters, photos, sortOrder]);

  // Filter and sort Blog Posts / Postcards
  const filteredPosts = useMemo(() => {
    return posts
      .filter((post) => {
        // Year filter
        if (filters.year !== "all" && post.date) {
          const parts = post.date.split("-");
          const yr = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
          if (yr !== filters.year) return false;
        }

        // Search query filter
        if (filters.searchQuery && filters.searchQuery.trim() !== "") {
          const q = filters.searchQuery.toLowerCase();
          const matchTitle = (post.title || "").toLowerCase().includes(q);
          const matchCategory = (post.category || "").toLowerCase().includes(q);
          const matchPlace = (post.place || "").toLowerCase().includes(q);
          const postTags = (post as any).tags;
          const matchTags =
            Array.isArray(postTags) &&
            postTags.some((t: string) => t.toLowerCase().includes(q));
          if (!matchTitle && !matchCategory && !matchPlace && !matchTags)
            return false;
        }

        // Category filter
        // "all" = commercial and events only; personal work shown when explicitly clicked in sidebar
        if (filters.category !== "all") {
          if (post.category !== filters.category) return false;
        } else {
          // If the post has a category and it's not commercial, don't show on default "all"
          if (post.category && !COMMERCIAL_CATEGORIES.includes(post.category)) {
            return false;
          }
        }

        // Tags filter
        if (filters.tags.length > 0) {
          const postTags = (post as any).tags;
          const hasAllTags =
            Array.isArray(postTags) &&
            filters.tags.every((tag) => postTags.includes(tag));
          if (!hasAllTags) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const parseDate = (dateStr: string) => {
          const parts = dateStr.split("-");
          const year = parts[0].length === 2 ? `20${parts[0]}` : parts[0];
          return new Date(`${year}-${parts[1]}-${parts[2]}`);
        };

        const dateA = parseDate(a.date);
        const dateB = parseDate(b.date);

        return sortOrder === "desc"
          ? dateB.getTime() - dateA.getTime()
          : dateA.getTime() - dateB.getTime();
      });
  }, [posts, filters, sortOrder]);

  // Postcard deal-in animation. A category switch re-keys the grid so the whole
  // set is dealt again; other filters only animate the cards that come and go.
  const reduceMotion = useReducedMotion();

  // Dynamic breakpoint columns based on user selection
  const masonryBreakpoints = useMemo((): BreakpointCols => {
    switch (gridColumns) {
      case 3:
        return { default: 3, "1400": 3, "1024": 2, "640": 2 };
      case 4:
        return { default: 4, "1400": 4, "1100": 3, "768": 2, "500": 2 };
      case 5:
        return { default: 5, "1500": 4, "1100": 3, "768": 2, "500": 2 };
      case 6:
        return { default: 6, "1600": 5, "1300": 4, "900": 3, "600": 2 };
    }
  }, [gridColumns]);

  // Photos pagination computations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPhotos.length / photosPerPage),
  );
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const startIndex = (validCurrentPage - 1) * photosPerPage;
  const endIndex = Math.min(startIndex + photosPerPage, filteredPhotos.length);

  const paginatedPhotos = useMemo(() => {
    return filteredPhotos.slice(startIndex, endIndex);
  }, [filteredPhotos, startIndex, endIndex]);

  // Aspect ratios drive shortest-column placement in BalancedMasonry.
  const paginatedUrls = useMemo(
    () => paginatedPhotos.map((p) => p.url),
    [paginatedPhotos],
  );
  const { ratios: photoRatios, ready: photoRatiosReady } =
    useImageAspectRatios(paginatedUrls);

  // Reset page when filters or sort change; keep the category in the URL so it can be shared
  useEffect(() => {
    setCurrentPage(1);
    setSearchParams(
      (params) => {
        params.delete("page");
        if (filters.category === "all") params.delete("category");
        else params.set("category", filters.category);
        return params;
      },
      { replace: true },
    );
  }, [filters, sortOrder]);

  // Which categories people filter by (skip the initial value, it came from the URL)
  const lastTrackedCategory = useRef(filters.category);
  useEffect(() => {
    if (filters.category === lastTrackedCategory.current) return;
    lastTrackedCategory.current = filters.category;
    track("gallery-filter", { category: filters.category });
  }, [filters.category]);

  // Handle deep linking for photos and match pagination page
  useEffect(() => {
    const photoId = searchParams.get("photoId");
    if (photoId) {
      const index = filteredPhotos.findIndex((p) => p.id === photoId);
      if (index !== -1) {
        setSelectedPhotoIndex(index);
        const targetPage = Math.floor(index / photosPerPage) + 1;
        if (targetPage !== currentPage) {
          setCurrentPage(targetPage);
        }
      }
    }
  }, [searchParams, filteredPhotos, photosPerPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    playKeyPress(60);
    setSearchParams((params) => {
      if (page === 1) {
        params.delete("page");
      } else {
        params.set("page", String(page));
      }
      return params;
    });
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handlePerPageChange = (count: 25 | 50 | 100) => {
    setPhotosPerPage(count);
    setCurrentPage(1);
    playKeyPress(60);
    setSearchParams((params) => {
      params.delete("page");
      if (count === 50) {
        params.delete("perPage");
      } else {
        params.set("perPage", String(count));
      }
      return params;
    });
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCloseLightbox = () => {
    setSelectedPhotoIndex(null);
    setSearchParams((params) => {
      params.delete("photoId");
      return params;
    });
  };

  const activeFiltersCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.camera && viewMode === "photos" ? 1 : 0) +
    (filters.year !== "all" ? 1 : 0) +
    (viewMode === "photos" ? filters.tags.length : 0) +
    (filters.searchQuery ? 1 : 0);

  /** Sort by time with a hover tip: in the mobile sticky bar and in the desktop toolbar. */
  const sortButton = (
    <Tooltip>
      <TooltipTrigger asChild>
        <KeyCapButton
          size="icon"
          socketClassName="h-11 w-12"
          onClick={() => {
            setSortOrder(sortOrder === "desc" ? "asc" : "desc");
          }}
          aria-label={t.gallery.sortByTime}
        >
          <ArrowUp
            className={cn(
              "w-3.5 h-3.5 transition-transform duration-200",
              sortOrder === "desc" && "rotate-180",
            )}
          />
        </KeyCapButton>
      </TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="text-[11px] bg-background dark:bg-neutral-950 border border-black/10 dark:border-white/15 text-neutral-800 dark:text-neutral-200"
      >
        {sortOrder === "desc" ? t.blog.newestFirst : t.blog.oldestFirst}
      </TooltipContent>
    </Tooltip>
  );

  return (
    <div className="pb-16">
      {/* Mobile Drawer Filter Trigger */}
      <div className="lg:hidden mb-6 flex items-center justify-between gap-3 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md p-3 rounded-2xl border border-neutral-200 dark:border-neutral-800 sticky top-20 z-30">
        <KeyCapButton
          size="sm"
          socketClassName="inline-flex lg:hidden"
          onClick={() => setIsMobileDrawerOpen(true)}
          aria-label={t.gallery.filterWork}
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-700 dark:text-neutral-300" />
            <span>{t.gallery.filterWork}</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-amber-400 text-black font-bold text-[10px] flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </div>
        </KeyCapButton>

        {/* View mode switch (icons) and sort, side by side (mobile) */}
        <div className="flex items-center gap-2">
          <ViewModeSwitch
            value={viewMode}
            onChange={handleViewModeChange}
            compact
          />
          {sortButton}
        </div>
      </div>

      {/* Main Split Layout: Left Sticky Sidebar (desktop) + Right Grid */}
      <div className="flex flex-col lg:flex-row items-start gap-8 xl:gap-10">
        {/* Desktop Sticky Left Sidebar (~300px) */}
        <div className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-28 self-start max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 custom-scrollbar">
          <div className="bg-white/70 dark:bg-neutral-900/60 backdrop-blur-md p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl">
            <AdvancedFilterBar
              categories={categories}
              availableCameras={cameras}
              availableTags={allTags}
              availableYears={availableYears}
              filters={filters}
              onFilterChange={setFilters}
              photos={photos}
              posts={posts}
              viewMode={viewMode}
            />
          </div>
        </div>

        {/* Right Content Column */}
        <div ref={gridTopRef} className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Gallery Toolbar: Sleek shadcn Component Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 p-2 rounded-2xl bg-white dark:bg-neutral-900 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-lg text-neutral-800 dark:text-neutral-200">
            {/* Left: view mode switch */}
            <ViewModeSwitch
              value={viewMode}
              onChange={handleViewModeChange}
              // Below lg the sticky bar already has the icon-only switch
              className="hidden lg:inline-flex h-11 shrink-0"
            />

            {/* Center: shadcn InputGroup Search */}
            <div className="relative flex-1 min-w-32 max-w-full">
              <InputGroup className="h-11 bg-black/5 dark:bg-black/40 border-black/10 dark:border-white/10 rounded-md focus-within:border-black/15 dark:focus-within:border-white/20 focus-within:bg-black/10 dark:focus-within:bg-black/70 transition-all">
                <InputGroupAddon
                  align="inline-start"
                  className="pl-3 text-neutral-600 dark:text-neutral-400"
                >
                  <Search className="w-4 h-4 pointer-events-none" />
                </InputGroupAddon>
                <InputGroupInput
                  value={filters.searchQuery || ""}
                  onChange={(e) =>
                    setFilters({ ...filters, searchQuery: e.target.value })
                  }
                  placeholder={
                    viewMode === "photos"
                      ? t.gallery.searchPhotosPlaceholder
                      : viewMode === "stories"
                        ? t.gallery.searchStoriesPlaceholder
                        : t.gallery.searchMapPlaceholder
                  }
                  className="h-11 text-xs text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-500"
                />
                {filters.searchQuery && (
                  <InputGroupAddon align="inline-end" className="pr-2">
                    <InputGroupButton
                      size="icon-xs"
                      variant="ghost"
                      onClick={() =>
                        setFilters({ ...filters, searchQuery: "" })
                      }
                      className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10"
                      title={t.gallery.clearSearch}
                    >
                      <X className="w-3.5 h-3.5" />
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </div>

            {/* Right: Grouped Controls (Images Per Page, Columns Dropdown & Sort by Time Button) */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Images Per Page Dropdown (25 / 50 / 100) */}
              {viewMode === "photos" && (
                <Tooltip>
                  <DropdownMenu>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <KeyCapButton
                          size="md"
                          socketClassName="h-11 w-fit"
                          aria-label={t.gallery.imagesPerPage}
                        >
                          <div className="flex items-center gap-1.5 text-xs">
                            <GalleryVerticalEnd className="w-4 h-4 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200" />
                            <span className="font-bold text-neutral-600 dark:text-neutral-400">
                              {photosPerPage}
                            </span>

                            <span className="text-[10px] text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-800 dark:group-hover:text-neutral-200 uppercase tracking-wider hidden xs:inline">
                              / {t.gallery.page}
                            </span>
                            <ChevronDown className="w-3 h-3 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-400 transition-colors" />
                          </div>
                        </KeyCapButton>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent
                      side="bottom"
                      className="text-[11px] bg-background dark:bg-neutral-950 border border-black/10 dark:border-white/15 text-neutral-800 dark:text-neutral-200"
                    >
                      {t.gallery.imagesPerPage}
                    </TooltipContent>
                    <DropdownMenuContent
                      align="end"
                      className="bg-neutral-950/95 backdrop-blur-xl border-black/10 dark:border-white/10 text-neutral-800 dark:text-neutral-200 min-w-32 p-1 z-50 shadow-xl"
                    >
                      <DropdownMenuRadioGroup
                        value={String(photosPerPage)}
                        onValueChange={(val) => {
                          handlePerPageChange(Number(val) as 25 | 50 | 100);
                        }}
                      >
                        {([25, 50, 100] as const).map((count) => (
                          <DropdownMenuRadioItem
                            key={count}
                            value={String(count)}
                            className="text-xs cursor-pointer py-1.5 px-2.5 rounded-md focus:bg-black/5 dark:focus:bg-white/10 focus:text-neutral-900 dark:focus:text-white flex items-center justify-between"
                          >
                            <span>
                              {count} {t.gallery.photosCount}
                            </span>
                            {photosPerPage === count && (
                              <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                                ✓
                              </span>
                            )}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </Tooltip>
              )}

              {/* Column Selector Dropdown Menu */}
              {(viewMode === "photos" || viewMode === "stories") && (
                <div className="hidden sm:block">
                  <Tooltip>
                    <DropdownMenu>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <KeyCapButton
                            size="md"
                            socketClassName="h-11 w-fit"
                            aria-label={t.gallery.sortByTime}
                          >
                            <div className="flex items-center gap-2">
                              <Columns3 className="w-3.5 h-3.5 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-500 transition-all duration-300" />
                              <span>
                                {viewMode === "photos"
                                  ? gridColumns
                                  : storyColumns}
                              </span>
                              <ChevronDown className="w-3 h-3 text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-600 dark:group-hover:text-neutral-400 transition-colors" />
                            </div>
                          </KeyCapButton>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        className="text-[11px] bg-background dark:bg-neutral-950 border border-black/10 dark:border-white/15 text-neutral-800 dark:text-neutral-200"
                      >
                        {t.gallery.columnLayout}
                      </TooltipContent>
                      <DropdownMenuContent
                        align="end"
                        className="bg-neutral-950/95 backdrop-blur-xl border-black/10 dark:border-white/10 text-neutral-800 dark:text-neutral-200 min-w-28 p-1 z-50 shadow-xl"
                      >
                        <DropdownMenuRadioGroup
                          value={String(
                            viewMode === "photos" ? gridColumns : storyColumns,
                          )}
                          onValueChange={(val) => {
                            const num = Number(val);
                            if (viewMode === "photos")
                              setGridColumns(num as 3 | 4 | 5 | 6);
                            else setStoryColumns(num as 2 | 3 | 4 | 5);
                          }}
                        >
                          {(viewMode === "photos"
                            ? [3, 4, 5, 6]
                            : [2, 3, 4, 5]
                          ).map((col) => (
                            <DropdownMenuRadioItem
                              key={col}
                              value={String(col)}
                              className="text-xs cursor-pointer py-1.5 px-2.5 rounded-md focus:bg-black/5 dark:focus:bg-white/10 focus:text-neutral-900 dark:focus:text-white"
                            >
                              {col} {t.gallery.cols}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </Tooltip>
                </div>
              )}

              {/* Sort by time (desktop; on mobile it sits in the sticky bar) */}
              <div className="hidden lg:flex">{sortButton}</div>
            </div>
          </div>
          {/* Cross-Fading View Modes */}
          <AnimatePresence mode="wait">
            {viewMode === "photos" ? (
              /* VIEW 1: MASONRY PHOTOS GRID */
              <motion.div
                key="view-photos"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                {isPhotosLoading ||
                (paginatedPhotos.length > 0 && !photoRatiosReady) ? (
                  /* Photo Grid Skeletons with proper aspect ratios */
                  <BalancedMasonry
                    items={SKELETON_SHAPES.slice(0, gridColumns * 3)}
                    breakpointCols={masonryBreakpoints}
                    getKey={(_, i) => `photo-skeleton-${i}`}
                    getAspectRatio={(ratio) => ratio}
                    className="-ml-3 md:-ml-4 z-0"
                    columnClassName="pl-3 md:pl-4 bg-clip-padding"
                    renderItem={(_, i) => (
                      <div
                        key={`photo-skeleton-${i}`}
                        className="overflow-hidden rounded-xl mb-3 md:mb-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800/80 p-0"
                      >
                        <Skeleton
                          className={cn(
                            "w-full rounded-none",
                            i % 3 === 0 && "aspect-3/4",
                            i % 3 === 1 && "aspect-video",
                            i % 3 === 2 && "aspect-square",
                          )}
                        />
                      </div>
                    )}
                  />
                ) : paginatedPhotos.length > 0 ? (
                  <>
                    <BalancedMasonry
                      items={paginatedPhotos}
                      breakpointCols={masonryBreakpoints}
                      getKey={(photo, pageIndex) =>
                        photo.id ||
                        photo.url ||
                        `photo-${startIndex + pageIndex}`
                      }
                      getAspectRatio={(photo) => photoRatios.get(photo.url)}
                      fallbackAspectRatio={1.5}
                      className="-ml-3 md:-ml-4 z-0"
                      columnClassName="pl-3 md:pl-4 bg-clip-padding"
                      renderItem={(photo, pageIndex) => {
                        const globalIndex = startIndex + pageIndex;
                        const ratio = photoRatios.get(photo.url);
                        return (
                          <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{
                              duration: 0.35,
                              delay: Math.min(pageIndex * 0.02, 0.4),
                            }}
                            style={ratio ? { aspectRatio: ratio } : undefined}
                            className="group relative cursor-pointer overflow-hidden rounded-xl mb-3 md:mb-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800/80 shadow-md hover:ring hover:ring-neutral-500 transition-all"
                            onClick={() => {
                              setSelectedPhotoIndex(globalIndex);
                              track("photo-open", { category: photo.category });
                            }}
                          >
                            <SmartImage
                              src={photo.url}
                              alt={photo.title || "Photo"}
                              width={800}
                              priority={pageIndex < 6}
                              objectTop={photo.objectTop}
                              showAltOnHover={false}
                              className={cn(
                                "w-full object-cover transition-transform duration-700 group-hover:scale-103 opacity-95 group-hover:opacity-100",
                                ratio ? "h-full" : "h-auto",
                              )}
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 md:p-5 pointer-events-none">
                              <span className="text-amber-400 text-xs  font-bold mb-1 uppercase tracking-wider">
                                {t.gallery.tagCategories[
                                  (
                                    photo.category || ""
                                  ).toLowerCase() as keyof typeof t.gallery.tagCategories
                                ] || photo.category}
                              </span>
                              <h3 className="text-white text-sm md:text-base font-bold leading-snug">
                                {photo.title || "Photo"}
                              </h3>
                            </div>
                          </motion.div>
                        );
                      }}
                    />

                    {/* Pagination Bar */}
                    {totalPages > 1 && (
                      <div className="pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/5 dark:border-white/5">
                        {/* Left: Summary text */}
                        <div className="text-xs text-neutral-600 dark:text-neutral-400">
                          <span>
                            {t.gallery.showingPhotos
                              ? t.gallery.showingPhotos
                                  .replace("{start}", String(startIndex + 1))
                                  .replace("{end}", String(endIndex))
                                  .replace(
                                    "{total}",
                                    String(filteredPhotos.length),
                                  )
                              : `Showing ${startIndex + 1}–${endIndex} of ${filteredPhotos.length} photos`}
                          </span>
                        </div>

                        {/* Center: KeyCap Pagination Buttons */}
                        <KeyCapSocket className="flex-wrap items-center gap-1 p-1 max-w-full">
                          {/* Previous Page */}
                          <KeyCapButton
                            size="icon-sm"
                            withSocket={false}
                            disabled={validCurrentPage <= 1}
                            onClick={() =>
                              handlePageChange(validCurrentPage - 1)
                            }
                            aria-label={t.gallery.prevPage || "Previous page"}
                            className={cn(
                              "w-9 h-9",
                              validCurrentPage <= 1 &&
                                "opacity-40 cursor-not-allowed pointer-events-none",
                            )}
                          >
                            <ChevronLeft className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                          </KeyCapButton>

                          {/* Numbered Pages & Ellipses */}
                          {getPageNumbers(validCurrentPage, totalPages).map(
                            (p, idx) => {
                              if (p === "ellipsis") {
                                return (
                                  <div
                                    key={`ellipsis-${idx}`}
                                    className="w-7 h-9 flex items-center justify-center text-neutral-500 text-xs select-none"
                                  >
                                    …
                                  </div>
                                );
                              }

                              const isCurrent = p === validCurrentPage;
                              return (
                                <KeyCapButton
                                  key={`page-${p}`}
                                  size="icon-sm"
                                  withSocket={false}
                                  variant={isCurrent ? "gold" : "dark"}
                                  onClick={() => handlePageChange(p)}
                                  aria-label={`Page ${p}`}
                                  aria-current={isCurrent ? "page" : undefined}
                                  className={cn(
                                    "w-9 h-9 text-xs font-semibold",
                                    isCurrent && "font-black",
                                  )}
                                >
                                  <span>{p}</span>
                                </KeyCapButton>
                              );
                            },
                          )}

                          {/* Next Page */}
                          <KeyCapButton
                            size="icon-sm"
                            withSocket={false}
                            disabled={validCurrentPage >= totalPages}
                            onClick={() =>
                              handlePageChange(validCurrentPage + 1)
                            }
                            aria-label={t.gallery.nextPage || "Next page"}
                            className={cn(
                              "w-9 h-9",
                              validCurrentPage >= totalPages &&
                                "opacity-40 cursor-not-allowed pointer-events-none",
                            )}
                          >
                            <ChevronRight className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                          </KeyCapButton>
                        </KeyCapSocket>

                        {/* Right: Per-Page Dropdown inside bottom bar */}
                        <div className="flex"></div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-20 text-neutral-600 dark:text-neutral-400 w-full bg-neutral-900/30 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <p className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
                      {t.gallery.noPhotosFound}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                      {t.gallery.noPhotosSubtext}
                    </p>
                    <Button
                      onClick={() =>
                        setFilters({
                          category: "all",
                          camera: null,
                          tags: [],
                          year: "all",
                          searchQuery: "",
                        })
                      }
                      className="mt-4 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-8 px-4 rounded-xl"
                    >
                      {t.blog.clearAllFilters}
                    </Button>
                  </div>
                )}
              </motion.div>
            ) : viewMode === "stories" ? (
              /* VIEW 2: POSTCARDS & STORIES CHRONOLOGICAL GRID */
              <motion.div
                key="view-stories"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
              >
                {isPostsLoading ? (
                  <div
                    className={cn(
                      "grid gap-2 md:gap-3 perspective-1000",
                      storyColumns === 2 && "grid-cols-1 md:grid-cols-2",
                      storyColumns === 3 &&
                        "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
                      storyColumns === 4 &&
                        "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
                      storyColumns === 5 &&
                        "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
                    )}
                  >
                    {Array.from({ length: storyColumns * 2 }).map((_, i) => (
                      <PostCardSkeleton
                        key={`story-skeleton-${i}`}
                        columns={storyColumns}
                      />
                    ))}
                  </div>
                ) : filteredPosts.length > 0 ? (
                  <motion.div
                    key={`stories-${filters.category}`}
                    className={cn(
                      "relative grid gap-2 md:gap-3 perspective-1000",
                      storyColumns === 2 && "grid-cols-1 md:grid-cols-2",
                      storyColumns === 3 &&
                        "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
                      storyColumns === 4 &&
                        "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
                      storyColumns === 5 &&
                        "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
                    )}
                  >
                    <AnimatePresence mode="popLayout" initial={true}>
                      {filteredPosts.map((post, idx) => {
                        // Alternate the tilt so the stack looks hand-dealt
                        const tilt = idx % 2 === 0 ? -3 : 2.5;
                        return (
                          <motion.div
                            key={post.id}
                            layout={!reduceMotion}
                            initial={
                              reduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, y: -28, rotate: tilt, rotateX: 18, scale: 0.94 }
                            }
                            animate={{ opacity: 1, y: 0, rotate: 0, rotateX: 0, scale: 1 }}
                            exit={
                              reduceMotion
                                ? { opacity: 0, transition: { duration: 0.15 } }
                                : {
                                    opacity: 0,
                                    y: 12,
                                    rotate: -tilt,
                                    scale: 0.9,
                                    transition: { duration: 0.2, ease: "easeIn" },
                                  }
                            }
                            transition={{
                              type: "spring",
                              stiffness: 260,
                              damping: 24,
                              delay: reduceMotion ? 0 : Math.min(idx * 0.045, 0.45),
                              opacity: {
                                duration: 0.25,
                                delay: reduceMotion ? 0 : Math.min(idx * 0.045, 0.45),
                              },
                              layout: { type: "spring", stiffness: 380, damping: 36 },
                            }}
                            style={{ transformPerspective: 1000 }}
                          >
                            <PostCard post={post} columns={storyColumns} />
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <div className="text-center py-20 text-neutral-600 dark:text-neutral-400 w-full bg-neutral-900/30 rounded-2xl border border-neutral-200 dark:border-neutral-800">
                    <p className="text-lg font-semibold text-neutral-700 dark:text-neutral-300">
                      {t.gallery.noStoriesFound}
                    </p>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                      {t.gallery.noStoriesSubtext}
                    </p>
                    <Button
                      onClick={() =>
                        setFilters({
                          category: "all",
                          camera: null,
                          tags: [],
                          year: "all",
                          searchQuery: "",
                        })
                      }
                      className="mt-4 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-8 px-4 rounded-xl"
                    >
                      {t.blog.clearAllFilters}
                    </Button>
                  </div>
                )}
              </motion.div>
            ) : (
              /* VIEW 3: INTERACTIVE MAP EXPLORER */
              <motion.div
                key="view-map"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
                className="w-full rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-2xl"
              >
                <Suspense fallback={<Skeleton className="w-full h-[70vh]" />}>
                  <BlogMap posts={filteredPosts} />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Drawer / Slide-Over Modal */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileDrawerOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />

            {/* Drawer Sheet */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute inset-y-0 left-0 w-4/5 max-w-sm bg-background dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800 p-5 overflow-y-auto shadow-2xl flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
                  <span className="font-bold text-sm text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                    {t.gallery.portfolioFilter}
                  </span>
                  <button
                    onClick={() => setIsMobileDrawerOpen(false)}
                    className="p-1 rounded-lg text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <AdvancedFilterBar
                  categories={categories}
                  availableCameras={cameras}
                  availableTags={allTags}
                  availableYears={availableYears}
                  filters={filters}
                  onFilterChange={setFilters}
                  photos={photos}
                  posts={posts}
                  viewMode={viewMode}
                  onCloseMobile={() => setIsMobileDrawerOpen(false)}
                />
              </div>

              <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 mt-6">
                <Button
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-10 rounded-xl"
                >
                  {t.gallery.showResults.replace(
                    "{count}",
                    String(
                      viewMode === "photos"
                        ? filteredPhotos.length
                        : filteredPosts.length,
                    ),
                  )}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lightbox Modal */}
      <AnimatePresence
        mode="wait"
        initial={false}
        onExitComplete={() => setSelectedPhotoIndex(null)}
      >
        {selectedPhotoIndex !== null && (
          <PhotoLightbox
            key="lightbox-modal"
            photos={filteredPhotos}
            currentIndex={selectedPhotoIndex}
            onClose={handleCloseLightbox}
            onIndexChange={(index) => setSelectedPhotoIndex(index)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
