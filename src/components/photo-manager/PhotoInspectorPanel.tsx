import { Card } from "@/components/ui/card";
import { Camera } from "lucide-react";
import { BulkEditView } from "./BulkEditView";
import type { BulkEditViewProps } from "./BulkEditView";
import { SoloEditView } from "./SoloEditView";
import type { SoloEditViewProps } from "./SoloEditView";
import type { Photo } from "./types";

export interface PhotoInspectorPanelProps {
  bulkMode: boolean;
  selectedPhotos: Set<string>;
  selectedPhoto: Photo | undefined;
  bulkProps: Omit<BulkEditViewProps, "photos" | "selectedPhotos">;
  soloProps: Omit<SoloEditViewProps, "selectedPhoto" | "bulkMode" | "selectedPhotos">;
  photos: Photo[];
}

export function PhotoInspectorPanel({
  bulkMode,
  selectedPhotos,
  selectedPhoto,
  bulkProps,
  soloProps,
  photos,
}: PhotoInspectorPanelProps) {
  return (
    <div className="h-full overflow-y-auto p-3 bg-neutral-950">
      {bulkMode && selectedPhotos.size > 0 ? (
        <BulkEditView
          photos={photos}
          selectedPhotos={selectedPhotos}
          {...bulkProps}
        />
      ) : selectedPhoto ? (
        <SoloEditView
          selectedPhoto={selectedPhoto}
          bulkMode={bulkMode}
          selectedPhotos={selectedPhotos}
          {...soloProps}
        />
      ) : (
        <div className="h-full flex items-center justify-center p-6">
          <Card className="bg-neutral-900/50 backdrop-blur-xl border-white/10 p-8 max-w-sm text-center space-y-4 shadow-2xl gap-0">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Camera className="w-8 h-8 text-amber-400 opacity-80" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">
                No Photo Selected
              </h3>
              <p className="text-xs text-neutral-400">
                Select a photo entry from the archive list on the left to inspect
                and edit metadata.
              </p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
