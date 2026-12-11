import React from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CheckSquare,
  Square,
  LayoutGrid,
  List,
  Copy,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ActionTooltip } from "./ActionTooltip";
import { CATEGORIES } from "./types";
import type { Photo } from "./types";

export interface PhotoListPanelProps {
  filteredPhotos: Photo[];
  paginatedPhotos: Photo[];
  selectedPhotoId: string | null;
  selectedPhotos: Set<string>;
  bulkMode: boolean;
  dirtyIds: Set<string>;
  gridColumns: 1 | 2;
  setGridColumns: (cols: 1 | 2) => void;
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  totalPages: number;
  filterCategory?: string;
  setFilterCategory?: (val: string) => void;
  handlePhotoClick: (
    photoId: string,
    index: number,
    isShiftKey: boolean,
  ) => void;
  handleMouseDown: (photoId: string, index: number) => void;
  handleMouseUp: () => void;
  handleMouseLeave: () => void;
  isLongPressActive: React.MutableRefObject<boolean>;
  copyPhotoAttributes: (photo: Photo) => void;
}

export function PhotoListPanel({
  filteredPhotos,
  paginatedPhotos,
  selectedPhotoId,
  selectedPhotos,
  bulkMode,
  dirtyIds,
  gridColumns,
  setGridColumns,
  currentPage,
  setCurrentPage,
  totalPages,
  filterCategory,
  setFilterCategory,
  handlePhotoClick,
  handleMouseDown,
  handleMouseUp,
  handleMouseLeave,
  isLongPressActive,
  copyPhotoAttributes,
}: PhotoListPanelProps) {
  return (
    <div className="flex flex-col h-full bg-neutral-950/60">
      <div className="p-3.5 border-b border-white/10 bg-neutral-900/80 sticky top-0 z-10 flex justify-between items-center">
        <div>
          <h2 className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            Photos
          </h2>
          <span className="text-[10px] text-neutral-500">
            {filteredPhotos.length} photos
          </span>
        </div>
        <div className="flex bg-neutral-950 rounded-lg p-0.5 border border-white/10">
          <ActionTooltip label="List View">
            <button
              onClick={() => setGridColumns(1)}
              className={`p-1.5 rounded transition-all active:scale-[0.96] cursor-pointer ${
                gridColumns === 1
                  ? "bg-amber-500 text-black shadow-md"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </ActionTooltip>
          <ActionTooltip label="Grid View">
            <button
              onClick={() => setGridColumns(2)}
              className={`p-1.5 rounded transition-all active:scale-[0.96] cursor-pointer ${
                gridColumns === 2
                  ? "bg-amber-500 text-black shadow-md"
                  : "text-neutral-500 hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </ActionTooltip>
        </div>
      </div>

      {/* Category Quick Filter Pills Bar */}
      {setFilterCategory && (
        <div className="px-3 py-2 border-b border-white/10 bg-neutral-950/90 flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
          <button
            onClick={() => {
              setFilterCategory("all");
              setCurrentPage(1);
            }}
            className={`text-[10px] px-2 py-0.5 rounded-md border whitespace-nowrap transition-all ${
              !filterCategory || filterCategory === "all"
                ? "bg-amber-500 text-black font-bold border-amber-400"
                : "bg-neutral-900 text-neutral-400 border-white/10 hover:text-white hover:border-white/20"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => {
            const isActive = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setFilterCategory(cat);
                  setCurrentPage(1);
                }}
                className={`text-[10px] px-2 py-0.5 rounded-md border whitespace-nowrap transition-all capitalize ${
                  isActive
                    ? "bg-amber-500 text-black font-bold border-amber-400"
                    : "bg-neutral-900 text-neutral-400 border-white/10 hover:text-white hover:border-white/20"
                }`}
              >
                {cat.replace("-", " ")}
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`flex-1 overflow-y-auto p-2.5 space-y-2 ${
          gridColumns === 1
            ? "space-y-2"
            : "grid grid-cols-2 gap-2 content-start space-y-0"
        }`}
      >
        <AnimatePresence mode="popLayout">
          {paginatedPhotos.map((photo, index) => {
            const photoId = photo.id || (photo as any)._id || `photo-${index}`;
            const isSelected =
              selectedPhotoId === photoId ||
              (photo.id && selectedPhotoId === photo.id) ||
              ((photo as any)._id && selectedPhotoId === (photo as any)._id);
            const isInBulk =
              selectedPhotos.has(photoId) ||
              (photo.id && selectedPhotos.has(photo.id)) ||
              ((photo as any)._id && selectedPhotos.has((photo as any)._id));
            const isDirty =
              dirtyIds.has(photoId) ||
              (photo.id && dirtyIds.has(photo.id)) ||
              ((photo as any)._id && dirtyIds.has((photo as any)._id));

            return (
              <motion.div
                key={photoId}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", duration: 0.35, bounce: 0 }}
                className={`group relative rounded-2xl cursor-pointer transition-colors duration-200 select-none ${
                  isSelected
                    ? "bg-amber-500/15 border-amber-500/80 shadow-[0_0_20px_rgba(245,158,11,0.18)] border ring-1 ring-amber-500/30"
                    : isInBulk
                      ? "bg-amber-500/15 border-amber-400 ring-2 ring-amber-400/60 border"
                      : "bg-neutral-900/50 hover:bg-neutral-800/70 border border-white/10 hover:border-white/20 backdrop-blur-sm"
                } ${gridColumns === 1 ? "p-2" : "p-1.5"}`}
                onMouseDown={() => handleMouseDown(photoId, index)}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onClick={(e) => {
                  if (isLongPressActive.current) {
                    isLongPressActive.current = false;
                    return;
                  }
                  handlePhotoClick(photoId, index, e.shiftKey);
                }}
              >
                <div
                  className={`flex ${
                    gridColumns === 1
                      ? "items-center gap-2.5"
                      : "flex-col gap-1.5 text-center"
                  }`}
                >
                  {gridColumns === 2 && bulkMode && (
                    <div className="flex items-center justify-start w-full px-0.5">
                      <div
                        className={`p-0.5 rounded transition-all flex items-center gap-1 ${
                          isInBulk
                            ? "text-amber-400 font-bold"
                            : "text-neutral-500 hover:text-neutral-300"
                        }`}
                      >
                        {isInBulk ? (
                          <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <Square className="w-3.5 h-3.5" />
                        )}
                        <span className="text-[10px]">Select</span>
                      </div>
                    </div>
                  )}

                  {gridColumns === 1 && bulkMode && (
                    <div className="shrink-0">
                      <div
                        className={`p-0.5 rounded transition-all ${
                          isInBulk
                            ? "text-amber-400 font-bold"
                            : "text-neutral-500 hover:text-neutral-300"
                        }`}
                      >
                        {isInBulk ? (
                          <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                        ) : (
                          <Square className="w-3.5 h-3.5" />
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className={`relative rounded-xl overflow-hidden shrink-0 shadow-md ring-1 ring-white/10 ${
                      gridColumns === 1 ? "w-12 h-12" : "w-full aspect-square"
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.title || "Photo"}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex items-center justify-between gap-1">
                    <div className="min-w-0">
                      <div
                        className={`font-medium truncate text-xs ${
                          isSelected ? "text-amber-400 font-bold" : "text-white"
                        }`}
                      >
                        {photo.title || "Untitled"}
                      </div>
                      <div className="text-[10px] text-neutral-500 mt-0.5 uppercase tracking-wider truncate">
                        {photo.category} • {photo.tags.length} tags
                      </div>
                    </div>

                    <ActionTooltip
                      label={`Copy DB attributes from "${photo.title || "Untitled"}"`}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          copyPhotoAttributes(photo);
                        }}
                        aria-label={`Copy DB attributes from "${photo.title || "Untitled"}"`}
                        className="p-1 rounded text-neutral-500 hover:text-amber-400 hover:bg-neutral-800 transition-colors opacity-0 group-hover:opacity-100 shrink-0 active:scale-[0.96] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </ActionTooltip>
                  </div>
                  {isDirty && (
                    <div className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,1)] shrink-0" />
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-white/10 bg-neutral-900/90 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="h-7 w-7 text-neutral-400"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-7 w-7 text-neutral-400"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
          </div>

          <span className="text-[10px] text-neutral-400 uppercase">
            {currentPage} / {totalPages}
          </span>

          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-7 w-7 text-neutral-400"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="h-7 w-7 text-neutral-400"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
