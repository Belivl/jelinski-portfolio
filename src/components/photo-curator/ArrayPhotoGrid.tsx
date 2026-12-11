import { useState } from "react";
import { Reorder } from "motion/react";
import {
  GripVertical,
  Trash2,
  Copy,
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowRightLeft,
  Sparkles,
} from "lucide-react";
import { SmartImage } from "@/components/ui/SmartImage";
import { Button } from "@/components/ui/button";
import type { CuratorPhoto, ArrayType, ShowcaseCategoryId } from "./types";
import { ARRAY_METADATA, SHOWCASE_CATEGORY_META } from "./types";

interface ArrayPhotoGridProps {
  photos: CuratorPhoto[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onReorder: (newPhotos: CuratorPhoto[]) => void;
  onDeletePhoto: (index: number) => void;
  onDuplicatePhoto: (index: number) => void;
  onMoveToArray: (photo: CuratorPhoto, targetArray: ArrayType) => void;
  onMoveToShowcaseCategory?: (
    photo: CuratorPhoto,
    targetCategory: ShowcaseCategoryId,
  ) => void;
  activeShowcaseCategory?: ShowcaseCategoryId;
  onOpenAddModal: () => void;
  currentArrayType: ArrayType;
}

export function ArrayPhotoGrid({
  photos,
  selectedIndex,
  onSelectIndex,
  onReorder,
  onDeletePhoto,
  onDuplicatePhoto,
  onMoveToArray,
  onMoveToShowcaseCategory,
  activeShowcaseCategory,
  onOpenAddModal,
  currentArrayType,
}: ArrayPhotoGridProps) {
  const [filterQuery, setFilterQuery] = useState("");
  const [activeTransferMenuIndex, setActiveTransferMenuIndex] = useState<
    number | null
  >(null);

  const handleMoveUp = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === 0) return;
    const newPhotos = [...photos];
    const item = newPhotos.splice(index, 1)[0];
    newPhotos.splice(index - 1, 0, item);
    onReorder(newPhotos);
    onSelectIndex(index - 1);
  };

  const handleMoveDown = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === photos.length - 1) return;
    const newPhotos = [...photos];
    const item = newPhotos.splice(index, 1)[0];
    newPhotos.splice(index + 1, 0, item);
    onReorder(newPhotos);
    onSelectIndex(index + 1);
  };

  const otherArrayTypes: ArrayType[] = (
    ["hero", "featured", "cta", "stories"] as ArrayType[]
  ).filter((t) => t !== currentArrayType);

  const otherShowcaseCategories: ShowcaseCategoryId[] = (
    ["events", "portraits", "sessions", "weddings"] as ShowcaseCategoryId[]
  ).filter(
    (c) => !(currentArrayType === "featured" && c === activeShowcaseCategory),
  );

  return (
    <div className="flex flex-col h-full bg-neutral-950 border-r border-neutral-800 text-neutral-100">
      {/* Grid Header & Quick Tools */}
      <div className="p-4 border-b border-neutral-800 bg-neutral-900/60 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Array Items
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {photos.length}
            </span>
          </div>

          <Button
            onClick={onOpenAddModal}
            size="sm"
            className="bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs h-8 px-3 rounded-lg flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Add Photo
          </Button>
        </div>

        <input
          type="text"
          placeholder="Filter in current array..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-amber-500/40"
        />
      </div>

      {/* Sortable List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filterQuery.trim() === "" ? (
          <Reorder.Group
            axis="y"
            values={photos}
            onReorder={onReorder}
            className="space-y-2"
          >
            {photos.map((photo, index) => {
              const isSelected = selectedIndex === index;
              const fileName =
                photo.url.split("/").pop()?.split("?")[0] || `Image ${index}`;

              return (
                <Reorder.Item
                  key={photo.id}
                  value={photo}
                  className={`group relative flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-neutral-800/90 border-amber-500/80 shadow-md ring-1 ring-amber-500/30"
                      : "bg-neutral-900/60 border-neutral-800/80 hover:bg-neutral-900 hover:border-neutral-700"
                  }`}
                  onClick={() => onSelectIndex(index)}
                  whileDrag={{ scale: 1.02, boxShadow: "0 10px 25px rgba(0,0,0,0.5)" }}
                >
                  {/* Drag Grip */}
                  <div
                    className="touch-none cursor-grab active:cursor-grabbing p-1 text-neutral-500 hover:text-neutral-300 transition-colors"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>

                  {/* Prominent Index Badge */}
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 border ${
                      isSelected
                        ? "bg-amber-500 text-black border-amber-400 shadow-sm"
                        : "bg-neutral-800 text-neutral-300 border-neutral-700"
                    }`}
                  >
                    #{index}
                  </div>

                  {/* Thumbnail */}
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-neutral-700/80 bg-black">
                    <SmartImage
                      src={photo.url}
                      alt={`Photo ${index}`}
                      className="w-full h-full object-cover"
                      objectPosition={photo.objectPosition}
                      objectTop={photo.objectTop}
                      transformation={[{ width: 100, height: 100, quality: 75 }]}
                    />
                    {photo.objectPosition && (
                      <div
                        className="absolute bottom-0.5 right-0.5 bg-black/80 text-[8px] px-1 rounded text-amber-400"
                        title={`object-position: ${photo.objectPosition}`}
                      >
                        Pos
                      </div>
                    )}
                  </div>

                  {/* Meta & Info */}
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-neutral-200 truncate">
                        {photo.title || fileName}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      {photo.place && (
                        <span className="text-[10px] text-neutral-400 truncate max-w-[90px]">
                          {photo.place}
                        </span>
                      )}
                      {photo.orientation && (
                        <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                          {photo.orientation === "landscape" ? "L" : "P"}
                        </span>
                      )}
                      <span className="text-[10px] text-neutral-400">
                        {photo.objectPosition ? (
                          <span className="text-amber-400/90 font-medium">
                            {photo.objectPosition}
                          </span>
                        ) : (
                          "default pos"
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      onClick={(e) => handleMoveUp(index, e)}
                      disabled={index === 0}
                      title="Move Up"
                      className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-700/50 disabled:opacity-20 disabled:hover:bg-transparent"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleMoveDown(index, e)}
                      disabled={index === photos.length - 1}
                      title="Move Down"
                      className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-700/50 disabled:opacity-20 disabled:hover:bg-transparent"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    {/* Transfer to another array dropdown toggle */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTransferMenuIndex(
                            activeTransferMenuIndex === index ? null : index,
                          );
                        }}
                        title="Copy/Move to another array"
                        className="p-1 rounded text-neutral-400 hover:text-amber-400 hover:bg-neutral-700/50"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                      </button>

                      {activeTransferMenuIndex === index && (
                        <div
                          className="absolute right-0 top-full mt-1 z-50 w-48 bg-neutral-900 border border-neutral-700 rounded-xl shadow-xl py-1 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-neutral-400 border-b border-neutral-800">
                            Send / Copy To
                          </div>
                          {otherArrayTypes
                            .filter((t) => t !== "featured")
                            .map((target) => (
                              <button
                                key={target}
                                onClick={() => {
                                  onMoveToArray(photo, target);
                                  setActiveTransferMenuIndex(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-neutral-800 flex items-center justify-between text-neutral-200"
                              >
                                <span>{ARRAY_METADATA[target].name}</span>
                                <Sparkles className="w-3 h-3 text-amber-400" />
                              </button>
                            ))}
                          {onMoveToShowcaseCategory && (
                            <>
                              <div className="px-2.5 py-1 mt-1 text-[10px] uppercase font-bold text-purple-400 border-t border-b border-neutral-800">
                                Showcase Category
                              </div>
                              {otherShowcaseCategories.map((catId) => (
                                <button
                                  key={catId}
                                  onClick={() => {
                                    onMoveToShowcaseCategory(photo, catId);
                                    setActiveTransferMenuIndex(null);
                                  }}
                                  className="w-full text-left px-3 py-1.5 hover:bg-neutral-800 flex items-center justify-between text-neutral-200"
                                >
                                  <span>
                                    {SHOWCASE_CATEGORY_META[catId].label}
                                  </span>
                                  <Sparkles className="w-3 h-3 text-purple-400" />
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicatePhoto(index);
                      }}
                      title="Duplicate in array"
                      className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-700/50"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeletePhoto(index);
                      }}
                      title="Remove from array"
                      className="p-1 rounded text-neutral-400 hover:text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        ) : (
          /* Filtered non-draggable view */
          <div className="space-y-2">
            {photos
              .map((photo, originalIndex) => ({ photo, originalIndex }))
              .filter(
                ({ photo }) =>
                  photo.url.toLowerCase().includes(filterQuery.toLowerCase()) ||
                  (photo.title &&
                    photo.title
                      .toLowerCase()
                      .includes(filterQuery.toLowerCase())) ||
                  (photo.place &&
                    photo.place
                      .toLowerCase()
                      .includes(filterQuery.toLowerCase())),
              )
              .map(({ photo, originalIndex }) => {
                const isSelected = selectedIndex === originalIndex;
                const fileName =
                  photo.url.split("/").pop()?.split("?")[0] ||
                  `Image ${originalIndex}`;

                return (
                  <div
                    key={photo.id}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-neutral-800 border-amber-500"
                        : "bg-neutral-900/60 border-neutral-800 hover:bg-neutral-900"
                    }`}
                    onClick={() => onSelectIndex(originalIndex)}
                  >
                    <div className="w-7 h-7 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs font-bold text-neutral-300">
                      #{originalIndex}
                    </div>

                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-700 bg-black shrink-0">
                      <SmartImage
                        src={photo.url}
                        alt=""
                        className="w-full h-full object-cover"
                        objectPosition={photo.objectPosition}
                      />
                    </div>

                    <div className="flex-1 min-w-0 pr-1">
                      <div className="text-xs font-semibold truncate text-neutral-200">
                        {photo.title || fileName}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        {photo.objectPosition || "default"}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1 opacity-80 hover:opacity-100 transition-opacity shrink-0">
                      {/* Transfer to another array dropdown toggle */}
                      <div className="relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTransferMenuIndex(
                              activeTransferMenuIndex === originalIndex ? null : originalIndex,
                            );
                          }}
                          title="Copy/Move to another array"
                          className="p-1 rounded text-neutral-400 hover:text-amber-400 hover:bg-neutral-700/50"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                        </button>

                        {activeTransferMenuIndex === originalIndex && (
                          <div
                            className="absolute right-0 top-full mt-1 z-50 w-44 bg-neutral-900 border border-neutral-700 rounded-xl shadow-xl py-1 text-xs"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-neutral-400 border-b border-neutral-800">
                              Send / Copy To
                            </div>
                            {otherArrayTypes.map((target) => (
                              <button
                                key={target}
                                onClick={() => {
                                  onMoveToArray(photo, target);
                                  setActiveTransferMenuIndex(null);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-neutral-800 flex items-center justify-between text-neutral-200"
                              >
                                <span>{ARRAY_METADATA[target].name}</span>
                                <Sparkles className="w-3 h-3 text-amber-400" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicatePhoto(originalIndex);
                        }}
                        title="Duplicate in array"
                        className="p-1 rounded text-neutral-400 hover:text-white hover:bg-neutral-700/50"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePhoto(originalIndex);
                        }}
                        title="Remove from array"
                        className="p-1 rounded text-neutral-400 hover:text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {photos.length === 0 && (
          <div className="py-12 px-4 text-center text-neutral-500 text-xs border border-dashed border-neutral-800 rounded-xl">
            This array has no photos. Click "Add Photo" to populate it.
          </div>
        )}
      </div>
    </div>
  );
}
