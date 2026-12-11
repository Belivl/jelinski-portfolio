import { useMemo } from "react";
import { PostageStamp } from "./PostageStamp";
import { useLanguage } from "@/lib/LanguageContext";

interface PostcardBackProps {
  category?: string;
  place?: string;
  city?: string;
  title?: string;
  id?: string;
  date?: string;
  tags?: string[];
  photoCount?: number;
}

export function PostcardBack({
  category = "",
  place = "",
  city = "",
  title = "",
  id = "",
  date = "",
  tags = [],
  photoCount = 0,
}: PostcardBackProps) {
  const { t } = useLanguage();

  const translatedBlog = (t.data.blog as any)[id] || {};
  const displayTitle = translatedBlog.title || title;
  const locationText =
    translatedBlog.place ||
    translatedBlog.city ||
    place ||
    city ||
    t.postcard.defaultLocation;

  const tagsText =
    tags.length > 0
      ? tags
          .slice(0, 3)
          .map((tagKey) => {
            const translatedTag =
              (t.gallery.tags as any)[tagKey] || tagKey;
            return `#${translatedTag}`;
          })
          .join(" ")
      : t.postcard.defaultTags;

  // Contextual handwritten note based on post metadata
  const handwrittenMessage = useMemo(() => {
    const greeting = t.postcard.greetingsFrom.replace("{location}", locationText);
    const body = t.postcard.bodyText
      .replace("{title}", displayTitle)
      .replace("{date}", date || t.postcard.thisSeason);
    const subtext = t.postcard.subtext
      .replace("{count}", String(photoCount || 1))
      .replace("{location}", locationText);
    const signoff = t.postcard.signoff;
    const author = t.postcard.author;

    return { greeting, body, subtext, signoff, author };
  }, [t.postcard, locationText, displayTitle, date, photoCount]);

  return (
    <div className="relative w-full h-full aspect-video rounded-sm overflow-hidden bg-white text-black/70 border border-neutral-300 p-3 sm:p-5 md:p-7 select-none flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.35)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.18)]">
      {/* Raw Paper Material Texture Overlays */}
      <img
        src="/noise.svg"
        alt="paper grain"
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none mix-blend-multiply"
      />

      {/* Subtle edge vignette for raw physical cardstock feel */}
      <div className="absolute inset-0 shadow-[inset_0_0_30px_rgba(0,0,0,0.06)] pointer-events-none" />

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between border-b-2 border-black/30 pb-2 mb-2">
        <div className="flex items-center gap-3">
          <span className=" text-[11px] sm:text-xs md:text-sm  font-bold uppercase ">
            {t.postcard.header}
          </span>
        </div>
        <div className=" text-[9px] sm:text-[10px]  uppercase tracking-wider font-semibold">
          #{id ? id.toUpperCase() : "2026"}
        </div>
      </div>

      {/* Main Postcard Body: Two-Column Layout */}
      <div className="relative z-10 grid grid-cols-2 gap-4 sm:gap-6 md:gap-8 flex-1 items-stretch">
        {/* LEFT COLUMN: Handwritten Personal Letter / Story Note */}
        <div className="flex flex-col justify-between pr-2 sm:pr-4">
          <div className="space-y-1.5 sm:space-y-2.5 font-handwriting  text-sm sm:text-base md:text-xl lg:text-[22px] leading-snug sm:leading-relaxed font-semibold">
            <p className=" text-base sm:text-lg md:text-2xl ">
              {handwrittenMessage.greeting}
            </p>
            <p>{handwrittenMessage.body}</p>
            <p>{handwrittenMessage.subtext}</p>
          </div>

          {/* Signoff */}
          <div className="pt-2 font-handwriting ">
            <p className="text-xs sm:text-sm md:text-base  font-semibold">
              {handwrittenMessage.signoff}
            </p>
            <p className="font-bold text-base sm:text-lg md:text-3xl  tracking-wide">
              {handwrittenMessage.author}
            </p>
          </div>
        </div>

        {/* CENTER DIVIDING LINE */}
        <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-[1.5px] h-full bg-black/30" />
          <span className="absolute rotate-90 text-[8px]  font-bold tracking-widest whitespace-nowrap uppercase bg-white px-2">
            {t.postcard.subline}
          </span>
        </div>

        {/* RIGHT COLUMN: Postage Stamp & Ruled Addressee Lines */}
        <div className="flex flex-col justify-between pl-2 sm:pl-4">
          {/* Top Right: Affixed Postage Stamp (clean image, tighter shadow) */}
          <div className="flex justify-end items-start relative">
            <div className="pointer-events-none">
              <PostageStamp
                category={category}
                place={place}
                city={city}
                title={displayTitle}
                id={id}
                size="lg"
                drawn
              />
            </div>

            {/* Overlapping Wavy Postmark Ink Lines in Crisp Black */}
            <svg
              className="absolute right-14 sm:right-16 md:right-20 top-2 w-20 sm:w-28 h-10 pointer-events-none text-black opacity-85"
              viewBox="0 0 100 36"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M 0 6 Q 12 0 24 6 T 48 6 T 72 6 T 96 6" />
              <path d="M 0 14 Q 12 8 24 14 T 48 14 T 72 14 T 96 14" />
              <path d="M 0 22 Q 12 16 24 22 T 48 22 T 72 22 T 96 22" />
              <path d="M 0 30 Q 12 24 24 30 T 48 30 T 72 30 T 96 30" />
            </svg>
          </div>

          {/* Ruled Address Lines in Black */}
          <div className="space-y-2 sm:space-y-3 md:space-y-4 pt-2 mb-12 text-black/70">
            {/* Line 2: Story Title / Collection */}
            <div className="border-b-2 border-black/30 pb-0.5 flex items-baseline justify-between">
              <span className="text-[8px] sm:text-[9px]   font-bold uppercase tracking-wider">
                {t.postcard.storyLabel}
              </span>
              <span className="font-handwriting text-sm sm:text-base md:text-xl  font-semibold truncate max-w-[200px] sm:max-w-xs">
                {displayTitle}
              </span>
            </div>

            {/* Line 3: Location */}
            <div className="border-b-2 border-black/30 pb-0.5 flex items-baseline justify-between">
              <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                {t.postcard.placeLabel}
              </span>
              <span className="font-handwriting text-sm sm:text-base md:text-xl  font-semibold">
                {locationText}
              </span>
            </div>

            {/* Line 4: Country / Coordinates */}
            <div className="border-b-2 border-black/30 pb-0.5 flex items-baseline justify-between">
              <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider">
                {t.postcard.dateLabel}
              </span>
              <span className=" text-[10px] sm:text-xs  font-bold">
                {date || "2026"} • {tagsText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar Footer */}
      <div className="relative z-10 pt-2 border-t-2 border-black/30 flex justify-between items-center text-[9px] text-black/80 font-bold">
        <div className="tracking-widest uppercase text-black/30 font-extrabold">
          {t.postcard.footerDomain}
        </div>
      </div>

      {/* Prominent noticeable light / glare under cursor on hover */}
      <div
        className="absolute inset-0 rounded-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            "radial-gradient(circle 400px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0.12) 40%, transparent 75%)",
          mixBlendMode: "soft-light",
        }}
      />
      <div
        className="absolute inset-0 rounded-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            "radial-gradient(circle 280px at var(--x, 50%) var(--y, 50%), rgba(255, 255, 255, 0.25), transparent 70%)",
        }}
      />
    </div>
  );
}
