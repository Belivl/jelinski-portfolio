import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  HERO_IMAGES,
  CLIENT_SHOWCASE_CATEGORIES,
  ctaPhotos,
} from "@/data/home";
import { getBlogPosts } from "@/lib/contentful";
import { storyCovers } from "@/data/storyCovers";
import {
  type ArrayType,
  type ShowcaseCategoryId,
  type CuratorPhoto,
  type PreviewMode,
  ARRAY_METADATA,
  SHOWCASE_CATEGORY_META,
  normalizeToArrayItems,
  normalizeShowcasePhotos,
  serializeToHomePhotoItems,
  serializeToShowcasePhotos,
} from "@/components/photo-curator/types";
import { ArrayPhotoGrid } from "@/components/photo-curator/ArrayPhotoGrid";
import { PositionEditor } from "@/components/photo-curator/PositionEditor";
import { LiveSectionPreview } from "@/components/photo-curator/LiveSectionPreview";
import { AddPhotoModal } from "@/components/photo-curator/AddPhotoModal";
import {
  Save,
  RotateCcw,
  Code2,
  Layers,
  Copy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DevBackToHub, DevQuickSwitcher, useDevEscapeToHub } from "@/components/dev/DevNav";

const buildInitialShowcaseState = (): Record<
  ShowcaseCategoryId,
  CuratorPhoto[]
> => {
  const initial: Record<ShowcaseCategoryId, CuratorPhoto[]> = {
    events: [],
    portraits: [],
    sessions: [],
    weddings: [],
  };
  for (const cat of CLIENT_SHOWCASE_CATEGORIES) {
    initial[cat.id] = normalizeShowcasePhotos(cat.photos, cat.id);
  }
  return initial;
};

export function DebugImagePosition() {
  useDevEscapeToHub();
  // Local Array States (Hero, Client Showcase Categories, CTA, Stories)
  const [localHero, setLocalHero] = useState<CuratorPhoto[]>(() =>
    normalizeToArrayItems(HERO_IMAGES),
  );
  const [localShowcase, setLocalShowcase] = useState<
    Record<ShowcaseCategoryId, CuratorPhoto[]>
  >(() => buildInitialShowcaseState());
  const [activeShowcaseCategory, setActiveShowcaseCategory] =
    useState<ShowcaseCategoryId>("events");
  const [localCta, setLocalCta] = useState<CuratorPhoto[]>(() =>
    normalizeToArrayItems(ctaPhotos),
  );
  const [localStories, setLocalStories] = useState<CuratorPhoto[]>([]);

  // Fetch blog stories cover images on load
  useEffect(() => {
    getBlogPosts().then((posts) => {
      if (posts && posts.length > 0) {
        const storyPhotos: CuratorPhoto[] = posts
          .filter((p) => p.coverImage)
          .map((p, idx) => {
            const savedPosition =
              storyCovers[p.id]?.objectPosition ||
              storyCovers[p.coverImage]?.objectPosition ||
              (p.coverImageCrop === "top" ? "50% 0%" : undefined);

            return {
              id: `story-${p.id || idx}`,
              url: p.coverImage,
              title: p.title,
              objectPosition: savedPosition,
              objectTop: p.coverImageCrop === "top",
            };
          });
        setLocalStories(storyPhotos);
      }
    });
  }, []);

  const [activeArray, setActiveArray] = useState<ArrayType>("hero");
  const [selectedIndexMap, setSelectedIndexMap] = useState<
    Record<string, number>
  >({
    hero: 0,
    "featured:events": 0,
    "featured:portraits": 0,
    "featured:sessions": 0,
    "featured:weddings": 0,
    cta: 0,
    stories: 0,
  });

  const [previewMode, setPreviewMode] = useState<PreviewMode>("hero");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const selectionKey =
    activeArray === "featured"
      ? `featured:${activeShowcaseCategory}`
      : activeArray;

  // Helper getters/setters for current active array
  const getCurrentPhotos = useCallback((): CuratorPhoto[] => {
    switch (activeArray) {
      case "hero":
        return localHero;
      case "featured":
        return localShowcase[activeShowcaseCategory] || [];
      case "cta":
        return localCta;
      case "stories":
        return localStories;
    }
  }, [
    activeArray,
    activeShowcaseCategory,
    localHero,
    localShowcase,
    localCta,
    localStories,
  ]);

  const setCurrentPhotos = useCallback(
    (newPhotos: CuratorPhoto[]) => {
      setIsDirty(true);
      switch (activeArray) {
        case "hero":
          setLocalHero(newPhotos);
          break;
        case "featured":
          setLocalShowcase((prev) => ({
            ...prev,
            [activeShowcaseCategory]: newPhotos,
          }));
          break;
        case "cta":
          setLocalCta(newPhotos);
          break;
        case "stories":
          setLocalStories(newPhotos);
          break;
      }
    },
    [activeArray, activeShowcaseCategory],
  );

  const currentPhotos = getCurrentPhotos();
  const currentIndex = Math.min(
    selectedIndexMap[selectionKey] || 0,
    Math.max(0, currentPhotos.length - 1),
  );
  const currentPhoto = currentPhotos[currentIndex] || null;

  // Selection handlers
  const handleSelectIndex = (index: number) => {
    setSelectedIndexMap((prev) => ({
      ...prev,
      [selectionKey]: index,
    }));
  };

  const handleSwitchArray = (arr: ArrayType) => {
    setActiveArray(arr);
    // Switch preview mode automatically to match if applicable
    if (arr === "hero") setPreviewMode("hero");
    else if (arr === "featured") setPreviewMode("featured");
    else if (arr === "cta") setPreviewMode("cta");
    else if (arr === "stories") setPreviewMode("stories");
  };

  // Reorder photos
  const handleReorder = (newPhotos: CuratorPhoto[]) => {
    setCurrentPhotos(newPhotos);
  };

  // Delete photo
  const handleDeletePhoto = (index: number) => {
    setIsDirty(true);
    const updated = currentPhotos.filter((_, i) => i !== index);
    setCurrentPhotos(updated);

    if (currentIndex >= updated.length) {
      handleSelectIndex(Math.max(0, updated.length - 1));
    }
    toast.info("Photo removed from array");
  };

  // Duplicate photo in current array
  const handleDuplicatePhoto = (index: number) => {
    setIsDirty(true);
    const item = currentPhotos[index];
    const duplicated: CuratorPhoto = {
      ...item,
      id: `copy-${Date.now()}-${item.id}`,
    };
    const updated = [...currentPhotos];
    updated.splice(index + 1, 0, duplicated);
    setCurrentPhotos(updated);
    handleSelectIndex(index + 1);
    toast.success("Photo duplicated");
  };

  // Add new photo by URL (and optional catalog metadata)
  const handleAddPhoto = (
    url: string,
    meta?: {
      title?: string;
      place?: string;
      blogPostId?: string;
      objectPosition?: string;
    },
  ) => {
    setIsDirty(true);
    const newId = `new-${Date.now()}-${url.split("/").pop()?.split("?")[0] || "img"}`;
    const newPhoto: CuratorPhoto = {
      id: newId,
      url,
      title: meta?.title || "",
      place: meta?.place,
      blogPostId: meta?.blogPostId,
      objectPosition: meta?.objectPosition || "50% 50%",
      orientation: "portrait",
    };
    const updated = [...currentPhotos, newPhoto];
    setCurrentPhotos(updated);
    handleSelectIndex(updated.length - 1);

    // Auto-detect orientation from natural image dimensions for Client Showcase
    if (activeArray === "featured") {
      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth && img.naturalHeight) {
          const detected: "portrait" | "landscape" =
            img.naturalWidth > img.naturalHeight ? "landscape" : "portrait";
          setLocalShowcase((prev) => ({
            ...prev,
            [activeShowcaseCategory]: (prev[activeShowcaseCategory] || []).map(
              (item) =>
                item.id === newId ? { ...item, orientation: detected } : item,
            ),
          }));
        }
      };
      img.src = url;
    }

    const targetLabel =
      activeArray === "featured"
        ? `${ARRAY_METADATA.featured.name} (${SHOWCASE_CATEGORY_META[activeShowcaseCategory].label})`
        : ARRAY_METADATA[activeArray].name;
    toast.success("Photo added to " + targetLabel);
  };

  // Move / Copy to another array
  const handleMoveToArray = (photo: CuratorPhoto, targetArray: ArrayType) => {
    setIsDirty(true);
    const newPhoto: CuratorPhoto = {
      ...photo,
      id: `transferred-${Date.now()}-${photo.id}`,
    };

    if (targetArray === "hero") setLocalHero((prev) => [...prev, newPhoto]);
    if (targetArray === "featured") {
      setLocalShowcase((prev) => ({
        ...prev,
        [activeShowcaseCategory]: [
          ...(prev[activeShowcaseCategory] || []),
          newPhoto,
        ],
      }));
    }
    if (targetArray === "cta") setLocalCta((prev) => [...prev, newPhoto]);

    toast.success(`Copied photo to ${ARRAY_METADATA[targetArray].name}`);
  };

  // Move / Copy to a specific ClientShowcaseCategory
  const handleMoveToShowcaseCategory = (
    photo: CuratorPhoto,
    targetCat: ShowcaseCategoryId,
  ) => {
    setIsDirty(true);
    const newPhoto: CuratorPhoto = {
      ...photo,
      id: `transferred-${targetCat}-${Date.now()}-${photo.id}`,
    };
    setLocalShowcase((prev) => ({
      ...prev,
      [targetCat]: [...(prev[targetCat] || []), newPhoto],
    }));
    toast.success(
      `Copied photo to Client Showcase (${SHOWCASE_CATEGORY_META[targetCat].label})`,
    );
  };

  // Update object-position
  const handleUpdatePosition = (newPos: string | undefined) => {
    if (!currentPhoto) return;
    setIsDirty(true);
    const updated = [...currentPhotos];
    updated[currentIndex] = {
      ...currentPhoto,
      objectPosition: newPos,
    };
    setCurrentPhotos(updated);
  };

  // Update ShowcasePhoto metadata (title, place, blogPostId, orientation)
  const handleUpdateMetadata = (updates: Partial<CuratorPhoto>) => {
    if (!currentPhoto) return;
    setIsDirty(true);
    const updated = [...currentPhotos];
    updated[currentIndex] = {
      ...currentPhoto,
      ...updates,
    };
    setCurrentPhotos(updated);
  };

  // Cross-array sync matching URLs
  const handleSyncPositionToOtherArrays = () => {
    if (!currentPhoto) return;
    const targetUrlClean = currentPhoto.url.split("?")[0];
    const newPos = currentPhoto.objectPosition;

    let syncCount = 0;

    const syncArray = (arr: CuratorPhoto[]) => {
      return arr.map((p) => {
        if (p.url.split("?")[0] === targetUrlClean) {
          syncCount++;
          return { ...p, objectPosition: newPos };
        }
        return p;
      });
    };

    setLocalHero((prev) => syncArray(prev));
    setLocalShowcase((prev) => ({
      events: syncArray(prev.events),
      portraits: syncArray(prev.portraits),
      sessions: syncArray(prev.sessions),
      weddings: syncArray(prev.weddings),
    }));
    setLocalCta((prev) => syncArray(prev));
    setLocalStories((prev) => syncArray(prev));

    setIsDirty(true);
    toast.success(
      `Synced position (${newPos || "default"}) to ${syncCount} matching photo instances across arrays!`,
    );
  };

  // Save to home.ts file & storyCovers.ts via Vite dev middleware
  const handleSaveToFile = async () => {
    setIsSaving(true);
    try {
      // Build storyCovers dictionary
      const storyCoversMap: Record<
        string,
        { objectPosition?: string; objectTop?: boolean }
      > = {};
      localStories.forEach((s) => {
        const postId = s.id.replace(/^story-/, "");
        if (s.objectPosition || s.objectTop !== undefined) {
          storyCoversMap[postId] = {
            objectPosition: s.objectPosition,
            objectTop: s.objectTop,
          };
          if (s.url) {
            storyCoversMap[s.url] = {
              objectPosition: s.objectPosition,
              objectTop: s.objectTop,
            };
          }
        }
      });

      const payload = {
        heroPhotos: serializeToHomePhotoItems(localHero),
        showcaseCategories: {
          events: serializeToShowcasePhotos(localShowcase.events),
          portraits: serializeToShowcasePhotos(localShowcase.portraits),
          sessions: serializeToShowcasePhotos(localShowcase.sessions),
          weddings: serializeToShowcasePhotos(localShowcase.weddings),
        },
        ctaPhotos: serializeToHomePhotoItems(localCta),
        storyCovers: storyCoversMap,
      };

      const response = await fetch("/api/save-home-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setIsDirty(false);
        toast.success("Saved the photo and offer positions");
      } else {
        const err = await response.json();
        toast.error("Couldn't save: " + (err.error || "unknown server error"));
      }
    } catch (e: any) {
      toast.error("Couldn't save the positions: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to initial from home.ts
  const handleResetToInitial = () => {
    if (
      !isDirty ||
      window.confirm(
        "Are you sure you want to discard unsaved changes and reload original arrays from home.ts?",
      )
    ) {
      setLocalHero(normalizeToArrayItems(HERO_IMAGES));
      setLocalShowcase(buildInitialShowcaseState());
      setLocalCta(normalizeToArrayItems(ctaPhotos));
      setIsDirty(false);
      toast.info("Reloaded the photo sets from home.ts");
    }
  };

  // Keyboard save shortcut (Cmd+S / Ctrl+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSaveToFile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [localHero, localShowcase, localCta, localStories]);

  const totalShowcaseCount =
    localShowcase.events.length +
    localShowcase.portraits.length +
    localShowcase.sessions.length +
    localShowcase.weddings.length;

  const arrayCounts: Record<ArrayType, number> = {
    hero: localHero.length,
    featured: totalShowcaseCount,
    cta: localCta.length,
    stories: localStories.length,
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-neutral-950 text-neutral-100 overflow-hidden select-none font-sans">
      {/* Top Main Navigation Bar */}
      <header className="h-14 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur-md px-4 flex items-center justify-between shrink-0 z-40">
        <div className="flex items-center gap-3">
          <DevBackToHub />
          <DevQuickSwitcher />
          <div className="h-4 w-px bg-neutral-800 hidden sm:block" />
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-400" />
            <h1 className="text-xs sm:text-sm font-bold text-neutral-100">
              Photo Arrays
            </h1>
          </div>

          <div className="h-5 w-px bg-neutral-800 hidden sm:block" />

          {/* Array Tabs */}
          <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            {(["hero", "featured", "cta", "stories"] as ArrayType[]).map(
              (arrType) => {
                const meta = ARRAY_METADATA[arrType];
                const isActive = activeArray === arrType;
                return (
                  <button
                    key={arrType}
                    onClick={() => handleSwitchArray(arrType)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all ${
                      isActive
                        ? "bg-amber-500 text-black shadow-sm"
                        : "text-neutral-400 hover:text-white hover:bg-neutral-800/80"
                    }`}
                  >
                    <span>{meta.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                        isActive
                          ? "bg-black/20 text-neutral-950 font-bold"
                          : "bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      {arrayCounts[arrType]}
                    </span>
                  </button>
                );
              },
            )}
          </div>

          {/* Secondary ClientShowcaseCategory Switcher (visible when Client Showcase is active) */}
          {activeArray === "featured" && (
            <>
              <div className="h-5 w-px bg-neutral-800 hidden md:block" />
              <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-xl border border-purple-500/30">
                {(
                  [
                    "events",
                    "portraits",
                    "sessions",
                    "weddings",
                  ] as ShowcaseCategoryId[]
                ).map((catId) => {
                  const isCatActive = activeShowcaseCategory === catId;
                  const count = localShowcase[catId]?.length || 0;
                  return (
                    <button
                      key={catId}
                      onClick={() => setActiveShowcaseCategory(catId)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        isCatActive
                          ? "bg-purple-500 text-white shadow-sm"
                          : "text-neutral-400 hover:text-white hover:bg-neutral-800/80"
                      }`}
                    >
                      <span>{SHOWCASE_CATEGORY_META[catId].label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                          isCatActive
                            ? "bg-black/25 text-white font-bold"
                            : "bg-neutral-800 text-neutral-400"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Global Save, Reset & Code Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExportModalOpen(true)}
            className="text-neutral-400 hover:text-white text-xs h-8 px-2.5 rounded-lg"
          >
            <Code2 className="w-4 h-4 mr-1.5" />
            Export Code
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleResetToInitial}
            className="border-neutral-800 text-neutral-400 hover:text-white text-xs h-8 px-2.5 rounded-lg"
            title="Reload latest photo arrays from home.ts"
          >
            <RotateCcw className="w-3.5 h-3.5 mr-1" />
            {isDirty ? "Discard" : "Sync home.ts"}
          </Button>

          <Button
            size="sm"
            onClick={handleSaveToFile}
            disabled={isSaving}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs h-8 px-4 rounded-lg flex items-center gap-1.5 shadow-md shadow-amber-500/20"
          >
            {isSaving ? (
              <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 stroke-[2.5]" />
            )}
            Save to home.ts
          </Button>
        </div>
      </header>

      {/* Main 3-Column Studio Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Column: Sortable List / Thumbnails (310px) */}
        <div className="w-76 shrink-0 h-full overflow-hidden">
          <ArrayPhotoGrid
            photos={currentPhotos}
            selectedIndex={currentIndex}
            onSelectIndex={handleSelectIndex}
            onReorder={handleReorder}
            onDeletePhoto={handleDeletePhoto}
            onDuplicatePhoto={handleDuplicatePhoto}
            onMoveToArray={handleMoveToArray}
            onMoveToShowcaseCategory={handleMoveToShowcaseCategory}
            activeShowcaseCategory={activeShowcaseCategory}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            currentArrayType={activeArray}
          />
        </div>

        {/* Center Column: Live Section Preview & Viewport Sandbox */}
        <div className="flex-1 h-full overflow-hidden flex flex-col">
          <LiveSectionPreview
            photo={currentPhoto}
            currentIndex={currentIndex}
            totalCount={currentPhotos.length}
            onNext={() =>
              handleSelectIndex(
                Math.min(currentIndex + 1, currentPhotos.length - 1),
              )
            }
            onPrev={() => handleSelectIndex(Math.max(0, currentIndex - 1))}
            previewMode={previewMode}
            onSetPreviewMode={setPreviewMode}
          />
        </div>

        {/* Right Column: 2D Focal Picker & Position Sliders (310px) */}
        <div className="w-76 shrink-0 h-full overflow-hidden">
          <PositionEditor
            photo={currentPhoto}
            photoIndex={currentIndex}
            totalCount={currentPhotos.length}
            onUpdatePosition={handleUpdatePosition}
            onUpdateMetadata={handleUpdateMetadata}
            isShowcaseCategory={activeArray === "featured"}
            onSyncPositionToOtherArrays={handleSyncPositionToOtherArrays}
            onDeletePhoto={handleDeletePhoto}
          />
        </div>
      </div>

      {/* Add Photo Modal */}
      <AddPhotoModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddPhoto={handleAddPhoto}
        currentUrls={currentPhotos.map((p) => p.url)}
      />

      {/* Export Code Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden text-neutral-100">
            <div className="p-4 border-b border-neutral-800 flex justify-between items-center">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Code2 className="w-4 h-4 text-amber-400" /> Export Array
                TypeScript Code
              </h3>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto bg-neutral-950 text-xs text-neutral-300">
              <pre className="whitespace-pre-wrap leading-relaxed">
                {activeArray === "featured"
                  ? `// ClientShowcaseCategory("${activeShowcaseCategory}").photos\nexport const ${activeShowcaseCategory}Photos: ShowcasePhoto[] = ${JSON.stringify(
                      serializeToShowcasePhotos(currentPhotos),
                      null,
                      2,
                    )};`
                  : `export const ${
                      activeArray === "hero" ? "heroPhotos" : "ctaPhotos"
                    }: HomePhotoItem[] = ${JSON.stringify(
                      serializeToHomePhotoItems(currentPhotos),
                      null,
                      2,
                    )};`}
              </pre>
            </div>
            <div className="p-4 border-t border-neutral-800 flex justify-between items-center bg-neutral-900">
              <span className="text-xs text-neutral-400">
                {currentPhotos.length} items in current array
              </span>
              <Button
                onClick={() => {
                  const codeText =
                    activeArray === "featured"
                      ? `// ClientShowcaseCategory("${activeShowcaseCategory}").photos\nexport const ${activeShowcaseCategory}Photos: ShowcasePhoto[] = ${JSON.stringify(
                          serializeToShowcasePhotos(currentPhotos),
                          null,
                          2,
                        )};`
                      : `export const ${
                          activeArray === "hero" ? "heroPhotos" : "ctaPhotos"
                        }: HomePhotoItem[] = ${JSON.stringify(
                          serializeToHomePhotoItems(currentPhotos),
                          null,
                          2,
                        )};`;
                  navigator.clipboard.writeText(codeText);
                  toast.success("Copied the array code");
                }}
                className="bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs rounded-xl"
              >
                <Copy className="w-3.5 h-3.5 mr-1.5" />
                Copy to Clipboard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
