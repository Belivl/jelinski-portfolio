import { useState } from "react";
import { Image, ImageKitProvider } from "@imagekit/react";
import { cn, getDevImageUrl } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";
import { handlePhotoContextMenu } from "@/lib/imageProtection";

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  transformation?: any[];
  showAltOnHover?: boolean;
  protectImage?: boolean;
}

// Global cache for loaded image URLs so remounted components don't flash or re-fade
const loadedImageUrls = new Set<string>();

export function SmartImage({
  src,
  alt,
  className,
  width,
  height,
  priority = false,
  objectTop = false,
  objectPosition,
  transformation,
  showAltOnHover = true,
  protectImage = true,
  onLoad,
  onError,
  onContextMenu,
  style: userStyle,
  ...props
}: SmartImageProps & {
  objectTop?: boolean;
  objectPosition?: string;
}) {
  const [isLoaded, setIsLoaded] = useState(() => {
    if (priority) return true;
    if (!src) return false;
    return loadedImageUrls.has(src);
  });
  const [hasError, setHasError] = useState(false);

  if (!src) return null;

  const isProd = import.meta.env.PROD;
  const isAbsolute = className?.includes("absolute");

  const isPredefinedPosition =
    objectPosition &&
    ["top", "bottom", "center", "left", "right"].includes(objectPosition);

  const finalClass = cn(
    "block max-w-full transition-opacity duration-500 select-none",
    isAbsolute && "absolute inset-0 w-full h-full",
    objectTop && !objectPosition && "object-top",
    isPredefinedPosition && `object-${objectPosition}`,
    !isLoaded && "opacity-0",
    isLoaded && "opacity-100",
    className,
  );

  const handleContextMenu = (e: React.MouseEvent) => {
    if (onContextMenu) {
      onContextMenu(e as unknown as React.MouseEvent<HTMLImageElement>);
    } else if (protectImage) {
      handlePhotoContextMenu(e);
    }
  };

  // Compute final style merging objectPosition and user style
  const computedStyle: React.CSSProperties = {
    ...(objectPosition ? { objectPosition } : {}),
    ...(userStyle || {}),
  };

  const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (src) loadedImageUrls.add(src);
    setIsLoaded(true);
    if (onLoad) onLoad(e);
  };

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (!isProd && !hasError) {
      setHasError(true);
    }
    if (onError) onError(e);
  };

  const hasExplicitDimensions =
    className?.includes("h-") || className?.includes("w-") || isAbsolute;

  return (
    <div
      onContextMenu={handleContextMenu}
      className={cn(
        "group/smart-image relative transition-all duration-500 select-none",
        isAbsolute && "absolute inset-0 h-full w-full",
        className?.includes("h-full") && "h-full flex items-center justify-center",
        className?.includes("w-full") && "w-full",
        !isLoaded && !hasExplicitDimensions && "bg-muted/10 aspect-video md:aspect-auto",
        !isLoaded && isAbsolute && "bg-muted/30",
        isLoaded && "bg-transparent",
      )}
    >
      {!isLoaded && (
        <Skeleton className="absolute inset-0 z-10 w-full h-full" />
      )}

      {!isLoaded && showAltOnHover && alt && (
        <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover/smart-image:opacity-100 transition-opacity duration-300 pointer-events-none select-none p-4">
          <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/20 rounded-full text-xs text-white font-medium uppercase tracking-widest text-center">
            {alt}
          </span>
        </div>
      )}

      {isProd ? (
        <ImageKitProvider urlEndpoint="https://ik.imagekit.io/j3l1n5k1">
          <Image
            crossOrigin={props.crossOrigin}
            {...(src.startsWith("http") || src.startsWith("/")
              ? { src }
              : { path: src })}
            width={width}
            height={height}
            alt={alt}
            className={finalClass}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            lqip={{ active: true, quality: 20 }}
            transformation={transformation}
            onLoad={handleLoad}
            onError={handleError}
            onContextMenu={handleContextMenu}
            {...(props as any)}
            style={computedStyle}
          />
        </ImageKitProvider>
      ) : (
        <img
          crossOrigin={props.crossOrigin}
          {...(props as any)}
          src={hasError ? src : getDevImageUrl(src)}
          width={width}
          height={height}
          alt={alt}
          className={finalClass}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={handleLoad}
          onError={handleError}
          onContextMenu={handleContextMenu}
          style={computedStyle}
        />
      )}
    </div>
  );
}
