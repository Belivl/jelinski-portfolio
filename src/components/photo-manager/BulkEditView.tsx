import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

import { Layers } from "lucide-react";
import { SuggestInput } from "./SuggestInput";
import { CreditsEditor } from "./CreditsEditor";
import { sameCredit } from "../../../convex/modelCredits";
import type { PhotoCredit } from "@/data/photos";
import { DatePicker } from "./DatePicker";
import { CATEGORIES } from "./types";
import type { Photo, CopiedPhotoAttributesBuffer } from "./types";
import { TAG_CATEGORIES } from "@/data/tags";

export interface BulkEditViewProps {
  photos: Photo[];
  selectedPhotos: Set<string>;
  paginatedPhotos: Photo[];
  selectAll: () => void;
  deselectAll: () => void;
  copiedPhotoBuffer: CopiedPhotoAttributesBuffer | null;
  setCopiedPhotoBuffer: (buffer: CopiedPhotoAttributesBuffer | null) => void;
  applyCopiedAttributesToBulk: () => void;
  bulkUpdatePhotos: (updates: Partial<Photo>) => void;
  bulkTitle: string;
  setBulkTitle: (val: string) => void;
  bulkCamera: string;
  setBulkCamera: (val: string) => void;
  bulkPlace: string;
  setBulkPlace: (val: string) => void;
  bulkDate: string;
  setBulkDate: (val: string) => void;
  bulkTitleKey: string;
  setBulkTitleKey: (val: string) => void;
  bulkPlaceKey: string;
  setBulkPlaceKey: (val: string) => void;
  bulkObjectPosition: string;
  setBulkObjectPosition: (val: string) => void;
  bulkObjectTop: boolean | null;
  setBulkObjectTop: (val: boolean | null) => void;
  availableTitles: string[];
  availableCameras: string[];
  availablePlaces: string[];
  commonCategory: string | null;
  commonTags: string[];
  toggleBulkTag: (tag: string) => void;
  /** Apply a credits change to each selected photo separately (they may already differ). */
  bulkEditCredits: (change: (credits: PhotoCredit[]) => PhotoCredit[]) => void;
}

export function BulkEditView({
  photos,
  selectedPhotos,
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
}: BulkEditViewProps) {
  // Credits every selected photo shares; adding/removing applies to all of them
  const selected = photos.filter((p) => selectedPhotos.has(p.id || (p as { _id?: string })._id || ""));
  const commonCredits = (selected[0]?.credits ?? []).filter((c) =>
    selected.every((p) => (p.credits ?? []).some((o) => sameCredit(o, c))),
  );

  return (
    <div className="w-full mx-auto space-y-6">
      <Card className="bg-amber-500/10 border-amber-500/30">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500 text-black font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg text-amber-400">
                Bulk edit
              </CardTitle>
              <CardDescription className="text-xs text-amber-300/70">
                {selectedPhotos.size} photos selected
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={selectAll}
              className="text-xs border-amber-500/30 text-amber-400"
            >
              SELECT ALL ({paginatedPhotos.length})
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={deselectAll}
              className="text-xs border-amber-500/30 text-amber-400"
            >
              CLEAR
            </Button>
          </div>
        </CardHeader>
      </Card>

      {selectedPhotos.size > 0 && (
        <div className="space-y-6">
          {/* Copied Attributes Buffer Card */}
          <Card
            className={`border transition-all ${
              copiedPhotoBuffer
                ? "bg-amber-500/10 border-amber-500/40"
                : "bg-neutral-900/60 border-white/10"
            }`}
          >
            <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                    <span>Copied attributes</span>
                    {copiedPhotoBuffer ? (
                      <Badge variant="gold" className="text-[10px]">
                        "{copiedPhotoBuffer.sourceTitle}"
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-[10px] text-neutral-400 border-white/10"
                      >
                        Buffer Empty
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    {copiedPhotoBuffer
                      ? `Ready to paste title, camera, place, date, category, tags & position into ${selectedPhotos.size} target photo(s).`
                      : "Tip: Open any photo and click 'Copy Attributes' to copy metadata into buffer."}
                  </p>
                </div>
              </div>

              {copiedPhotoBuffer && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="gold"
                    onClick={applyCopiedAttributesToBulk}
                    disabled={selectedPhotos.size === 0}
                    className="gap-2 text-xs shadow-md"
                  >
                    <Layers className="w-4 h-4" />
                    Paste to Selection ({selectedPhotos.size})
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setCopiedPhotoBuffer(null)}
                    className="text-neutral-400 hover:text-white text-xs"
                  >
                    Clear
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <CreditsEditor
            credits={commonCredits}
            note="Shows people on every selected photo. Adding or removing applies to all selected."
            onAdd={(credit) =>
              bulkEditCredits((credits) => (credits.some((c) => sameCredit(c, credit)) ? credits : [...credits, credit]))
            }
            onRemove={(credit) => bulkEditCredits((credits) => credits.filter((c) => !sameCredit(c, credit)))}
          />

          {/* Bulk Core Attributes */}
          <Card className="bg-neutral-900/60 border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-widest text-amber-400 flex items-center gap-2">
                Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Title
                  </Label>
                  <div className="flex gap-2">
                    <SuggestInput
                      placeholder="Common title..."
                      value={bulkTitle}
                      onChange={setBulkTitle}
                      suggestions={availableTitles}
                      className="bg-neutral-950 border-white/10 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ title: bulkTitle });
                        setBulkTitle("");
                      }}
                      disabled={!bulkTitle}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Camera
                  </Label>
                  <div className="flex gap-2">
                    <SuggestInput
                      
                      value={bulkCamera}
                      onChange={setBulkCamera}
                      suggestions={availableCameras}
                      className="bg-neutral-950 border-white/10 text-xs z-40"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ camera: bulkCamera });
                        setBulkCamera("");
                      }}
                      disabled={!bulkCamera}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Location
                  </Label>
                  <div className="flex gap-2">
                    <SuggestInput
                      
                      value={bulkPlace}
                      onChange={setBulkPlace}
                      suggestions={availablePlaces}
                      className="bg-neutral-950 border-white/10 text-xs z-50"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ place: bulkPlace });
                        setBulkPlace("");
                      }}
                      disabled={!bulkPlace}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Date
                  </Label>
                  <div className="flex gap-2">
                    <DatePicker
                      value={bulkDate}
                      onChange={setBulkDate}
                      placeholder="Select date..."
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ date: bulkDate });
                        setBulkDate("");
                      }}
                      disabled={!bulkDate}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bulk Categories */}
          <Card className="bg-neutral-900/60 border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-widest text-amber-400">
                Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    size="sm"
                    variant={commonCategory === cat ? "gold" : "outline"}
                    onClick={() => bulkUpdatePhotos({ category: cat })}
                    className="text-xs capitalize"
                  >
                    {cat.replace("-", " ")}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Advanced Bulk Attributes */}
          <Card className="bg-neutral-900/60 border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-widest text-amber-400">
                Advanced
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Title translation key
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="key.title"
                      value={bulkTitleKey}
                      onChange={(e) => setBulkTitleKey(e.target.value)}
                      className="bg-neutral-950 border-white/10 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ titleKey: bulkTitleKey });
                        setBulkTitleKey("");
                      }}
                      disabled={!bulkTitleKey}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Place translation key
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="key.place"
                      value={bulkPlaceKey}
                      onChange={(e) => setBulkPlaceKey(e.target.value)}
                      className="bg-neutral-950 border-white/10 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({ placeKey: bulkPlaceKey });
                        setBulkPlaceKey("");
                      }}
                      disabled={!bulkPlaceKey}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Object position (%)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. 50% 20%"
                      value={bulkObjectPosition}
                      onChange={(e) => setBulkObjectPosition(e.target.value)}
                      className="bg-neutral-950 border-white/10 text-xs"
                    />
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        bulkUpdatePhotos({
                          objectPosition: bulkObjectPosition,
                        });
                        setBulkObjectPosition("");
                      }}
                      disabled={!bulkObjectPosition}
                    >
                      Apply
                    </Button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">
                    Align to top (hero)
                  </Label>
                  <div className="flex items-center justify-between bg-neutral-950 p-2 rounded-md border border-white/10 h-9">
                    <span className="text-[10px] text-neutral-400">
                      {bulkObjectTop === true
                        ? "ENABLED"
                        : bulkObjectTop === false
                          ? "DISABLED"
                          : "MIXED"}
                    </span>
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => {
                        if (bulkObjectTop !== null) {
                          bulkUpdatePhotos({ objectTop: !bulkObjectTop });
                          setBulkObjectTop(!bulkObjectTop);
                        } else {
                          bulkUpdatePhotos({ objectTop: true });
                          setBulkObjectTop(true);
                        }
                      }}
                    >
                      Toggle
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bulk Descriptor Sync */}
          <Card className="bg-neutral-900/60 border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs uppercase tracking-widest text-amber-400 flex items-center justify-between">
                <span>Tags</span>
                <Badge
                  variant="outline"
                  className="text-[10px] border-amber-500/40 text-amber-400"
                >
                  {commonTags.length} common
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-64 overflow-y-auto space-y-3 pr-2">
              {Object.entries(TAG_CATEGORIES).map(([category, tags]) => (
                <div key={category} className="space-y-1.5">
                  <span className="text-[9px] font-bold text-neutral-500 uppercase">
                    {category}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {tags.map((tag) => {
                      const isCommon = commonTags.includes(tag);
                      const isPartial =
                        !isCommon &&
                        photos.some(
                          (p) =>
                            p.id &&
                            selectedPhotos.has(p.id) &&
                            p.tags.includes(tag),
                        );

                      return (
                        <button
                          key={tag}
                          onClick={() => toggleBulkTag(tag)}
                          className={`px-2 py-0.5 rounded text-[10px] transition-all border cursor-pointer ${
                            isCommon
                              ? "bg-amber-500/20 border-amber-500 text-amber-400 font-bold"
                              : isPartial
                                ? "bg-amber-500/10 border-amber-500/40 text-amber-300/80"
                                : "bg-neutral-950 border-white/5 text-neutral-400 hover:border-white/20"
                          }`}
                        >
                          {isCommon ? "✓ " : isPartial ? "~ " : "+ "}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
