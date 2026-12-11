import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutGrid,
  BookOpen,
  AlignJustify,
  Image as ImageIcon,
  Grid3X3,
} from "lucide-react";
import type { Photo } from "@/data/photos";
import type { BlogGalleryStyleType } from "./types";
import { MasonryStyle } from "./MasonryStyle";
import { EditorialStyle } from "./EditorialStyle";
import { JustifiedStyle } from "./JustifiedStyle";
import { PolaroidStyle } from "./PolaroidStyle";
import { UniformGridStyle } from "./UniformGridStyle";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/LanguageContext";

const STORAGE_KEY = "blog_gallery_style_pref";

const STYLE_OPTIONS: {
  id: BlogGalleryStyleType;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "masonry",
    label: "Masonry",
    shortLabel: "Masonry",
    icon: LayoutGrid,
  },
  {
    id: "editorial",
    label: "Editorial bento",
    shortLabel: "Editorial",
    icon: BookOpen,
  },
  {
    id: "justified",
    label: "Justified rows",
    shortLabel: "Rows",
    icon: AlignJustify,
  },
  {
    id: "polaroid",
    label: "Polaroid prints",
    shortLabel: "Polaroid",
    icon: ImageIcon,
  },
  {
    id: "grid",
    label: "Uniform grid",
    shortLabel: "Grid",
    icon: Grid3X3,
  },
];

interface BlogGallerySwitcherProps {
  photos: Photo[];
  onPhotoClick: (index: number) => void;
  title?: string;
}

export function BlogGallerySwitcher({
  photos,
  onPhotoClick,
  title,
}: BlogGallerySwitcherProps) {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize style from URL first, then localStorage, defaulting to "masonry"
  const [selectedStyle, setSelectedStyle] = useState<BlogGalleryStyleType>(() => {
    const urlStyle = searchParams.get("galleryStyle") as BlogGalleryStyleType;
    if (urlStyle && STYLE_OPTIONS.some((o) => o.id === urlStyle)) {
      return urlStyle;
    }
    const saved = localStorage.getItem(STORAGE_KEY) as BlogGalleryStyleType;
    if (saved && STYLE_OPTIONS.some((o) => o.id === saved)) {
      return saved;
    }
    return "masonry";
  });

  // Keep state in sync with URL if user navigates back/forward
  useEffect(() => {
    const urlStyle = searchParams.get("galleryStyle") as BlogGalleryStyleType;
    if (urlStyle && STYLE_OPTIONS.some((o) => o.id === urlStyle)) {
      setSelectedStyle(urlStyle);
    }
  }, [searchParams]);

  const handleSelectStyle = (style: BlogGalleryStyleType) => {
    setSelectedStyle(style);
    localStorage.setItem(STORAGE_KEY, style);

    // Update URL query param without full reload
    const newParams = new URLSearchParams(searchParams);
    newParams.set("galleryStyle", style);
    setSearchParams(newParams, { replace: true });
  };

  return (
    <div className="w-full">
      {/* Gallery Section Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 my-8 py-5 ">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            {t.blog.gallery}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full text-xs  font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25">
            {photos.length} {photos.length === 1 ? "FRAME" : "FRAMES"}
          </span>
        </div>

        {/* Gallery style switcher: same keycap group as the navbar */}
        {/* Mobile: one full-width row of icon keys (labels from sm), so nothing scrolls sideways */}
        <div className="flex items-center w-full sm:w-auto max-w-full">
          <KeyCapSocket role="group" aria-label={t.blog.gallery} className="flex w-full gap-1 sm:inline-flex sm:w-auto sm:shrink-0">
            {STYLE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedStyle === option.id;

              return (
                <KeyCapButton
                  key={option.id}
                  size="md"
                  withSocket={false}
                  active={isSelected}
                  aria-pressed={isSelected}
                  disableSound={isSelected}
                  onClick={() => handleSelectStyle(option.id)}
                  title={option.label}
                  aria-label={option.label}
                  className={cn("flex-1 sm:flex-none sm:shrink-0", isSelected && "pointer-events-none")}
                >
                  <Icon aria-hidden="true" className="size-4 sm:mr-1.5 sm:size-3.5 shrink-0" />
                  <span className="font-bold hidden md:inline">{option.label}</span>
                  <span className="font-bold hidden sm:inline md:hidden">{option.shortLabel}</span>
                </KeyCapButton>
              );
            })}
          </KeyCapSocket>
        </div>
      </div>

      {/* Gallery Render Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedStyle}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="w-full"
        >
          {selectedStyle === "masonry" && (
            <MasonryStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
          )}
          {selectedStyle === "editorial" && (
            <EditorialStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
          )}
          {selectedStyle === "justified" && (
            <JustifiedStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
          )}
          {selectedStyle === "polaroid" && (
            <PolaroidStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
          )}
          {selectedStyle === "grid" && (
            <UniformGridStyle photos={photos} onPhotoClick={onPhotoClick} title={title} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
