import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { Link } from "react-router-dom";
import { useRef, useMemo } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { SmartImage } from "./SmartImage";
import { getStoryCoverPosition } from "@/data/storyCovers";
import {
  PostageStamp,
  getDeterministicStampTransform,
} from "@/components/ui/PostageStamp";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";

type Props = {
  post: any;
  columns?: 2 | 3 | 4 | 5;
  /** Load the cover eagerly at high priority (true in grids above the fold). */
  priority?: boolean;
};

export function PostCardSkeleton({ columns = 3 }: { columns?: 2 | 3 | 4 | 5 }) {
  const cardPadding =
    columns === 2
      ? "p-2 pb-0 md:p-4 md:pb-0"
      : columns === 4
        ? "p-1.5 pb-0 md:p-2.5 md:pb-0"
        : columns === 5
          ? "p-1 pb-0 md:p-2 md:pb-0"
          : "p-1.5 pb-0 md:p-3 md:pb-0";

  return (
    <div
      className={`relative w-full flex flex-col rounded-md dark:shadow-xl shadow-2xl dark:bg-neutral-100 bg-neutral-800 ${cardPadding} animate-pulse`}
    >
      {/* Stamp Skeleton */}
      <div className="top-2 right-2 z-20 absolute bg-neutral-700/80 shadow-md rounded w-10 h-12" />

      {/* Media skeleton */}
      <div className="flex justify-center items-center bg-neutral-900 border border-neutral-700/80 rounded-sm aspect-video overflow-hidden">
        <Skeleton className="bg-neutral-700/50 rounded-none w-full h-full" />
      </div>

      {/* Metadata Skeleton */}
      <div className="flex flex-row justify-between items-center px-1 py-2 w-full">
        <div className="flex items-center gap-2.5 min-w-0">
          <Skeleton className="bg-neutral-700/60 rounded w-16 h-3.5" />
          <Skeleton className="bg-neutral-700/60 rounded w-20 h-3.5" />
        </div>
        <Skeleton className="bg-neutral-700/50 rounded w-12 h-3.5" />
      </div>
    </div>
  );
}

export function PostCard({ post, columns = 3, priority = true }: Props) {
  const { t } = useLanguage();
  const boundingRef = useRef<DOMRect | null>(null);

  const translated = (t.data.blog as any)[post.id] || {};
  const title = translated.title || post.title;
  const locationText =
    translated.place ||
    translated.city ||
    post.place ||
    post.city ||
    t.postcard.unknownLocation;

  const { rotation, offsetX, offsetY } = useMemo(() => {
    return getDeterministicStampTransform(post.id || title);
  }, [post.id, title]);

  // Dynamic typography and spacing based on column density
  const typography = useMemo(() => {
    switch (columns) {
      case 2:
        return {
          titleClass: "text-3xl sm:text-4xl md:text-5xl lg:text-6xl px-6",
          metaClass: "text-xs md:text-sm",
          iconClass: "w-4 h-4 md:w-4.5 md:h-4.5",
          btnTextClass: "text-xs md:text-sm",
          cardPadding: "p-2 pb-0 md:p-4 md:pb-0",
          stampSize: "lg" as const,
        };
      case 4:
        return {
          titleClass: "text-xl sm:text-2xl md:text-3xl lg:text-3xl px-3",
          metaClass: "text-[11px] md:text-xs",
          iconClass: "w-3 h-3 md:w-3.5 md:h-3.5",
          btnTextClass: "text-[11px] md:text-xs",
          cardPadding: "p-1.5 pb-0 md:p-2.5 md:pb-0",
          stampSize: "sm" as const,
        };
      case 5:
        return {
          titleClass: "text-base sm:text-lg md:text-xl lg:text-2xl px-2",
          metaClass: "text-[10px] md:text-[11px]",
          iconClass: "w-3 h-3",
          btnTextClass: "text-[10px] md:text-[11px]",
          cardPadding: "p-1 pb-0 md:p-2 md:pb-0",
          stampSize: "sm" as const,
        };
      case 3:
      default:
        return {
          titleClass: "text-2xl sm:text-3xl md:text-4xl lg:text-4xl px-4",
          metaClass: "text-xs md:text-sm",
          iconClass: "w-3.5 h-3.5 md:w-4 md:h-4",
          btnTextClass: "text-xs md:text-sm",
          cardPadding: "p-1.5 pb-0 md:p-3 md:pb-0",
          stampSize: "md" as const,
        };
    }
  }, [columns]);

  return (
    <Link to={`/blog/${post.id}`}>
      <div className="group flex flex-col text-sm perspective-midrange">
        <div
          onMouseLeave={() => (boundingRef.current = null)}
          onMouseEnter={(ev) => {
            boundingRef.current = ev.currentTarget.getBoundingClientRect();
          }}
          onMouseMove={(ev) => {
            if (!boundingRef.current) return;
            const x = ev.clientX - boundingRef.current.left;
            const y = ev.clientY - boundingRef.current.top;
            const xPercentage = x / boundingRef.current.width;
            const yPercentage = y / boundingRef.current.height;
            const xRotation = (xPercentage - 0.5) * 10;
            const yRotation = (0.5 - yPercentage) * 10;

            ev.currentTarget.style.setProperty(
              "--x-rotation",
              `${yRotation}deg`,
            );
            ev.currentTarget.style.setProperty(
              "--y-rotation",
              `${xRotation}deg`,
            );
            ev.currentTarget.style.setProperty("--x", `${xPercentage * 100}%`);
            ev.currentTarget.style.setProperty("--y", `${yPercentage * 100}%`);
          }}
          className={`group relative w-full flex flex-col rounded-md shadow-[0_4px_20px_rgba(0,0,0,0.35)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.18)] dark:bg-neutral-100 bg-neutral-800 ${typography.cardPadding} text-neutral-700 transition-transform ease-out hover:transform-[rotateX(var(--x-rotation))_rotateY(var(--y-rotation))_scale(1.03)]`}
        >
          {/* Adapted Tactile Postcard Cardstock Texture */}
          <div className="absolute inset-0 rounded-md overflow-hidden pointer-events-none z-0">
            <AdaptedPaperTexture
              variant="postcard"
              className="w-full h-full opacity-70 dark:opacity-85 mix-blend-multiply dark:mix-blend-normal"
            />
          </div>

          {/* Physical Postage Stamp */}
          <div
            className="top-2 right-2 z-30 absolute"
            style={{
              transform: `rotate(${rotation}deg) translate(${offsetX}px, ${offsetY}px)`,
            }}
          >
            <PostageStamp
              category={post.category}
              place={post.place}
              city={post.city}
              title={title}
              id={post.id}
              size={typography.stampSize}
              drawn
            />
          </div>

          <div className="border border-x-neutral-400 border-t-neutral-600 border-b-neutral-200 rounded-sm overflow-hidden relative z-10">
            <div className="relative transition-all duration-700">
              <h2
                style={{
                  WebkitTextStrokeWidth: "0.5px",
                  WebkitTextStrokeColor: "rgba(0, 0, 0, 0.5)",
                }}
                className={`${typography.titleClass} text-debossed mix-blend-hard-light text-center z-10 opacity-95 absolute inset-0 flex items-center justify-center font-script1 leading-tight transition-all duration-200 text-balance`}
              >
                {title}
              </h2>

              <img
                src="/noise.svg"
                alt="noise"
                className="z-10 absolute inset-0 opacity-40 pointer-events-none"
              />
              <div className="z-10 absolute inset-0 bg-black/15" />
              {post.coverImage ? (
                <SmartImage
                  src={`${post.coverImage}`}
                  alt={title}
                  objectPosition={
                    getStoryCoverPosition(post.id) ||
                    getStoryCoverPosition(post.coverImage) ||
                    (post.coverImageCrop === "top" ? "50% 0%" : undefined)
                  }
                  className={`w-full aspect-video object-cover ${post.coverImageCrop && !getStoryCoverPosition(post.id) && !getStoryCoverPosition(post.coverImage) ? `object-${post.coverImageCrop}` : "object-center"} overflow-hidden`}
                  priority={priority}
                />
              ) : (
                <div className="flex justify-center items-center bg-neutral-900 w-full aspect-video">
                  <Skeleton className="rounded-none w-full h-full" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-row justify-between items-center px-1 py-1.5 w-full h-fit text-white relative z-10">
            <div className="flex items-center gap-2 md:gap-3 min-w-0 font-bold uppercase">
              <div
                className={`flex items-top gap-0.5 shrink-0 ${typography.metaClass}`}
              >
                <span className="tabular-nums text-neutral-500 group-hover:text-neutral-400 font-bold">
                  {post.date}
                </span>
              </div>
              <div
                className={`flex items-top gap-0.5 min-w-0 truncate ${typography.metaClass}`}
              >
                <span className="truncate text-neutral-500 group-hover:text-neutral-400 font-bold">
                  {locationText}
                </span>
              </div>
            </div>
            <Button
              variant="link"
              className={`text-neutral-500 uppercase font-bold cursor-pointer ${typography.btnTextClass} hover:no-underline transition-transform gap-1 items-center flex group-hover:text-neutral-400 shrink-0 p-0 h-auto`}
            >
              <span className={columns >= 4 ? "hidden" : "sm:block hidden"}>
                {t.blog.viewPostcard}
              </span>
              <span className={columns >= 4 ? "block" : "block sm:hidden"}>
                {t.gallery.view}
              </span>
              <ArrowRight className="stroke-4 w-3.5 h-3.5 group-hover:-rotate-45 transition-transform text-neutral-500 group-hover:text-neutral-400" />
            </Button>
          </div>

          {/* Prominent noticeable light / glare under cursor on hover */}
          <div
            className="absolute inset-0 rounded-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            style={{
              background:
                "radial-gradient(circle 350px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0.12) 40%, transparent 75%)",
              mixBlendMode: "soft-light",
            }}
          />
          <div
            className="absolute inset-0 rounded-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
            style={{
              background:
                "radial-gradient(circle 240px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.25), transparent 70%)",
            }}
          />
        </div>
      </div>
    </Link>
  );
}
