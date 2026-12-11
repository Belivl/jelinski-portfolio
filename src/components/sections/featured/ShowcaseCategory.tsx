import { motion } from "motion/react";
import { Check } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { usePhotoMetadata } from "@/hooks/usePhotoMetadata";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import Stack from "@/components/Stack";
import { PolaroidCard } from "@/components/gallery/PolaroidCard";
import { ShinyText } from "@/components/ShinyText";
import { FeaturedKeycaps } from "./FeaturedKeycaps";
import { useShowcaseCategory } from "./useShowcaseCategory";

type ShowcaseCategoryData = (typeof CLIENT_SHOWCASE_CATEGORIES)[number];

/**
 * One kind of session: a swipeable polaroid stack beside its story, highlights and starting
 * price. Price and turnaround follow the admin's package overrides when set.
 */
export function ShowcaseCategory({
  category,
  catIdx,
}: {
  category: ShowcaseCategoryData;
  catIdx: number;
}) {
  const { t } = useLanguage();
  const resolvePhoto = usePhotoMetadata();
  const {
    title: categoryTitle,
    description: categoryDescription,
    highlights: effectiveHighlights,
    pricePLN: startingPricePLN,
  } = useShowcaseCategory(category);

  const isReversed = catIdx % 2 === 1;

  return (
    <motion.article
      key={category.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
      className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
        isReversed ? "lg:flex-row-reverse" : ""
      }`}
    >
      {/* 1. Polaroid Photo Stack Column (7 cols) */}
      <div
        className={`lg:col-span-7 flex flex-col items-center justify-center relative min-h-[400px] sm:min-h-[440px] md:min-h-[470px] ${
          isReversed ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <div className="w-full h-[380px] sm:h-[420px] md:h-[460px] relative flex items-center justify-center">
          <Stack
            randomRotation={true}
            sensitivity={160}
            sendToBackOnClick={true}
            autoplay={true}
            autoplayDelay={3500}
            pauseOnHover={true}
            maxVisible={4}
            cards={category.photos.map((rawPhoto, pIdx) => {
              const meta = resolvePhoto(rawPhoto);
              return (
                <PolaroidCard
                  key={rawPhoto.url}
                  url={rawPhoto.url}
                  title={meta.title}
                  place={meta.place}
                  objectPosition={meta.objectPosition}
                  blogPostId={meta.blogPostId}
                  orientation={rawPhoto.orientation}
                  index={pIdx}
                />
              );
            })}
          />
        </div>
      </div>

      {/* 2. Story & Details Column (5 cols) - De-cluttered & Scannable. Below lg it fills the
          width up to a readable max and sits centred under the stack. */}
      <div
        className={`lg:col-span-5 flex flex-col justify-center w-full max-w-xl mx-auto lg:max-w-none lg:mx-0 ${
          isReversed ? "lg:order-1" : "lg:order-2"
        }`}
      >
        <div className="space-y-4 sm:space-y-5">
          <div>
            <h3 className="font-bold text-foreground text-2xl sm:text-3xl tracking-tight leading-tight">
              {categoryTitle}
            </h3>
            {/* Short 1-Line Hook */}
            <p className="mt-2 text-foreground/80 text-xs sm:text-sm leading-relaxed font-normal">
              {categoryDescription}
            </p>
          </div>

          {/* 3 Scannable Key Highlights */}
          {effectiveHighlights.length > 0 && (
            <div className="space-y-2">
              {effectiveHighlights.map((highlight, hIdx) => (
                <div
                  key={hIdx}
                  className="flex items-center gap-2 text-xs sm:text-sm text-foreground/85"
                >
                  <Check className="w-4 h-4 shrink-0 text-neutral-600 dark:text-neutral-400" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          )}

          {/* Pricing & CTA Container: Style 1 - Weddings (Tactile Glass Card with Glow) */}

            <div className="relative w-full lg:w-fit rounded-xl border border-neutral-500/30 bg-card p-4 sm:p-5 shadow-xs">

              <div className="relative flex justify-between items-baseline gap-2 pb-3 border-b border-border/60">
                <div>
                  <span className="text-lg sm:text-xl font-semibold text-neutral-700 dark:text-neutral-300 block">
                    {t.featured.startingFrom}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-baseline gap-1.5 justify-end">
                    <ShinyText
                      variant="gold"
                      speed={3}
                      className="font-bold text-xl sm:text-2xl"
                    >
                      {startingPricePLN} zł
                    </ShinyText>
                  </div>
                </div>
              </div>

              <div className="relative flex flex-wrap items-center gap-2 pt-3">
                <FeaturedKeycaps
                  inquiryLabel={t.featured.choosePackage}
                  photosLabel={t.featured.viewPhotos}
                  inquiryHref={`/contact?offer=${category.id}`}
                  galleryHref={`/gallery?view=photos&category=${category.galleryFilter}`}
                  offer={category.id}
                />
              </div>
            </div>      
        </div>
      </div>
    </motion.article>
  );
}
