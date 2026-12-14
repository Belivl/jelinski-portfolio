import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

import {
  Camera,
  CheckSquare,
  Copy,
  Layers,
  X,
} from "lucide-react";
import { CornerBorders } from "@/components/ui/CornerBorders";
import { SuggestInput } from "./SuggestInput";
import { CreditsEditor } from "./CreditsEditor";
import { sameCredit } from "../../../convex/modelCredits";
import { DatePicker } from "./DatePicker";
import { CATEGORIES } from "./types";
import type { Photo, CopiedPhotoAttributesBuffer } from "./types";
import { TAG_CATEGORIES } from "@/data/tags";

export interface SoloEditViewProps {
  selectedPhoto: Photo;
  setSelectedPhotoId: (id: string | null) => void;
  updatePhoto: (id: string, updates: Partial<Photo>) => void;
  toggleTag: (photoId: string, tag: string) => void;
  bulkMode: boolean;
  selectedPhotos: Set<string>;
  togglePhotoSelection: (id: string) => void;
  copiedPhotoBuffer: CopiedPhotoAttributesBuffer | null;
  copyPhotoAttributes: (photo: Photo) => void;
  applyCopiedAttributesToSolo: (id: string) => void;
  applyCopiedAttributesToBulk: () => void;
  availableTitles: string[];
  availableCameras: string[];
  availablePlaces: string[];
}

export function SoloEditView({
  selectedPhoto,
  setSelectedPhotoId,
  updatePhoto,
  toggleTag,
  bulkMode,
  selectedPhotos,
  togglePhotoSelection,
  copiedPhotoBuffer,
  copyPhotoAttributes,
  applyCopiedAttributesToSolo,
  applyCopiedAttributesToBulk,
  availableTitles,
  availableCameras,
  availablePlaces,
}: SoloEditViewProps) {
  const photoId = selectedPhoto.id || (selectedPhoto as any)._id || "";

  return (
    <div className="space-y-3 mx-auto">
      {bulkMode && selectedPhotos.size === 0 && (
        <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl text-xs">
          <span className="text-amber-400 font-bold flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Bulk Mode Active
          </span>
          <span className="text-neutral-400">
            Click checkboxes to select multiple photos
          </span>
          <Button
            size="sm"
            variant="gold"
            onClick={() => photoId && togglePhotoSelection(photoId)}
            className="h-7 px-2.5 text-[11px] gap-1.5 cursor-pointer"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Add to Bulk Selection
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-neutral-900/80 p-3.5 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3 shrink-0">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white leading-tight">
              {selectedPhoto?.title || "Untitled Photo"}
            </h2>
            <p className="text-[10px] text-neutral-500">
              ID: {photoId}
            </p>
          </div>
        </div>

        {/* Full Available Width Image URL Input */}
        <div className="flex-1 min-w-[280px] w-full sm:mx-2">
          <div className="space-y-1">
            <Label className="text-[10px] uppercase text-neutral-400">
              Image URL Path
            </Label>
            <Input
              type="text"
              value={selectedPhoto?.url || ""}
              onChange={(e) =>
                photoId &&
                updatePhoto(photoId, {
                  url: e.target.value,
                })
              }
              placeholder="https://..."
              className="w-full bg-neutral-950 border-white/10 text-xs text-amber-300/90 focus-visible:border-amber-500 h-8"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => selectedPhoto && copyPhotoAttributes(selectedPhoto)}
            className="gap-1.5 text-xs border-amber-500/30 text-amber-400 hover:bg-amber-500/10 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Attributes
          </Button>

          {copiedPhotoBuffer && (
            <Button
              variant="gold"
              size="sm"
              onClick={() => photoId && applyCopiedAttributesToSolo(photoId)}
              className="gap-1.5 text-xs shadow-md cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Paste Attributes ({copiedPhotoBuffer?.sourceTitle})
            </Button>
          )}

          {bulkMode && selectedPhotos.size > 0 && copiedPhotoBuffer && (
            <Button
              variant="gold"
              size="sm"
              onClick={applyCopiedAttributesToBulk}
              className="gap-1.5 text-xs shadow-md cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Paste to Selection ({selectedPhotos.size})
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedPhotoId(null)}
            className="rounded-full text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Photo Edit Fields */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-2">
          <Card className="bg-neutral-900/50 backdrop-blur-xl border-white/10 shadow-lg gap-0 py-3">
            <CardHeader>
              <CardTitle className="text-lg uppercase tracking-wider text-amber-400 flex items-center gap-2">
                Metadata
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="space-y-1.5">
                <Label className="text-xs text-neutral-400">Title</Label>
                <SuggestInput
                  value={selectedPhoto?.title || ""}
                  onChange={(val) =>
                    photoId &&
                    updatePhoto(photoId, {
                      title: val,
                    })
                  }
                  placeholder="Enter title..."
                  suggestions={availableTitles}
                  className="bg-neutral-950/80 border-white/10 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">Location</Label>
                  <SuggestInput
                    value={selectedPhoto?.place || ""}
                    onChange={(val) =>
                      photoId &&
                      updatePhoto(photoId, {
                        place: val,
                      })
                    }
                    placeholder="Location..."
                    suggestions={availablePlaces}
                    className="bg-neutral-950/80 border-white/10 text-xs z-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">Camera</Label>
                  <SuggestInput
                    value={selectedPhoto?.camera || ""}
                    onChange={(val) =>
                      photoId && updatePhoto(photoId, { camera: val })
                    }
                    placeholder="Camera..."
                    suggestions={availableCameras}
                    className="bg-neutral-950/80 border-white/10 text-xs z-40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">Date</Label>
                  <DatePicker
                    value={selectedPhoto?.date || ""}
                    onChange={(val) =>
                      photoId &&
                      updatePhoto(photoId, {
                        date: val,
                      })
                    }
                  />
                </div>

                <div className="space-y-1.5 w-fit">
                  <Label className="text-xs text-neutral-400">
                    Hero Centering (Object Top)
                  </Label>
                  <div className="flex items-center justify-between bg-neutral-950/80 p-2 rounded-md border border-white/10 h-9 gap-3">
                    <span className="text-[10px] text-neutral-400">
                      Top Align
                    </span>
                    <Switch
                      checked={selectedPhoto?.objectTop || false}
                      onCheckedChange={(checked) =>
                        photoId &&
                        updatePhoto(photoId, {
                          objectTop: checked,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <CreditsEditor
            credits={selectedPhoto.credits ?? []}
            onAdd={(credit) =>
              photoId && updatePhoto(photoId, { credits: [...(selectedPhoto.credits ?? []), credit] })
            }
            onRemove={(credit) =>
              photoId &&
              updatePhoto(photoId, {
                credits: (selectedPhoto.credits ?? []).filter((c) => !sameCredit(c, credit)),
              })
            }
          />

          {/* Category Selector */}
          <Card className="bg-neutral-900/50 backdrop-blur-xl border-white/10 shadow-lg gap-0 z-30 py-3">
            <CardHeader>
              <CardTitle className="text-lg uppercase tracking-wider text-amber-400">
                Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    size="sm"
                    variant={
                      selectedPhoto?.category === cat ? "gold" : "outline"
                    }
                    onClick={() =>
                      photoId &&
                      updatePhoto(photoId, { category: cat })
                    }
                    className="text-[12px] h-7 capitalize active:scale-[0.96] transition-transform duration-100 ease-out cursor-pointer"
                  >
                    {cat.replace("-", " ")}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tag Descriptors */}
          <Card className="bg-neutral-900/50 backdrop-blur-xl border-white/10 shadow-lg gap-0 py-3 h-fit">
            <CardHeader>
              <CardTitle className="text-lg uppercase tracking-wider text-amber-400 flex items-center justify-between">
                <span>Tags</span>
                <Badge
                  variant="outline"
                  className="text-[10px] border-amber-500/40 text-amber-400"
                >
                  {selectedPhoto?.tags?.length || 0} active
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="h-fit overflow-y-auto space-y-1 pr-2">
              {Object.entries(TAG_CATEGORIES).map(([category, tags]) => (
                <div key={category} className="space-y-1.5">
                  <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-wider">
                    {category}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {tags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() =>
                          photoId && toggleTag(photoId, tag)
                        }
                        className={`px-2 py-0.5 rounded-sm text-[14px] transition-all border active:scale-[0.96] duration-100 ease-out cursor-pointer ${
                          selectedPhoto?.tags?.includes(tag)
                            ? "bg-amber-500/20 border-amber-500 text-amber-400 font-bold shadow-sm"
                            : "bg-neutral-950/80 border-white/5 text-neutral-400 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        {selectedPhoto?.tags?.includes(tag) ? "✓ " : "+ "}
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Photo Image Card */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          <div className="relative rounded-sm overflow-hidden aspect-4/5 bg-neutral-900/80 border border-white/10 ring-1 ring-white/10 shadow-2xl group backdrop-blur-md">
            <CornerBorders size="w-3.5 h-3.5" className="border-amber-400" />
            <img
              src={selectedPhoto?.url}
              alt={selectedPhoto?.title || "Photo"}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
