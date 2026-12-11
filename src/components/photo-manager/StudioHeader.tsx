import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DevBackToHub, DevQuickSwitcher } from "@/components/dev/DevNav";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Camera,
  Copy,
  Download,
  RefreshCcw,
  Search,
  CheckSquare,
  Square,
  UploadCloud,
  Zap,
  Database,
  Sparkles,
  Layers,
} from "lucide-react";
import { ActionTooltip } from "./ActionTooltip";
import { CATEGORIES } from "./types";
import type { CopiedPhotoAttributesBuffer } from "./types";

export interface StudioHeaderProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filterCategory: string;
  setFilterCategory: (val: string) => void;
  filterTag: string;
  setFilterTag: (val: string) => void;
  sortBy: "date" | "title" | "category";
  setSortBy: (val: "date" | "title" | "category") => void;
  filterIncomplete: boolean;
  setFilterIncomplete: (val: boolean) => void;
  bulkMode: boolean;
  setBulkMode: (val: boolean) => void;
  selectedPhotos: Set<string>;
  setSelectedPhotos: (val: Set<string>) => void;
  selectedPhotoId: string | null;
  copiedPhotoBuffer: CopiedPhotoAttributesBuffer | null;
  setCopiedPhotoBuffer: (val: CopiedPhotoAttributesBuffer | null) => void;
  applyCopiedAttributesToBulk: () => void;
  dirtyIds: Set<string>;
  isSaving: boolean;
  isSyncing: boolean;
  saveChanges: () => void;
  resetChanges: () => void;
  deduplicateDatabase: () => void;
  copyToClipboard: () => void;
  downloadJSON: () => void;
  missingPhotos: Array<{ url: string; title?: string }>;
  addAllMissing: () => void;
  missingArchivePhotos: Array<{ url: string; title?: string }>;
  seedDatabase: () => void;
  mergeArchiveMetadata: () => void;
  allUsedTags: string[];
  setCurrentPage: (page: number) => void;
}

export function StudioHeader({
  searchQuery,
  setSearchQuery,
  filterCategory,
  setFilterCategory,
  filterTag,
  setFilterTag,
  sortBy,
  setSortBy,
  filterIncomplete,
  setFilterIncomplete,
  bulkMode,
  setBulkMode,
  selectedPhotos,
  setSelectedPhotos,
  selectedPhotoId,
  copiedPhotoBuffer,
  setCopiedPhotoBuffer,
  applyCopiedAttributesToBulk,
  dirtyIds,
  isSaving,
  isSyncing,
  saveChanges,
  resetChanges,
  deduplicateDatabase,
  copyToClipboard,
  downloadJSON,
  missingPhotos,
  addAllMissing,
  missingArchivePhotos,
  seedDatabase,
  mergeArchiveMetadata,
  allUsedTags,
  setCurrentPage,
}: StudioHeaderProps) {
  return (
    <header className="h-12 border-b border-white/10 px-3 flex items-center justify-between gap-3 shrink-0 bg-neutral-900/90 backdrop-blur-xl z-20 text-xs">
      {/* Left Section: Nav & Studio Title */}
      <div className="flex items-center gap-2.5 shrink-0">
        <DevBackToHub />
        <DevQuickSwitcher />
        <div className="h-4 w-px bg-white/10 hidden sm:block" />
        <div className="flex items-center gap-2 shrink-0">
          <Camera className="w-3.5 h-3.5 text-blue-400" />
          <h1 className="text-xs font-bold tracking-tight text-white hidden md:block uppercase">
            Photo manager
          </h1>
          {dirtyIds.size > 0 && (
            <Badge
              variant="gold"
              className="text-[10px] px-2 py-0.5 animate-pulse"
            >
              {dirtyIds.size} unsaved
            </Badge>
          )}
          {isSyncing && (
            <Badge
              variant="outline"
              className="text-[10px] border-amber-500/40 text-amber-400 animate-pulse"
            >
              Syncing...
            </Badge>
          )}
          {copiedPhotoBuffer && (
            <Badge
              variant="gold"
              className="gap-1 text-[10px] px-2 py-0.5"
            >
              <Copy className="w-3 h-3" />
              Buffer: "{copiedPhotoBuffer?.sourceTitle}"
              <ActionTooltip label="Clear buffer">
                <button
                  onClick={() => setCopiedPhotoBuffer(null)}
                  className="ml-1 hover:text-red-950 font-bold cursor-pointer"
                >
                  ×
                </button>
              </ActionTooltip>
            </Badge>
          )}
        </div>
      </div>

      {/* Center Section: Full Available Width Search Input */}
      <div className="relative flex-1 min-w-[220px] max-w-2xl mx-1">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
        <Input
          type="text"
          placeholder="Search catalog by title, camera, place, or tags..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="h-8 pl-8 pr-3 bg-neutral-950/90 border-white/15 text-xs text-white placeholder:text-neutral-500 focus-visible:border-amber-500 shadow-inner font-sans rounded-lg"
        />
      </div>

      {/* Right Section: Filtering, Controls & Studio Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Select
          value={filterCategory}
          onValueChange={(val) => {
            setFilterCategory(val);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="h-8 bg-neutral-950/90 border-white/15 text-xs font-medium text-neutral-200 hover:text-white w-fit">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-900/95 backdrop-blur-xl border-white/15 text-white text-xs ">
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat} className="capitalize text-xs">
                {cat.replace("-", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filterTag}
          onValueChange={(val) => {
            setFilterTag(val);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="h-8 bg-neutral-950/90 border-white/15 text-xs font-medium text-neutral-200 hover:text-white w-fit">
            <SelectValue placeholder="Tag" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-900/95 backdrop-blur-xl border-white/15 text-white max-h-60 text-xs">
            <SelectItem value="all">All tags</SelectItem>
            {allUsedTags.map((tag) => (
              <SelectItem key={tag} value={tag} className="text-xs">
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
          <SelectTrigger className="h-8 bg-neutral-950/90 border-white/15 text-xs font-medium text-neutral-200 hover:text-white w-fit">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-900/95 backdrop-blur-xl border-white/15 text-white text-xs">
            <SelectItem value="date">Sort: Date</SelectItem>
            <SelectItem value="title">Sort: Title</SelectItem>
            <SelectItem value="category">Sort: Category</SelectItem>
          </SelectContent>
        </Select>

        <ActionTooltip label="Filter entries with missing metadata">
          <button
            onClick={() => {
              setFilterIncomplete(!filterIncomplete);
              setCurrentPage(1);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs border transition-all active:scale-[0.96] duration-100 ease-out cursor-pointer ${
              filterIncomplete
                ? "bg-amber-500 text-black border-amber-400 font-bold shadow-sm"
                : "border-white/15 bg-neutral-950/90 text-neutral-300 hover:text-white hover:border-white/30"
            }`}
          >
            Incomplete
          </button>
        </ActionTooltip>

        <Separator orientation="vertical" className="h-5 mx-0.5 bg-white/15" />

        <ActionTooltip label="Toggle Bulk / Multi-Select Mode">
          <Button
            variant={bulkMode ? "gold" : "outline"}
            size="sm"
            onClick={() => {
              const nextBulk = !bulkMode;
              setBulkMode(nextBulk);
              if (!nextBulk) {
                setSelectedPhotos(new Set());
              } else if (selectedPhotoId) {
                setSelectedPhotos(new Set([selectedPhotoId]));
              }
            }}
            className="h-8 px-2.5 gap-1.5 text-xs font-medium active:scale-[0.96] transition-transform duration-100 ease-out border-white/15"
          >
            {bulkMode ? (
              <CheckSquare className="w-3.5 h-3.5 text-black" />
            ) : (
              <Square className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>Bulk</span>
          </Button>
        </ActionTooltip>

        {bulkMode && copiedPhotoBuffer && selectedPhotos.size > 0 && (
          <ActionTooltip
            label={`Paste copied attributes from "${copiedPhotoBuffer?.sourceTitle}" to ${selectedPhotos.size} photos`}
          >
            <Button
              variant="gold"
              size="sm"
              onClick={applyCopiedAttributesToBulk}
              className="h-8 px-2.5 gap-1.5 text-xs font-medium shadow-md active:scale-[0.96] transition-transform duration-100 ease-out"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Paste ({selectedPhotos.size})</span>
            </Button>
          </ActionTooltip>
        )}

        <Separator orientation="vertical" className="h-5 mx-0.5 bg-white/15" />

        <ActionTooltip label="Save pending changes to database">
          <Button
            size="sm"
            variant="gold"
            onClick={saveChanges}
            disabled={dirtyIds.size === 0 || isSaving}
            className="h-8 px-3 text-xs font-bold shadow-lg gap-1.5 active:scale-[0.96] transition-transform duration-100 ease-out"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Save ({dirtyIds.size})</span>
          </Button>
        </ActionTooltip>

        <ActionTooltip label="Reset pending changes">
          <Button
            variant="outline"
            size="sm"
            onClick={resetChanges}
            disabled={dirtyIds.size === 0}
            className="h-8 px-2 text-red-400 border-red-900/50 hover:bg-red-950/80 active:scale-[0.96] transition-transform duration-100 ease-out"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </Button>
        </ActionTooltip>

        <Separator orientation="vertical" className="h-5 mx-0.5 bg-white/15" />

        <ActionTooltip label="Deduplicate database entries">
          <Button
            variant="ghost"
            size="icon"
            onClick={deduplicateDatabase}
            className="h-8 w-8 text-neutral-400 hover:text-white active:scale-[0.96] transition-transform duration-100 ease-out"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
          </Button>
        </ActionTooltip>

        <ActionTooltip label="Copy TS photo array">
          <Button
            variant="ghost"
            size="icon"
            onClick={copyToClipboard}
            className="h-8 w-8 text-neutral-400 hover:text-white active:scale-[0.96] transition-transform duration-100 ease-out"
          >
            <Copy className="w-3.5 h-3.5" />
          </Button>
        </ActionTooltip>

        <ActionTooltip label="Export dataset JSON">
          <Button
            variant="ghost"
            size="icon"
            onClick={downloadJSON}
            className="h-8 w-8 text-neutral-400 hover:text-white active:scale-[0.96] transition-transform duration-100 ease-out"
          >
            <Download className="w-3.5 h-3.5" />
          </Button>
        </ActionTooltip>

        {missingPhotos.length > 0 && (
          <ActionTooltip
            label={`Batch import ${missingPhotos.length} new blog photos`}
          >
            <Button
              variant="gold"
              size="sm"
              onClick={addAllMissing}
              className="h-8 px-2.5 text-xs gap-1 active:scale-[0.96] transition-transform duration-100 ease-out"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>+{missingPhotos.length} Blog</span>
            </Button>
          </ActionTooltip>
        )}

        {missingArchivePhotos.length > 0 && (
          <>
            <ActionTooltip
              label={`Import ${missingArchivePhotos.length} photos from archive`}
            >
              <Button
                variant="outline"
                size="sm"
                onClick={seedDatabase}
                className="h-8 px-2.5 text-xs border-blue-500/40 text-blue-400 gap-1"
              >
                <Database className="w-3.5 h-3.5" />
                <span>+{missingArchivePhotos.length}</span>
              </Button>
            </ActionTooltip>
            <ActionTooltip label="Merge archive metadata to DB">
              <Button
                variant="outline"
                size="sm"
                onClick={mergeArchiveMetadata}
                className="h-8 px-2.5 text-xs border-purple-500/40 text-purple-400 gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Merge</span>
              </Button>
            </ActionTooltip>
          </>
        )}
      </div>
    </header>
  );
}
