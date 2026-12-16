import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { getStoryCoverPosition } from "@/data/storyCovers";
import { cn } from "@/lib/utils";
import { KEYCAP_SOCKET, keycapBezel, keycapFace, keycapTravel } from "@/components/ui/keycap/styles";
import { playKeyPress } from "@/lib/mechanicalAudio";
import type { BlogPost } from "@/data/photos";

/**
 * A neighbouring story as a slotted keycap: the cover with the title over it, and
 * "Previous story" / "Next story" on the key face below the image.
 */
function NeighbourStory({ post, side }: { post: BlogPost; side: "prev" | "next" }) {
  const { t } = useLanguage();
  const isPrev = side === "prev";
  const Arrow = isPrev ? ArrowLeft : ArrowRight;
  const title = (t.data.blog as Record<string, { title?: string }>)[post.id]?.title || post.title;
  const objectPosition =
    getStoryCoverPosition(post.id) ||
    (post.coverImage ? getStoryCoverPosition(post.coverImage) : undefined) ||
    (post.coverImageCrop === "top" ? "50% 0%" : undefined);

  return (
    // Slotted keycap: socket well → bevelled bezel → face holding the cover and the direction label
    <Link
      to={`/blog/${post.id}`}
      onClick={() => playKeyPress()}
      className={cn(
        "group block w-full max-w-sm md:max-w-72 p-1.5 rounded-2xl select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400",
        KEYCAP_SOCKET,
      )}
    >
      <div className={cn("rounded-xl p-px transition-all duration-150", keycapBezel(false), keycapTravel(false))}>
        <div className={cn("rounded-[11px] p-2 pb-0 transition-all duration-150", keycapFace(false))}>
          <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-900">
            {post.coverImage && (
              <SmartImage
                src={post.coverImage}
                alt=""
                objectPosition={objectPosition}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            )}
            {/* Even darkening so the title reads on any cover */}
            <div className="absolute inset-0 bg-black/40 transition-colors group-hover:bg-black/30" />
            <span className="absolute inset-0 flex items-center justify-center px-4 text-center font-script1 text-lg md:text-xl leading-snug text-white text-balance line-clamp-3 drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]">
              {title}
            </span>
          </div>

          <span
            className={cn(
              "flex items-center gap-1.5 px-1 py-2 text-[11px] md:text-xs font-bold uppercase tracking-wide group-hover:text-neutral-900 dark:group-hover:text-white transition-colors",
              isPrev ? "justify-start" : "flex-row-reverse justify-start",
            )}
          >
            <Arrow
              className={cn(
                "w-3.5 h-3.5 shrink-0 stroke-3 transition-transform",
                isPrev ? "group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5",
              )}
              aria-hidden="true"
            />
            {isPrev ? t.blog.prevStory : t.blog.nextStory}
          </span>
        </div>
      </div>
    </Link>
  );
}

/**
 * Story navigation under the gallery: the previous and next stories as image buttons,
 * with "All stories" between them. A missing neighbour (first/last story) leaves its slot empty.
 */
export function PostNavigation({ prevPost, nextPost }: { prevPost: BlogPost | null; nextPost: BlogPost | null }) {
  const { t } = useLanguage();
  const allStories = (
    <KeyCapButton to="/gallery?view=stories" size="lg">
      <span className="flex items-center gap-2">
        <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t.blog.allStories}</span>
      </span>
    </KeyCapButton>
  );

  return (
    <nav aria-label={t.blog.allStories} className="mx-auto w-full max-w-4xl">
      {/* Phones: stacked, full-width buttons, next story first. From md: previous, All stories, next in one row */}
      <div className="grid grid-cols-1 items-center gap-6 md:gap-8 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex justify-center md:justify-end">{prevPost && <NeighbourStory post={prevPost} side="prev" />}</div>
        <div className="hidden md:flex justify-center">{allStories}</div>
        <div className="order-first md:order-0 flex justify-center md:justify-start">{nextPost && <NeighbourStory post={nextPost} side="next" />}</div>
      </div>
      <div className="mt-8 flex justify-center md:hidden">{allStories}</div>
    </nav>
  );
}
