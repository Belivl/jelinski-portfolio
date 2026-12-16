import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { type Photo } from "@/data/photos.ts";
import { ArrowLeft, Calendar, Images, MapPin, Tag } from "lucide-react";
import { GlassScreen } from "@/components/gallery/GlassScreen";
import { GlowContent } from "@/components/gallery/GlowContent";
import { motion, AnimatePresence } from "motion/react";
import { PhotoLightbox } from "@/components/gallery/PhotoLightboxNew";
import { useLanguage } from "@/lib/LanguageContext";
import { SmartImage } from "@/components/ui/SmartImage";
import { SEO } from "@/components/SEO";
import { NotFound } from "@/pages/404";
import { getBlogPost, getBlogPosts } from "@/lib/contentful";
import type { BlogPost as BlogPostType } from "@/data/photos";
import { useAllPhotos } from "@/hooks/usePhotos";
import {
  PostageStamp,
  getDeterministicStampTransform,
} from "@/components/ui/PostageStamp";
import { getStoryCoverPosition } from "@/data/storyCovers";
import { PostcardBack } from "@/components/ui/PostcardBack";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { BlogGallery } from "@/components/blog/gallery/BlogGallery";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { PostNavigation } from "@/components/blog/PostNavigation";
import { PhotoCredits } from "@/components/gallery/PhotoCredits";
import {
  filterPosts,
  readSavedSelection,
  withNormalizedCategory,
} from "@/components/gallery/gallerySelection";

export function BlogPost() {
  const { t } = useLanguage();
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [post, setPost] = useState<BlogPostType | null>(null);
  const [allPosts, setAllPosts] = useState<BlogPostType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  // Below sm the 16:9 back is too short for its text, so a tap opens it in a dialog instead of flipping
  const [isBackDialogOpen, setIsBackDialogOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const boundingRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const [targetPost, posts] = await Promise.all([
          getBlogPost(id),
          getBlogPosts(),
        ]);
        setPost(targetPost);
        setAllPosts(posts);
      } catch (error) {
        console.error("Error fetching blog post:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Prev/next follow the gallery's saved filters, so browsing stays inside the filtered set.
  // A post outside that set (e.g. opened from elsewhere) walks every post instead.
  const navPosts = useMemo(() => {
    const selection = readSavedSelection();
    if (!selection || !post) return allPosts;
    const filtered = filterPosts(
      allPosts.map(withNormalizedCategory),
      selection.filters,
      selection.sortOrder,
    );
    return filtered.some((p) => p.id === post.id) ? filtered : allPosts;
  }, [allPosts, post]);

  // Handle deep linking - MOVED UP and made safe
  // We need to calculate postPhotos before this hook, or memoize it
  const allPhotos = useAllPhotos();

  const postPhotos = useMemo(() => {
    if (!post) return [];

    const translated = (t.data.blog as any)[post.id] || {};
    const title = translated.title || post.title;

    // Helper to normalize URLs for comparison (strip protocol and query params)
    const normalizeUrl = (url: string) => {
      if (!url) return "";
      return url
        .replace(/^https?:\/\//, "")
        .split("?")[0]
        .replace(/^\/\//, "");
    };

    // Map post images to Photo objects
    const explicitPhotos: Photo[] = post.images.map(
      (imgUrl: string, index: number) => {
        const normalizedImgUrl = normalizeUrl(imgUrl);

        // Try to find existing photo object in Convex data
        const existingPhoto = allPhotos.find(
          (p: Photo) => normalizeUrl(p.url) === normalizedImgUrl,
        );

        if (existingPhoto) return existingPhoto;

        // Fallback for images not in the main photos array or failing match
        return {
          id: `post-${post.id}-img-${index}`,
          url: imgUrl,
          title: title,
          category: (post.category as any) || "event",
          camera: "Unknown", // Fallback camera
          tags: [],
          date: post.date,
          place: post.city || post.place, // Use post metadata as fallback
        };
      },
    );

    // Merge and deduplicate
    const uniqueUrls = new Set<string>();
    const result: Photo[] = [];

    [...explicitPhotos].forEach((photo: Photo) => {
      const norm = normalizeUrl(photo.url);
      if (!uniqueUrls.has(norm)) {
        uniqueUrls.add(norm);
        result.push(photo);
      }
    });

    return result;
  }, [post, allPhotos, t.data.blog]);

  useEffect(() => {
    const photoId = searchParams.get("photoId");
    if (photoId && postPhotos.length > 0) {
      const index = postPhotos.findIndex((p) => p.id === photoId);
      if (index !== -1) {
        setCurrentImageIndex(index);
        setIsLightboxOpen(true);
      }
    }
  }, [searchParams, postPhotos]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 pb-20 bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500" />
      </div>
    );
  }

  if (!post) {
    return <NotFound />;
  }

  const translated = (t.data.blog as any)[post.id] || {};
  const title = translated.title || post.title;
  const locationText =
    translated.place ||
    translated.city ||
    post.place ||
    post.city ||
    t.postcard.unknownLocation;
  const { rotation, offsetX, offsetY } = getDeterministicStampTransform(
    post.id || title,
  );

  const currentPostIndex = navPosts.findIndex((p) => p.id === post.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen pt-10 md:pt-14 pb-20 bg-background"
    >
      <SEO title={title} image={post.coverImage} type="article" />
      <article className="container mx-auto px-6 max-w-9xl cursor-default">
        {/* Post header: lightbox-style control panel, back key beside a glass screen */}
        <header className="flex justify-center mb-8 md:mb-10 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
            className="flex flex-col sm:flex-row items-stretch gap-3 md:gap-5 bg-[#1a1a1a] shadow-[0_10px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.05)] px-2 md:px-4 py-2 border-white/5 border-t-2 border-l rounded-xl w-full  max-w-full plastic-texture"
          >
            <KeyCapButton
              to="/gallery?view=stories"
              withSocket={true}
              size="xl"
              // Full width on mobile, where the key sits above the screen
              className="w-full sm:w-auto"
              socketClassName="w-full sm:w-auto shrink-0 self-stretch sm:self-center h-fit"
              innerClassName="px-4 py-3 text-sm font-semibold"
            >
              <span className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4 stroke-[2.5] text-white group-hover:text-neutral-400 shrink-0 transition-all duration-300 group-hover:-translate-x-0.5" />
                <span className="uppercase tracking-wider">{t.blog.back}</span>
              </span>
            </KeyCapButton>

            {/* Same glass CRT screen as the lightbox info display */}
            <GlassScreen
              // flex-1 only in the sm row: in the mobile column, flex-basis 0 + overflow-hidden collapses the screen and clips its text
              className="sm:flex-1 w-full min-w-0 items-stretch"
              contentClassName="flex flex-col gap-1 text-amber-100 w-full"
              softOnMobile
            >
              {/* Glow drawn inside one h1 (GlowContent would repeat the heading 3x in the DOM) */}
              <h1 className="relative mx-0.5 font-bold uppercase tracking-wider text-lg md:text-xl leading-tight wrap-break-word sm:truncate drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">
                <span className="relative z-10">{title}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 blur-sm opacity-40 text-amber-400 pointer-events-none"
                >
                  {title}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute inset-0 blur-[1.5px] opacity-50 text-amber-300 pointer-events-none"
                >
                  {title}
                </span>
              </h1>

              <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 mx-0.5 text-xs md:text-sm text-amber-100/70">
                {[
                  {
                    label: t.blog.metaCategory,
                    icon: Tag,
                    value:
                      t.gallery.tagCategories[
                        post.category as keyof typeof t.gallery.tagCategories
                      ] ||
                      post.category ||
                      "Photography",
                    accent: true,
                  },
                  { label: t.blog.metaDate, icon: Calendar, value: post.date },
                  {
                    label: t.blog.metaPlace,
                    icon: MapPin,
                    value: locationText,
                  },
                  {
                    label: t.blog.metaPhotos,
                    icon: Images,
                    value:
                      postPhotos.length > 0 ? String(postPhotos.length) : null,
                  },
                ]
                  .filter((item) => item.value)
                  .map((item) => (
                    <div
                      key={item.label}
                      className="flex items-start sm:items-center gap-1.5 min-w-0"
                      title={item.label}
                    >
                      <dt>
                        <span className="sr-only">{item.label}</span>
                        <GlowContent
                          blurAmount="blur-sm"
                          glowOpacity="opacity-30"
                          variant="amber"
                        >
                          <item.icon aria-hidden="true" className="w-3 h-3" />
                        </GlowContent>
                      </dt>
                      {/* Wraps on mobile instead of cutting off; one line from sm */}
                      <dd className="min-w-0 wrap-break-word sm:truncate tabular-nums">{item.value}</dd>
                    </div>
                  ))}
              </dl>

              <PhotoCredits photos={postPhotos} where="story" storyId={post.id} />
            </GlassScreen>
          </motion.div>
        </header>

        {/* Postcard Presentation Wrapper with 3D Flip */}
        <div
          className="relative max-w-5xl mx-auto mb-12"
          style={{ perspective: "1500px" }}
        >
          {/* Flip Toggle Pill */}

          {/* 3D Flippable Card Container with Hover Panning & Backside Tilting */}
          <div
            onClick={() => {
              if (window.matchMedia("(min-width: 640px)").matches) {
                setIsCardFlipped((prev) => !prev);
              } else {
                setIsBackDialogOpen(true);
              }
            }}
            onMouseLeave={(ev) => {
              boundingRef.current = null;
              ev.currentTarget.style.setProperty("--x-rotation", "0deg");
              ev.currentTarget.style.setProperty("--y-rotation", "0deg");
            }}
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

              const tiltX = isCardFlipped ? -yRotation : yRotation;
              const tiltY = isCardFlipped ? -xRotation : xRotation;

              ev.currentTarget.style.setProperty("--x-rotation", `${tiltX}deg`);
              ev.currentTarget.style.setProperty("--y-rotation", `${tiltY}deg`);
              ev.currentTarget.style.setProperty(
                "--x",
                `${xPercentage * 100}%`,
              );
              ev.currentTarget.style.setProperty(
                "--y",
                `${yPercentage * 100}%`,
              );
            }}
            className="group relative w-full cursor-pointer transition-transform duration-700 ease-out select-none"
            style={{
              transformStyle: "preserve-3d",
              transform: isCardFlipped
                ? "rotateX(180deg) rotateX(var(--x-rotation, 0deg)) rotateY(var(--y-rotation, 0deg))"
                : "rotateX(var(--x-rotation, 0deg)) rotateY(var(--y-rotation, 0deg))",
            }}
          >
            {/* FRONT SIDE: Physical Postcard Cover (Photo + Stamp + Title) */}
            <div
              className="relative w-full rounded-md dark:bg-neutral-100 bg-neutral-800 p-2 pb-0 sm:p-3 sm:pb-0 md:p-4 md:pb-0 shadow-[0_4px_20px_rgba(0,0,0,0.35)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.18)] border border-neutral-700/50 flex flex-col text-neutral-700 overflow-hidden"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
              }}
            >
              {/* Adapted Tactile Postcard Cardstock Texture */}
              <div className="absolute inset-0 rounded-md overflow-hidden pointer-events-none z-0">
                <AdaptedPaperTexture
                  variant="postcard"
                  className="w-full h-full opacity-70 dark:opacity-85 mix-blend-multiply dark:mix-blend-normal"
                />
              </div>

              {/* Physical Postage Stamp (Bigger, natural image, tighter shadow) */}
              <div
                className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 md:top-4 md:right-4 z-30 transition-transform duration-300 pointer-events-none"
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
                  size="xl"
                  drawn
                />
              </div>

              {/* Photo Frame */}
              <div className="rounded-sm overflow-hidden border border-t-neutral-600 border-b-neutral-200 border-x-neutral-400 relative aspect-video w-full bg-neutral-900 z-10">
                <div className="relative w-full h-full">
                  <h2
                    style={{
                      WebkitTextStrokeWidth: "0.5px",
                      WebkitTextStrokeColor: "rgba(0, 0, 0, 0.5)",
                    }}
                    className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-debossed mix-blend-hard-light text-center z-10 opacity-95 absolute inset-0 flex items-center justify-center font-script1 leading-tight transition-all duration-200 text-balance px-4"
                  >
                    {title}
                  </h2>
                  <img
                    src="/noise.svg"
                    alt="noise"
                    className="absolute inset-0 z-10 opacity-40 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-black/15 z-10" />
                  <SmartImage
                    src={post.coverImage}
                    alt={title}
                    width={1600}
                    priority={true}
                    objectPosition={
                      getStoryCoverPosition(post.id) ||
                      getStoryCoverPosition(post.coverImage) ||
                      (post.coverImageCrop === "top" ? "50% 0%" : undefined)
                    }
                    className={`w-full h-full object-cover ${post.coverImageCrop && !getStoryCoverPosition(post.id) && !getStoryCoverPosition(post.coverImage) ? `object-${post.coverImageCrop}` : "object-center"}`}
                  />
                </div>
              </div>

              {/* Postcard Bottom Metadata Bar (matching gallery PostCard) */}
              <div className="flex flex-row justify-between items-center px-1 py-1.5 sm:px-2 sm:py-2 md:px-3 md:py-2.5 w-full h-fit text-white relative z-10">
                <div className="flex items-center gap-2 md:gap-3 min-w-0 font-bold uppercase">
                  <div className="flex items-top gap-0.5 shrink-0 text-xs md:text-sm">
                    <span className="tabular-nums text-neutral-500 group-hover:text-neutral-400 font-bold">
                      {post.date}
                    </span>
                  </div>
                  <div className="flex items-top gap-0.5 min-w-0 truncate text-xs md:text-sm">
                    <span className="truncate text-neutral-500 group-hover:text-neutral-400 font-bold">
                      {locationText}
                    </span>
                  </div>
                </div>
                {/* Click to flip affordance on blog postcard */}
                <div className="text-neutral-500 group-hover:text-neutral-400 uppercase font-bold text-xs md:text-sm gap-1.5 items-center flex shrink-0">
                  <span>{t.postcard.flipCard}</span>
                  <span className="text-sm">↺</span>
                </div>
              </div>

              {/* Prominent noticeable light / glare under cursor on hover */}
              <div
                className="absolute inset-0 rounded-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
                style={{
                  background:
                    "radial-gradient(circle 400px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.12) 40%, transparent 75%)",
                  mixBlendMode: "soft-light",
                }}
              />
              <div
                className="absolute inset-0 rounded-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
                style={{
                  background:
                    "radial-gradient(circle 280px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.1), transparent 70%)",
                }}
              />
            </div>

            {/* BACK SIDE: Vintage Postcard Reverse Side */}
            <div
              className="absolute inset-0 w-full h-full"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateX(180deg)",
              }}
            >
              <PostcardBack
                category={post.category}
                place={post.place}
                city={post.city}
                title={title}
                id={post.id}
                date={post.date}
                tags={Array.from(
                  new Set(postPhotos.flatMap((p) => p.tags || [])),
                )}
                photoCount={postPhotos.length}
              />
            </div>
          </div>
        </div>

        {/* Mobile: full postcard back in a scrollable dialog */}
        <Dialog open={isBackDialogOpen} onOpenChange={setIsBackDialogOpen}>
          <DialogContent className="max-w-[calc(100vw-1.5rem)] sm:max-w-lg max-h-[90dvh] overflow-y-auto border-0 bg-transparent p-0 pt-12 shadow-none">
            <DialogTitle className="sr-only">{t.postcard.header}</DialogTitle>
            <PostcardBack
              layout="sheet"
              category={post.category}
              place={post.place}
              city={post.city}
              title={title}
              id={post.id}
              date={post.date}
              tags={Array.from(
                new Set(postPhotos.flatMap((p) => p.tags || [])),
              )}
              photoCount={postPhotos.length}
            />
          </DialogContent>
        </Dialog>

        <div className="mt-16">
          <BlogGallery
            photos={postPhotos}
            onPhotoClick={(index) => {
              setCurrentImageIndex(index);
              setIsLightboxOpen(true);
            }}
            title={title}
          />
        </div>

        <div className="mt-20 border-t border-white/10 pt-16">
          <PostNavigation
            prevPost={
              currentPostIndex > 0 ? navPosts[currentPostIndex - 1] : null
            }
            nextPost={
              currentPostIndex >= 0 && currentPostIndex < navPosts.length - 1
                ? navPosts[currentPostIndex + 1]
                : null
            }
          />
        </div>
      </article>

      <AnimatePresence mode="wait">
        {isLightboxOpen && (
          <PhotoLightbox
            key="blog-post-lightbox"
            photos={postPhotos}
            currentIndex={currentImageIndex}
            onClose={() => {
              setIsLightboxOpen(false);
              setSearchParams((params) => {
                params.delete("photoId");
                return params;
              });
            }}
            onIndexChange={setCurrentImageIndex}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
