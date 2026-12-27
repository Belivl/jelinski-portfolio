import { Image, Mail, Map } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { playKeyPress } from "@/lib/mechanicalAudio";
import { cn } from "@/lib/utils";
import { KEYCAP_SOCKET, keycapBezel, keycapFace, keycapTravel } from "@/components/ui/keycap/styles";

export type GalleryViewMode = "stories" | "photos" | "map";

/**
 * Stories / Photos / Map as a bank of three mechanical keys; the active one stays pressed.
 * `compact` is the denser mobile variant: keys share the width, smaller icon + label.
 */
export function ViewModeSwitch({
  value,
  onChange,
  compact = false,
  className,
}: {
  value: GalleryViewMode;
  onChange: (mode: GalleryViewMode) => void;
  compact?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const modes: { id: GalleryViewMode; label: string; tip: string; icon: typeof Image }[] = [
    { id: "stories", label: t.gallery.stories, tip: t.gallery.storiesTooltip, icon: Mail },
    { id: "photos", label: t.gallery.photos, tip: t.gallery.photosTooltip, icon: Image },
    { id: "map", label: t.gallery.map, tip: t.gallery.mapTooltip, icon: Map },
  ];

  return (
    <div
      role="group"
      aria-label="View mode switcher"
      className={cn("inline-flex items-center p-1 rounded-xl select-none gap-[2px]", KEYCAP_SOCKET, className)}
    >
      {modes.map(({ id, label, tip, icon: Icon }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              playKeyPress();
              onChange(id);
            }}
            aria-label={label}
            aria-pressed={active}
            title={tip}
            className={cn(
              "relative flex items-center justify-center rounded-[9px] h-9 cursor-pointer select-none transition-all duration-150 group",
              compact && "flex-1 min-w-0",
              active && "cursor-default",
              keycapTravel(active),
            )}
          >
            <div
              className={cn(
                "flex items-center justify-center w-full h-full rounded-lg p-px transition-all duration-150",
                keycapBezel(active),
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center h-full rounded-[6px] transition-all duration-150",
                  compact
                    ? "w-full gap-1.5 px-2 text-[11px] tracking-wide"
                    : "gap-2 px-4 sm:px-5 py-1.5 text-xs tracking-wider",
                  keycapFace(active),
                  active ? "font-bold" : "font-medium group-hover:text-neutral-900 dark:group-hover:text-white",
                )}
              >
                <Icon className="shrink-0 w-3.5 h-3.5" />
                <span className="truncate">{label}</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
