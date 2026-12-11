import { useLanguage } from "@/lib/LanguageContext";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import { ShowcaseCategory } from "./featured/ShowcaseCategory";

/** "What can I create for you?": one showcase row per session type, with an inquiry link. */
export function FeaturedGallery() {
  const { t } = useLanguage();

  return (
    <section id="featured-showcase" className="relative bg-background py-12 md:py-20 overflow-hidden text-foreground">
      <div className="z-10 relative mx-auto px-4 sm:px-6 max-w-6xl container">
        <h2 className="mb-10 md:mb-14 pb-6 font-bold text-foreground text-center text-2xl sm:text-3xl md:text-5xl tracking-tight">
          {t.featured.title}
        </h2>

        <div className="space-y-16 md:space-y-24">
          {CLIENT_SHOWCASE_CATEGORIES.map((category, catIdx) => (
            <ShowcaseCategory
              key={category.id}
              category={category}
              catIdx={catIdx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
