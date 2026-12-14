import { useState, useEffect, useMemo, useRef } from "react";
import { useMutation } from "convex/react";
import type { FunctionArgs, FunctionReference } from "convex/server";
import { useAuth } from "@/context/AuthContext";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";
import { useAllPhotos } from "@/hooks/usePhotos";
import { photoData as staticPhotos, type PhotoCredit } from "@/data/photos";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { getBlogPosts } from "@/lib/contentful";
import { StudioHeader } from "@/components/photo-manager/StudioHeader";
import { PhotoListPanel } from "@/components/photo-manager/PhotoListPanel";
import { PhotoInspectorPanel } from "@/components/photo-manager/PhotoInspectorPanel";
import { normalizeUrl } from "@/lib/utils";
import type {
  Photo,
  CopiedPhotoAttributesBuffer,
} from "@/components/photo-manager/types";
import {
  DEFAULT_ITEMS_PER_PAGE,
  findMatchingTag,
} from "@/components/photo-manager/types";
import { useDevEscapeToHub } from "@/components/dev/DevNav";

type WithoutToken<F extends FunctionReference<"mutation">> = Omit<FunctionArgs<F>, "token">;

export function PhotoManager() {
  useDevEscapeToHub();
  const convexPhotos = useAllPhotos();
  // Admin mutations require the session token server-side; inject it here.
  const { token } = useAuth();
  const updatePhotoRaw = useMutation(api.photos.updatePhoto);
  const deletePhotoRaw = useMutation(api.photos.deletePhoto);
  const addPhotoRaw = useMutation(api.photos.addPhoto);
  const importPhotosRaw = useMutation(api.photos.importPhotos);
  const updatePhotoMutation = (args: WithoutToken<typeof api.photos.updatePhoto>) =>
    updatePhotoRaw({ ...args, token });
  const deletePhotoMutation = (args: WithoutToken<typeof api.photos.deletePhoto>) =>
    deletePhotoRaw({ ...args, token });
  const addPhotoMutation = (args: WithoutToken<typeof api.photos.addPhoto>) =>
    addPhotoRaw({ ...args, token });
  const importPhotosMutation = (args: WithoutToken<typeof api.photos.importPhotos>) =>
    importPhotosRaw({ ...args, token });

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterTag, setFilterTag] = useState<string>("all");
  const [filterIncomplete, setFilterIncomplete] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"date" | "title" | "category">("date");
  const [gridColumns, setGridColumns] = useState<1 | 2>(1);
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [missingPhotos, setMissingPhotos] = useState<
    Array<{ url: string; title?: string }>
  >([]);
  const [missingArchivePhotos, setMissingArchivePhotos] = useState<
    Array<{ url: string; title?: string }>
  >([]);

  // Selection & Bulk Mode
  const [selectedPhotos, setSelectedPhotos] = useState<Set<string>>(new Set());
  const [bulkMode, setBulkMode] = useState(false);
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(
    null,
  );
  const isLongPressActive = useRef(false);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isInitialized = useRef(false);

  // Copied DB attributes buffer
  const [copiedPhotoBuffer, setCopiedPhotoBuffer] =
    useState<CopiedPhotoAttributesBuffer | null>(null);

  // Bulk Edit Form States
  const [bulkTitle, setBulkTitle] = useState("");
  const [bulkCamera, setBulkCamera] = useState("");
  const [bulkPlace, setBulkPlace] = useState("");
  const [bulkDate, setBulkDate] = useState("");
  const [bulkTitleKey, setBulkTitleKey] = useState("");
  const [bulkPlaceKey, setBulkPlaceKey] = useState("");
  const [bulkObjectPosition, setBulkObjectPosition] = useState("");
  const [bulkObjectTop, setBulkObjectTop] = useState<boolean | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = DEFAULT_ITEMS_PER_PAGE;

  // Initialize photos from Convex or local fallback
  useEffect(() => {
    if (convexPhotos && convexPhotos.length > 0) {
      const normalized = convexPhotos.map((p, idx) => ({
        ...p,
        id: p.id || (p as any)._id || `photo-${idx}`,
      }));
      setPhotos(normalized);
      if (!isInitialized.current) {
        setSelectedPhotoId(normalized[0]?.id || null);
        isInitialized.current = true;
      }
    } else if (convexPhotos && convexPhotos.length === 0 && !isInitialized.current) {
      const formatted = staticPhotos.map((p, idx) => ({
        ...p,
        id: p.id || (p as any)._id || `static-${idx}`,
        category: p.category || "various",
        tags: p.tags || [],
        date: p.date || new Date().toISOString().split("T")[0],
        camera: p.camera || "Sony A7IV",
        place: p.place || "Unknown",
        title: p.title || "Untitled Photo",
      }));
      setPhotos(formatted as Photo[]);
      setSelectedPhotoId(formatted[0]?.id || null);
      isInitialized.current = true;
    }
  }, [convexPhotos]);

  // Find missing photos from Contentful blog posts
  useEffect(() => {
    async function checkBlogPhotos() {
      try {
        const posts = await getBlogPosts();
        const existingUrls = new Set(photos.map((p) => normalizeUrl(p.url)));
        const missing: Array<{ url: string; title?: string }> = [];

        posts.forEach((post) => {
          if (post.coverImage && !existingUrls.has(normalizeUrl(post.coverImage))) {
            missing.push({
              url: post.coverImage,
              title: `${post.title} (Cover)`,
            });
          }
          if (post.images) {
            post.images.forEach((img, idx) => {
              if (!existingUrls.has(normalizeUrl(img))) {
                missing.push({
                  url: img,
                  title: `${post.title} (Gallery ${idx + 1})`,
                });
              }
            });
          }
        });
        setMissingPhotos(missing);
      } catch (e) {
        console.error("Failed to check blog photos:", e);
      }
    }
    checkBlogPhotos();
  }, [photos]);

  // Find missing photos from static photos archive
  useEffect(() => {
    if (!photos || photos.length === 0) return;
    const existingUrls = new Set(photos.map((p) => normalizeUrl(p.url)));
    const missingArchive: Array<{ url: string; title?: string }> = [];

    staticPhotos.forEach((sp) => {
      if (sp.url && !existingUrls.has(normalizeUrl(sp.url))) {
        missingArchive.push({
          url: sp.url,
          title: sp.title || "Archive Photo",
        });
      }
    });
    setMissingArchivePhotos(missingArchive);
  }, [photos]);

  // Copy photo attributes to buffer
  const copyPhotoAttributes = (photo: Photo) => {
    setCopiedPhotoBuffer({
      sourceTitle: photo.title || "Untitled",
      attributes: {
        title: photo.title,
        camera: photo.camera,
        place: photo.place,
        date: photo.date,
        category: photo.category,
        tags: photo.tags ? [...photo.tags] : [],
        objectTop: photo.objectTop,
        objectPosition: photo.objectPosition,
        titleKey: photo.titleKey,
        placeKey: photo.placeKey,
      },
    });
    toast.success(`Copied attributes from "${photo.title || "Untitled"}"`);
  };

  // Apply buffer to solo photo
  const applyCopiedAttributesToSolo = (targetPhotoId: string) => {
    if (!copiedPhotoBuffer) {
      toast.error("Nothing copied yet. Copy a photo's attributes first.");
      return;
    }
    updatePhoto(targetPhotoId, copiedPhotoBuffer.attributes);
    toast.success("Pasted the attributes");
  };

  // Apply buffer to bulk selection
  const applyCopiedAttributesToBulk = () => {
    if (!copiedPhotoBuffer) {
      toast.error("Nothing copied yet. Copy a photo's attributes first.");
      return;
    }
    if (selectedPhotos.size === 0) {
      toast.error("Select the photos to paste into first.");
      return;
    }
    const count = selectedPhotos.size;
    bulkUpdatePhotos(copiedPhotoBuffer.attributes);
    toast.success(`Pasted the attributes into ${count} photo(s)`);
  };

  const selectedPhoto = photos.find(
    (p) =>
      p.id === selectedPhotoId ||
      ((p as any)._id && (p as any)._id === selectedPhotoId),
  );

  // Available cameras with Sony prioritized at top
  const availableCameras = useMemo(() => {
    const cameras = new Set<string>();
    photos.forEach((p) => {
      if (p.camera && p.camera.trim()) cameras.add(p.camera.trim());
    });
    const sorted = Array.from(cameras).sort();
    const sonyList = sorted.filter((c) => c.toLowerCase().includes("sony"));
    const otherList = sorted.filter((c) => !c.toLowerCase().includes("sony"));
    return [...sonyList, ...otherList];
  }, [photos]);

  const availableTitles = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => {
      if (p.title && p.title.trim()) set.add(p.title.trim());
    });
    return Array.from(set).sort();
  }, [photos]);

  const availablePlaces = useMemo(() => {
    const set = new Set<string>();
    photos.forEach((p) => {
      if (p.place && p.place.trim()) set.add(p.place.trim());
    });
    return Array.from(set).sort();
  }, [photos]);

  const allUsedTags = useMemo(() => {
    const tags = new Set<string>();
    photos.forEach((p) => p.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [photos]);

  // Filter and sort catalog photos
  const filteredPhotos = useMemo(() => {
    let result = photos;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.camera?.toLowerCase().includes(q) ||
          p.place?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (filterCategory !== "all") {
      result = result.filter((p) => p.category === filterCategory);
    }

    if (filterTag !== "all") {
      result = result.filter((p) => p.tags?.includes(filterTag));
    }

    if (filterIncomplete) {
      result = result.filter(
        (p) =>
          !p.title ||
          !p.place ||
          !p.tags ||
          p.tags.length === 0 ||
          !p.camera ||
          p.category === "various",
      );
    }

    result = [...result].sort((a, b) => {
      if (sortBy === "date")
        return (
          new Date(b.date || "1970-01-01").getTime() -
          new Date(a.date || "1970-01-01").getTime()
        );
      if (sortBy === "title")
        return (a.title || "").localeCompare(b.title || "");
      if (sortBy === "category") return a.category.localeCompare(b.category);
      return 0;
    });

    return result;
  }, [
    photos,
    searchQuery,
    filterCategory,
    filterTag,
    sortBy,
    filterIncomplete,
  ]);

  const totalPages = Math.ceil(filteredPhotos.length / itemsPerPage);

  const paginatedPhotos = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPhotos.slice(start, start + itemsPerPage);
  }, [filteredPhotos, currentPage, itemsPerPage]);

  // Update a single photo (with auto matching tag on category change)
  const updatePhoto = (id: string, updates: Partial<Photo>) => {
    setPhotos((prev) =>
      prev.map((p) => {
        const pId = p.id || (p as any)._id;
        if (pId === id || p.id === id || (p as any)._id === id) {
          let updatedTags = updates.tags || p.tags;
          if (updates.category) {
            const matchingTag = findMatchingTag(updates.category);
            if (matchingTag && !updatedTags.includes(matchingTag)) {
              updatedTags = [...updatedTags, matchingTag];
            }
          }
          return { ...p, ...updates, tags: updatedTags };
        }
        return p;
      }),
    );
    setDirtyIds((prev) => new Set(prev).add(id));
  };

  // Bulk update photos (with auto matching tag on category change)
  const bulkUpdatePhotos = (updates: Partial<Photo>) => {
    const idsToUpdate = new Set<string>();
    setPhotos((prev) =>
      prev.map((p) => {
        const pId = p.id || (p as any)._id;
        if (pId && selectedPhotos.has(pId)) {
          idsToUpdate.add(pId);
          let updatedTags = updates.tags || p.tags;
          if (updates.category) {
            const matchingTag = findMatchingTag(updates.category);
            if (matchingTag && !updatedTags.includes(matchingTag)) {
              updatedTags = [...updatedTags, matchingTag];
            }
          }
          return { ...p, ...updates, tags: updatedTags };
        }
        return p;
      }),
    );
    setDirtyIds((prev) => {
      const next = new Set(prev);
      idsToUpdate.forEach((id) => next.add(id));
      return next;
    });
  };

  // Change each selected photo's credits separately: bulk add must keep people already credited
  const bulkEditCredits = (change: (credits: PhotoCredit[]) => PhotoCredit[]) => {
    const idsToUpdate = new Set<string>();
    setPhotos((prev) =>
      prev.map((p) => {
        const pId = p.id || (p as any)._id;
        if (!pId || !selectedPhotos.has(pId)) return p;
        idsToUpdate.add(pId);
        return { ...p, credits: change(p.credits ?? []) };
      }),
    );
    setDirtyIds((prev) => new Set([...prev, ...idsToUpdate]));
  };

  const toggleTag = (photoId: string, tag: string) => {
    const photo = photos.find(
      (p) =>
        p.id === photoId ||
        ((p as any)._id && (p as any)._id === photoId),
    );
    if (!photo) return;
    const newTags = photo.tags.includes(tag)
      ? photo.tags.filter((t) => t !== tag)
      : [...photo.tags, tag];
    updatePhoto(photoId, { tags: newTags });
  };

  const togglePhotoSelection = (photoId: string) => {
    const newSelected = new Set(selectedPhotos);
    if (newSelected.has(photoId) && photoId) {
      newSelected.delete(photoId);
    } else if (photoId) {
      newSelected.add(photoId);
    }
    setSelectedPhotos(newSelected);
  };

  const handlePhotoClick = (
    photoId: string,
    index: number,
    isShiftKey: boolean,
  ) => {
    if (isShiftKey && lastSelectedIndex !== null && bulkMode) {
      const start = Math.min(lastSelectedIndex, index);
      const end = Math.max(lastSelectedIndex, index);
      const newSelected = new Set(selectedPhotos);

      for (let i = start; i <= end; i++) {
        const p = paginatedPhotos[i];
        const id = p?.id || (p as any)?._id;
        if (id) newSelected.add(id);
      }
      setSelectedPhotos(newSelected);
    } else if (bulkMode) {
      togglePhotoSelection(photoId);
    } else {
      setSelectedPhotoId(photoId);
    }
    setLastSelectedIndex(index);
  };

  const handleMouseDown = (photoId: string, index: number) => {
    isLongPressActive.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPressActive.current = true;
      if (!bulkMode) {
        setBulkMode(true);
        setSelectedPhotos(new Set([photoId]));
      } else {
        togglePhotoSelection(photoId);
      }
      setLastSelectedIndex(index);
    }, 500);
  };

  const handleMouseUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleMouseLeave = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const selectAll = () => {
    const ids = new Set<string>();
    paginatedPhotos.forEach((p) => {
      const id = p.id || (p as any)._id;
      if (id) ids.add(id);
    });
    setSelectedPhotos(ids);
  };

  const deselectAll = () => {
    setSelectedPhotos(new Set());
  };

  // Common tags and attributes among bulk selected photos
  const { commonTags, commonCategory } = useMemo(() => {
    if (selectedPhotos.size === 0)
      return { commonTags: [], commonCategory: null };
    const selected = photos.filter((p) => {
      const id = p.id || (p as any)._id;
      return id && selectedPhotos.has(id);
    });
    if (selected.length === 0) return { commonTags: [], commonCategory: null };

    const first = selected[0];
    const tagsIntersection = (first.tags || []).filter((tag) =>
      selected.every((p) => p.tags?.includes(tag)),
    );

    const firstCat = first.category;
    const catConsistent = selected.every((p) => p.category === firstCat);

    return {
      commonTags: tagsIntersection,
      commonCategory: catConsistent ? firstCat : null,
    };
  }, [selectedPhotos, photos]);

  const toggleBulkTag = (tag: string) => {
    const isCommon = commonTags.includes(tag);
    bulkUpdatePhotos({
      tags: isCommon
        ? undefined
        : Array.from(new Set([...commonTags, tag])),
    });
    setPhotos((prev) =>
      prev.map((p) => {
        const id = p.id || (p as any)._id;
        if (!id || !selectedPhotos.has(id)) return p;
        const currentTags = p.tags || [];
        const nextTags = isCommon
          ? currentTags.filter((t) => t !== tag)
          : Array.from(new Set([...currentTags, tag]));
        return { ...p, tags: nextTags };
      }),
    );
  };

  const saveChanges = async () => {
    if (dirtyIds.size === 0) {
      toast.info("No unsaved changes to save.");
      return;
    }

    const count = dirtyIds.size;
    setIsSaving(true);
    try {
      const promises = Array.from(dirtyIds).map(async (id) => {
        const photo = photos.find(
          (p) =>
            p.id === id ||
            ((p as any)._id && (p as any)._id === id),
        );
        if (!photo) return;
        const { id: _idArg, _id, _creationTime, ...fields } = photo as any;
        const targetId = _id || id;
        try {
          await updatePhotoMutation({
            id: targetId as Id<"photos">,
            updates: fields,
          });
        } catch (e) {
          console.error(`Failed to update photo ${id}`, e);
        }
      });

      await Promise.all(promises);
      setDirtyIds(new Set());
      toast.success(`Saved ${count} photo change(s)`);
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Couldn't save the changes. The browser console has the details.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetChanges = () => {
    if (convexPhotos.length > 0) {
      setPhotos(
        convexPhotos.map((p, idx) => ({
          ...p,
          id: p.id || (p as any)._id || `photo-${idx}`,
        })),
      );
    }
    setDirtyIds(new Set());
    toast.info("Discarded the unsaved changes.");
  };

  const deduplicateDatabase = async () => {
    if (
      !confirm(
        "Scan database and remove exact duplicate entries based on Image URL?",
      )
    )
      return;
    setIsSyncing(true);
    try {
      const seenUrls = new Map<string, string>();
      const duplicates: string[] = [];

      photos.forEach((p) => {
        const id = p.id || (p as any)._id;
        if (id) {
          if (seenUrls.has(p.url)) {
            duplicates.push(id);
          } else {
            seenUrls.set(p.url, id);
          }
        }
      });

      if (duplicates.length === 0) {
        toast.info("No duplicate photos in the database.");
        return;
      }

      for (const id of duplicates) {
        await deletePhotoMutation({ id: id as Id<"photos"> });
      }
      toast.success(`Removed ${duplicates.length} duplicates`);
    } catch (e) {
      console.error("Deduplication error:", e);
      toast.error("Couldn't remove the duplicates.");
    } finally {
      setIsSyncing(false);
    }
  };

  const copyToClipboard = () => {
    const exportData = photos.map(({ id, ...rest }) => rest);
    const dataString = `export const photos: Photo[] = ${JSON.stringify(
      exportData,
      null,
      2,
    )};`;
    navigator.clipboard.writeText(dataString);
    toast.success("Copied the TS photo array");
  };

  const downloadJSON = () => {
    const exportData = photos.map(({ id, ...rest }) => rest);
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", "photos.json");
    linkElement.click();
    toast.success("Downloaded the JSON file");
  };

  const addMissingPhoto = async (missing: { url: string; title?: string }) => {
    try {
      const newPhoto = {
        url: missing.url,
        title: missing.title || "Untitled Photo",
        camera: "Sony A7IV",
        place: "Unknown",
        category: "various" as const,
        tags: [],
        date: new Date().toISOString().split("T")[0],
      };
      const id = await addPhotoMutation(newPhoto);
      setPhotos((prev) => [...prev, { ...newPhoto, id: id as string }]);
      setMissingPhotos((prev) => prev.filter((p) => p.url !== missing.url));
      return true;
    } catch (error: any) {
      console.error("Failed to add missing photo:", error);
      const msg = error?.message || error?.toString() || "Unknown error";
      toast.error(`Failed to import "${missing.title || missing.url}": ${msg}`);
      return false;
    }
  };

  const addAllMissing = async () => {
    if (missingPhotos.length === 0) {
      toast.info("No missing blog photos to import.");
      return;
    }
    if (!confirm(`Add all ${missingPhotos.length} missing photos to database?`))
      return;
    setIsSyncing(true);
    let addedCount = 0;
    try {
      for (const missing of missingPhotos) {
        const success = await addMissingPhoto(missing);
        if (success) addedCount++;
      }
      if (addedCount > 0) {
        toast.success(`Imported ${addedCount} photo(s)`);
      }
    } catch (e) {
      console.error("Batch import error:", e);
      toast.error("The import failed.");
    } finally {
      setIsSyncing(false);
    }
  };

  const seedDatabase = async () => {
    if (
      !confirm(
        `Import ${missingArchivePhotos.length} missing archive photos into database?`,
      )
    )
      return;
    setIsSyncing(true);
    try {
      const missingNormalized = new Set(
        missingArchivePhotos.map((m) => normalizeUrl(m.url)),
      );
      const photosToImport = staticPhotos.filter((sp: Photo) =>
        missingNormalized.has(normalizeUrl(sp.url)),
      );
      await importPhotosMutation({ photos: photosToImport });
      setMissingArchivePhotos([]);
      toast.success(
        `Successfully imported ${photosToImport.length} photos from archive!`,
      );
    } catch (error) {
      console.error("Failed to seed database:", error);
      toast.error("Couldn't seed the database.");
    } finally {
      setIsSyncing(false);
    }
  };

  const mergeArchiveMetadata = async () => {
    if (
      !confirm(
        "Merge archive metadata (tags, camera, location) into database for matching URLs?",
      )
    )
      return;
    setIsSyncing(true);
    try {
      const archiveMap = new Map<string, Photo>(
        staticPhotos.map((p: Photo) => [normalizeUrl(p.url), p]),
      );
      let mergedCount = 0;

      for (const photo of photos) {
        const id = photo.id || (photo as any)._id;
        if (!id) continue;
        const archivePhoto = archiveMap.get(normalizeUrl(photo.url));
        if (archivePhoto) {
          const updates: Partial<Photo> = {};
          if (!photo.camera && archivePhoto.camera)
            updates.camera = archivePhoto.camera;
          if (!photo.place && archivePhoto.place)
            updates.place = archivePhoto.place;
          if (
            (!photo.tags || photo.tags.length === 0) &&
            archivePhoto.tags &&
            archivePhoto.tags.length > 0
          )
            updates.tags = archivePhoto.tags;
          if (photo.category === "various" && archivePhoto.category)
            updates.category = archivePhoto.category;

          if (Object.keys(updates).length > 0) {
            await updatePhotoMutation({
              id: id as Id<"photos">,
              updates,
            });
            mergedCount++;
          }
        }
      }
      toast.success(`Merged the metadata for ${mergedCount} photo(s)`);
    } catch (error) {
      console.error("Failed to merge archive metadata:", error);
      toast.error("Couldn't merge the archive metadata.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-neutral-950 text-white flex flex-col font-sans select-none">
      {/* Studio Header */}
      <StudioHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterCategory={filterCategory}
        setFilterCategory={setFilterCategory}
        filterTag={filterTag}
        setFilterTag={setFilterTag}
        sortBy={sortBy}
        setSortBy={setSortBy}
        filterIncomplete={filterIncomplete}
        setFilterIncomplete={setFilterIncomplete}
        bulkMode={bulkMode}
        setBulkMode={setBulkMode}
        selectedPhotos={selectedPhotos}
        setSelectedPhotos={setSelectedPhotos}
        selectedPhotoId={selectedPhotoId}
        copiedPhotoBuffer={copiedPhotoBuffer}
        setCopiedPhotoBuffer={setCopiedPhotoBuffer}
        applyCopiedAttributesToBulk={applyCopiedAttributesToBulk}
        dirtyIds={dirtyIds}
        isSaving={isSaving}
        isSyncing={isSyncing}
        saveChanges={saveChanges}
        resetChanges={resetChanges}
        deduplicateDatabase={deduplicateDatabase}
        copyToClipboard={copyToClipboard}
        downloadJSON={downloadJSON}
        missingPhotos={missingPhotos}
        addAllMissing={addAllMissing}
        missingArchivePhotos={missingArchivePhotos}
        seedDatabase={seedDatabase}
        mergeArchiveMetadata={mergeArchiveMetadata}
        allUsedTags={allUsedTags}
        setCurrentPage={setCurrentPage}
      />

      {/* Resizable Studio Workstation */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <ResizablePanelGroup orientation="horizontal" className="h-full">
          {/* Photo List Panel */}
          <ResizablePanel
            defaultSize={20}
            minSize={5}
            className="flex flex-col border-r border-white/10 bg-neutral-950/60"
          >
            <PhotoListPanel
              filteredPhotos={filteredPhotos}
              paginatedPhotos={paginatedPhotos}
              selectedPhotoId={selectedPhotoId}
              selectedPhotos={selectedPhotos}
              bulkMode={bulkMode}
              dirtyIds={dirtyIds}
              gridColumns={gridColumns}
              setGridColumns={setGridColumns}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalPages={totalPages}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              handlePhotoClick={handlePhotoClick}
              handleMouseDown={handleMouseDown}
              handleMouseUp={handleMouseUp}
              handleMouseLeave={handleMouseLeave}
              isLongPressActive={isLongPressActive}
              copyPhotoAttributes={copyPhotoAttributes}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Photo Inspection & Editor Panel */}
          <ResizablePanel
            defaultSize={90}
            minSize={35}
            className="bg-neutral-950"
          >
            <PhotoInspectorPanel
              bulkMode={bulkMode}
              selectedPhotos={selectedPhotos}
              selectedPhoto={selectedPhoto}
              photos={photos}
              bulkProps={{
                paginatedPhotos,
                selectAll,
                deselectAll,
                copiedPhotoBuffer,
                setCopiedPhotoBuffer,
                applyCopiedAttributesToBulk,
                bulkUpdatePhotos,
                bulkTitle,
                setBulkTitle,
                bulkCamera,
                setBulkCamera,
                bulkPlace,
                setBulkPlace,
                bulkDate,
                setBulkDate,
                bulkTitleKey,
                setBulkTitleKey,
                bulkPlaceKey,
                setBulkPlaceKey,
                bulkObjectPosition,
                setBulkObjectPosition,
                bulkObjectTop,
                setBulkObjectTop,
                availableTitles,
                availableCameras,
                availablePlaces,
                commonCategory,
                commonTags,
                toggleBulkTag,
                bulkEditCredits,
              }}
              soloProps={{
                setSelectedPhotoId,
                updatePhoto,
                toggleTag,
                togglePhotoSelection,
                copiedPhotoBuffer,
                copyPhotoAttributes,
                applyCopiedAttributesToSolo,
                applyCopiedAttributesToBulk,
                availableTitles,
                availableCameras,
                availablePlaces,
              }}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
