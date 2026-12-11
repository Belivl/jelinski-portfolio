import { useState, useMemo, useEffect, useRef } from "react";
import { useAllPhotos } from "@/hooks/usePhotos";
import { photoData as staticPhotos } from "@/data/photos";
import { SmartImage } from "@/components/ui/SmartImage";
import {
  X,
  Search,
  Plus,
  Link as LinkIcon,
  Check,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";

interface AddPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPhoto: (
    url: string,
    meta?: {
      title?: string;
      place?: string;
      blogPostId?: string;
      objectPosition?: string;
    },
  ) => void;
  currentUrls: string[];
}

const PAGE_SIZE = 48;

export function AddPhotoModal({
  isOpen,
  onClose,
  onAddPhoto,
  currentUrls,
}: AddPhotoModalProps) {
  const dynamicPhotos = useAllPhotos();
  const allPhotos = dynamicPhotos.length > 0 ? dynamicPhotos : staticPhotos;

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [customUrl, setCustomUrl] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  // Debounce search input for silky-smooth typing without lag
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setVisibleCount(PAGE_SIZE);
    }, 150);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // Reset pagination when category changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (gridContainerRef.current) {
      gridContainerRef.current.scrollTop = 0;
    }
  }, [selectedCategory]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allPhotos.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["all", ...Array.from(set)];
  }, [allPhotos]);

  const currentUrlsNormalized = useMemo(() => {
    return new Set(currentUrls.map((u) => u.split("?")[0]));
  }, [currentUrls]);

  const filteredPhotos = useMemo(() => {
    const searchLower = debouncedSearch.toLowerCase();
    return allPhotos.filter((p) => {
      const matchesSearch =
        !searchLower ||
        (p.title && p.title.toLowerCase().includes(searchLower)) ||
        (p.place && p.place.toLowerCase().includes(searchLower)) ||
        (p.tags &&
          p.tags.some((t) => t.toLowerCase().includes(searchLower))) ||
        p.url.toLowerCase().includes(searchLower);

      const matchesCat =
        selectedCategory === "all" || p.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  }, [allPhotos, debouncedSearch, selectedCategory]);

  const visiblePhotos = useMemo(() => {
    return filteredPhotos.slice(0, visibleCount);
  }, [filteredPhotos, visibleCount]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (
      target.scrollHeight - target.scrollTop <= target.clientHeight + 400 &&
      visibleCount < filteredPhotos.length
    ) {
      setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredPhotos.length));
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    onAddPhoto(customUrl.trim());
    setCustomUrl("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-4xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-neutral-100"
        >
          {/* Header */}
          <div className="p-5 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div>
                <h3 className="text-lg font-bold">Add photo</h3>
                <p className="text-xs text-neutral-400">
                  Pick from your catalog or paste a direct image URL
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Direct URL Form */}
          <div className="p-4 border-b border-neutral-800 bg-neutral-950/60">
            <form onSubmit={handleAddCustom} className="flex gap-2">
              <div className="relative flex-1">
                <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="url"
                  placeholder="Paste direct image URL (https://ik.imagekit.io/...)"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500/50"
                />
              </div>
              <Button
                type="submit"
                disabled={!customUrl.trim()}
                className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 rounded-xl text-sm"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add URL
              </Button>
            </form>
          </div>

          {/* Search & Filter */}
          <div className="p-4 border-b border-neutral-800/80 flex flex-wrap gap-3 items-center justify-between">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Search catalog by title, location, tag..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-neutral-700"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors shrink-0 ${
                    selectedCategory === cat
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-neutral-800/60 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Grid with Progressive Rendering / Lazy Load */}
          <div
            ref={gridContainerRef}
            onScroll={handleScroll}
            className="p-6 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 content-start"
          >
            {visiblePhotos.map((photo, idx) => {
              const cleanUrl = photo.url.split("?")[0];
              const isAlreadyIn = currentUrlsNormalized.has(cleanUrl);

              return (
                <div
                  key={photo.id || photo.url || idx}
                  className="group relative w-full aspect-square rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950 cursor-pointer transition-all hover:border-amber-500/60 hover:shadow-xl hover:shadow-amber-500/10 shrink-0 select-none mb-36"
                  onClick={() => {
                    onAddPhoto(photo.url, {
                      title: photo.title,
                      place: photo.place,
                      blogPostId: photo.blogPostId,
                      objectPosition: photo.objectPosition,
                    });
                  }}
                >
                  <SmartImage
                    src={photo.url}
                    alt={photo.title || ""}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    transformation={[{ width: 280, height: 280, quality: 75 }]}
                    showAltOnHover={false}
                  />

                  {isAlreadyIn && (
                    <div className="absolute top-2.5 left-2.5 z-20 bg-emerald-500/90 backdrop-blur-xs text-white rounded-md px-2 py-0.5 text-[10px] font-bold flex items-center gap-1 shadow-md">
                      <Check className="w-3 h-3" /> In Array
                    </div>
                  )}

                  <div className="absolute inset-0 z-20 bg-linear-to-t from-black/85 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 pointer-events-none">
                    <span className="text-xs font-semibold text-white truncate">
                      {photo.title || "Untitled"}
                    </span>
                    <span className="text-[10px] text-amber-400 capitalize">
                      {photo.category || "photo"}
                    </span>
                    <div className="mt-2 flex items-center justify-center gap-1.5 bg-amber-500 text-black py-1.5 rounded-lg text-xs font-bold shadow-md">
                      <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add
                    </div>
                  </div>
                </div>
              );
            })}

            {visiblePhotos.length < filteredPhotos.length && (
              <div className="col-span-full py-4 text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setVisibleCount((prev) =>
                      Math.min(prev + PAGE_SIZE, filteredPhotos.length),
                    )
                  }
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Load more ({filteredPhotos.length - visiblePhotos.length} remaining)
                </Button>
              </div>
            )}

            {filteredPhotos.length === 0 && (
              <div className="col-span-full py-16 text-center text-neutral-500 text-sm">
                No matching photos found in catalog.
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-800 flex justify-between items-center bg-neutral-950/60 text-xs text-neutral-400">
            <span>
              Showing {visiblePhotos.length} of {filteredPhotos.length} matching photos ({allPhotos.length} total)
            </span>
            <Button
              variant="outline"
              onClick={onClose}
              className="border-neutral-800 text-neutral-300 hover:bg-neutral-800"
            >
              Done
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
