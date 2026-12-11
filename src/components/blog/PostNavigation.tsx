import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { PostCard } from "@/components/ui/PostCard";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/data/photos";

/** A neighbouring story: direction label above the regular journal postcard, sized down. */
function NeighbourStory({ post, side }: { post: BlogPost; side: "prev" | "next" }) {
  const { t } = useLanguage();
  const isPrev = side === "prev";
  const Arrow = isPrev ? ArrowLeft : ArrowRight;
  return (
    <div className="w-full max-w-sm md:max-w-72 space-y-2">
      <p
        className={cn(
          "flex items-center gap-1.5 text-xs font-semibold text-neutral-400",
          isPrev ? "justify-start" : "flex-row-reverse justify-start",
        )}
      >
        <Arrow className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {isPrev ? t.blog.prevStory : t.blog.nextStory}
      </p>
      <PostCard post={post} columns={4} priority={false} />
    </div>
  );
}

/**
 * Story navigation under the gallery: the previous and next stories as journal postcards,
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
      {/* Phones: stacked, full-width cards, next story first. From md: previous, All stories, next in one row */}
      <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-[1fr_auto_1fr]">
        <div className="flex justify-center md:justify-end">{prevPost && <NeighbourStory post={prevPost} side="prev" />}</div>
        <div className="hidden md:flex justify-center self-center">{allStories}</div>
        <div className="order-first md:order-none flex justify-center md:justify-start">{nextPost && <NeighbourStory post={nextPost} side="next" />}</div>
      </div>
      <div className="mt-8 flex justify-center md:hidden">{allStories}</div>
    </nav>
  );
}
