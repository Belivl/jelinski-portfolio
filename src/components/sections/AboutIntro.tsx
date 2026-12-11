import { Suspense, lazy, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { StickerPeel } from "@/components/StickerPeel";
import { SmartImage } from "@/components/ui/SmartImage";
import { projects } from "@/data/projectData";
import { PolaroidCard } from "@/components/gallery/PolaroidCard";
import { useLanguage } from "@/lib/LanguageContext";
import { cn } from "@/lib/utils";
import type { PortraitPhoto } from "@/components/sections/about/ViewfinderHero";
import AdaptedPaperTexture from "../ui/PaperShader";

/* ------------------------------------------------------------------ sections */

const G = "/gfx/about";

interface Placement {
  width: number;
  rotate: number;
  /** Position inside the side gutter, in %. */
  top: number;
  left: number;
}

/** What sits in a scrap's gutter: a peelable sticker, the 3D metal cube, a floating UI card or an empty polaroid. */
type GutterItem =
  | (Placement & { kind?: "sticker"; src: string; peel: number })
  | (Placement & { kind: "cube" })
  | (Placement & { kind: "ui"; projectId: string })
  | (Placement & { kind: "polaroid" });

const MetalCube3D = lazy(() =>
  import("@/components/ui/MetalCube3D").then((m) => ({
    default: m.MetalCube3D,
  })),
);

type TitleKey = "photo" | "make" | "film" | "listen" | "taste";
type TextKey =
  | "descriptionPhoto"
  | "description"
  | "description2"
  | "description3"
  | "description4";

interface SectionMeta {
  title: TitleKey;
  text: TextKey;
  stickers: GutterItem[];
  /** Animated film grain + warm vignette over the paper. */
  grain?: boolean;
  /** Live numbers from the photo library under the text. */
  stats?: boolean;
  /** Kept with its copy and stickers, but not shown. */
  hidden?: boolean;
  /**
   * Desktop: pins the sticker cluster this many px below the note's top instead of centring it
   * on the note, so it can sit right under the corner polaroid (which ends about 120px down).
   */
  gutterTop?: number;
}

const SECTIONS: SectionMeta[] = [
  {
    title: "photo",
    text: "descriptionPhoto",
    stats: true,
    gutterTop: 108, // camera tucked just under the polaroid
    stickers: [
      {
        src: "/gfx/sonya6600.webp", // the camera from the gear section
        width: 108,
        rotate: -8,
        peel: 220,
        top: 0,
        left: 6,
      },
    ],
  },
  {
    title: "make",
    text: "description",
    gutterTop: 150, // cube a little below the polaroid
    stickers: [
      {
        kind: "cube",
        width: 116,
        rotate: 0,
        top: 0,
        left: 16,
      },
    ],
  },
  {
    title: "film",
    text: "description4",
    grain: true,
    hidden: true,
    stickers: [
      {
        src: `${G}/film.svg`,
        width: 110,
        rotate: 8,
        peel: 130,
        top: 2,
        left: 6,
      },
      {
        src: "/gfx/sonya6600.webp",
        width: 78,
        rotate: -12,
        peel: 300,
        top: 54,
        left: 34,
      },
    ],
  },
  {
    title: "listen",
    text: "description2",
    stickers: [
      {
        src: `${G}/vinyl_disc.webp`,
        width: 140,
        rotate: -6,
        peel: 45,
        top: 16,
        left: 4,
      },
    ],
  },
  {
    title: "taste",
    text: "description3",
    hidden: true,
    stickers: [
      {
        src: `${G}/torii.svg`,
        width: 104,
        rotate: 5,
        peel: 90,
        top: 0,
        left: 10,
      },
      {
        src: `${G}/pizza.svg`,
        width: 82,
        rotate: -16,
        peel: 200,
        top: 52,
        left: 0,
      },
      {
        src: `${G}/ramen.svg`,
        width: 86,
        rotate: 12,
        peel: 320,
        top: 58,
        left: 46,
      },
    ],
  },
];

/** Grain flicker: jump between offsets instead of sliding, like real film noise. */
const steps4 = (t: number) => Math.floor(t * 4) / 4;

export function AboutIntro({
  className,
  photos = [],
}: {
  className?: string;
  photos?: PortraitPhoto[];
}) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();

  const sections = useMemo(
    () =>
      SECTIONS.filter((meta) => !meta.hidden).map((meta) => ({
        meta,
        title: t.about.introTitles[meta.title],
        text: t.about[meta.text],
      })),
    [t],
  );

  return (
    <div className={cn("my-24 flex flex-col gap-20 sm:gap-16", className)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, rotate: -2 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -1.5 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="z-10 relative flex justify-center items-center mx-auto mb-8 sm:mb-10 select-none"
      >
        <div className="relative group/title">
          {/* Transparent tape decoration: Top-Left Corner (-rotate-36) */}
          <div className="-top-3.5 -left-4 sm:-left-5 z-20 absolute flex justify-center items-center border-white/20 bg-white/25 shadow-xs backdrop-blur-[2px] border w-14 sm:w-16 h-7 sm:h-8 -rotate-36 pointer-events-none">
            <div className="bg-black/10 w-full h-px" />
          </div>
          {/* Transparent tape decoration: Top-Right Corner (rotate-12) */}
          <div className="-top-4 -right-4 sm:-right-5 z-20 absolute flex justify-center items-center border-white/20 bg-white/25 shadow-xs backdrop-blur-[2px] border w-14 sm:w-16 h-7 sm:h-8 rotate-12 pointer-events-none">
            <div className="bg-black/10 w-full h-px" />
          </div>

          {/* Paper Scrap Body (Clipped) */}
          <div
            className="relative bg-[#f8f7f2] shadow-[0_16px_36px_rgba(0,0,0,0.55)] px-8 sm:px-14 py-5 sm:py-7 border border-[#d2dfd4]/60 rounded-[2px] text-center transition-transform hover:rotate-0 duration-300"
            style={{
              clipPath:
                "polygon(2% 0%, 98% 1%, 100% 97%, 97% 100%, 1% 98%, 0% 3%)",
            }}
          >
            {/* Adapted Paper Texture Overlay */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
              <AdaptedPaperTexture
                variant="postcard"
                colorPaper="#f8f7f2"
                className="w-full h-full opacity-60 mix-blend-multiply"
              />
            </div>

            <h2 className="relative z-10 font-bold font-['Caveat',cursive] text-neutral-900 text-4xl sm:text-5xl md:text-7xl tracking-tighter">
              {t.about.title}
            </h2>
          </div>
        </div>
      </motion.div>
      
      {sections.map(({ meta, title, text }, i) => {
        const left = i % 2 === 0; // scrap sits left, stickers in the right gutter
        const [mobileSticker] = meta.stickers;
        return (
          <motion.article
            key={meta.title}
            initial={reduced ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 110, damping: 18 }}
            className={cn(
              "relative w-full sm:w-[76%]",
              left ? "self-start" : "self-end",
            )}
          >
            {/* Only the paper scrap tilts and reacts to hover; stickers below stay independent. */}
            <motion.div
              viewport={{ once: true, margin: "-80px" }}
              transition={{ type: "spring", stiffness: 110, damping: 18 }}
              className="relative"
            >
              <div
                style={{ filter: "drop-shadow(0 16px 22px rgba(0,0,0,0.75))" }}
              >
                <div
                  className={cn(
                    // Mobile: slimmer padding for more text width; the top keeps room for the perched sticker and polaroid
                    "relative overflow-hidden border border-[#d2dfd4]/60 bg-[#f8f7f2] px-4 pb-6 pt-14 sm:py-10",
                    left ? "sm:pl-10 sm:pr-16" : "sm:pl-16 sm:pr-10",
                  )}
                >
                  {meta.grain && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "radial-gradient(ellipse at center, transparent 45%, rgba(120,84,30,0.22) 100%)",
                        }}
                      />
                      <motion.div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-1/2 opacity-[0.22] mix-blend-multiply"
                        style={{
                          backgroundImage: "url(/noise.svg)",
                          backgroundSize: "240px",
                        }}
                        animate={
                          reduced
                            ? undefined
                            : {
                                x: ["0%", "-6%", "4%", "-3%"],
                                y: ["0%", "5%", "-4%", "3%"],
                              }
                        }
                        transition={{
                          duration: 0.5,
                          repeat: Infinity,
                          ease: steps4,
                        }}
                      />
                    </>
                  )}

                  <h3 className="relative mb-3 font-handwriting text-2xl font-bold tracking-tight text-[#2a2620] sm:text-3xl">
                    {title}
                  </h3>
                  <p className="relative text-pretty text-lg leading-relaxed text-[#3a352c] sm:text-xl">
                    {text}
                  </p>
                </div>
              </div>

              {photos.length > 0 && (
                <NotePolaroid
                  photo={photos[i % photos.length]}
                  index={i}
                  left={left}
                />
              )}
            </motion.div>

            {/* Desktop: sticker cluster in the empty gutter beside the scrap, gently floating. */}
            <motion.div
              className={cn(
                "absolute z-20 hidden h-60 w-44 sm:block",
                meta.gutterTop === undefined && "top-1/2 -translate-y-1/3",
                left ? "left-full -ml-8" : "right-full -mr-8",
              )}
              style={
                meta.gutterTop === undefined
                  ? undefined
                  : { top: meta.gutterTop }
              }
              animate={reduced ? undefined : { y: [0, -5, 0] }}
              transition={{
                duration: 6 + i,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {meta.stickers.map((s, k) => (
                <GutterPiece key={k} item={s} />
              ))}
            </motion.div>

            {/* Mobile: one sticker perched on the scrap's top edge, above the title. */}
            <div
              className={cn(
                "absolute -top-12 z-20 h-24 w-24 sm:hidden",
                left ? "right-12" : "left-12",
              )}
            >
              <GutterPiece
                item={{
                  ...mobileSticker,
                  width: Math.min(mobileSticker.width, 92),
                  top: 0,
                  left: 0,
                }}
                compact
              />
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}

/** Renders one gutter item at its placement. `compact` drops the hover peel (mobile slot). */
function GutterPiece({
  item,
  compact = false,
}: {
  item: GutterItem;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const pos = { top: `${item.top}%`, left: `${item.left}%` };

  if (item.kind === "cube") {
    const fallback = (
      <img
        src={`${G}/cube.svg`}
        alt=""
        className="size-full"
        style={{ rotate: "-10deg" }}
      />
    );
    return (
      <div
        className="absolute"
        style={{ ...pos, width: item.width, height: item.width }}
      >
        <Suspense fallback={fallback}>
          <MetalCube3D size={item.width} label={t.about.spinCube} />
        </Suspense>
      </div>
    );
  }

  if (item.kind === "polaroid") {
    // The showcase polaroid is about 260px wide; shrink it to fit the gutter
    const scale = item.width / 260;
    return (
      <div
        className="absolute"
        style={{ ...pos, width: item.width, rotate: `${item.rotate}deg` }}
      >
        <div className="w-max origin-top-left" style={{ scale }}>
          <PolaroidCard
            title={t.about.polaroidCaption}
            orientation="portrait"
          />
        </div>
      </div>
    );
  }

  if (item.kind === "ui") {
    return (
      <FloatingUiCard
        projectId={item.projectId}
        width={item.width}
        rotate={item.rotate}
        style={pos}
      />
    );
  }

  return (
    <StickerPeel
      imageSrc={item.src}
      width={item.width}
      rotate={item.rotate}
      peelDirection={item.peel}
      peelBackHoverPct={compact ? undefined : 26}
      bounds={false}
      style={pos}
    />
  );
}

/**
 * A little app window showing a real interface from the projects, floating in the gutter.
 * Hover straightens and lifts it; it links to the project.
 */
function FloatingUiCard({
  projectId,
  width,
  rotate,
  style,
}: {
  projectId: string;
  width: number;
  rotate: number;
  style: React.CSSProperties;
}) {
  const reduced = useReducedMotion();
  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  return (
    <motion.div
      className="absolute"
      style={{ ...style, width }}
      animate={
        reduced
          ? undefined
          : { y: [0, -7, 0], rotate: [rotate, rotate - 2, rotate] }
      }
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <Link
        to={`/projects/${project.id}`}
        className="group block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#22b8cf] focus-visible:ring-offset-2"
      >
        <div
          className="overflow-hidden rounded-xl border border-white/10 bg-neutral-900 shadow-[0_16px_30px_rgba(0,0,0,0.5)] transition-[transform,box-shadow] duration-300 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-[var(--r)] group-hover:shadow-[0_24px_40px_rgba(0,0,0,0.55)] motion-reduce:transition-none"
          style={{ "--r": `${rotate}deg` } as React.CSSProperties}
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-neutral-950">
            <SmartImage
              src={project.coverImage}
              alt=""
              showAltOnHover={false}
              transformation={[{ width: 360, quality: 80 }]}
              objectPosition="top"
              className="absolute object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <span className="truncate text-[11px] font-semibold text-white">
              {project.title}
            </span>
            <span className="shrink-0 rounded-[3px] bg-[#22b8cf] px-1 font-mono text-[9px] font-bold text-[#06262b]">
              {project.category}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** Tilts for the note polaroids, picked by note index. */
const POLAROID_TILTS = [6, -5, 4, -7];

/**
 * One of my portraits as a captionless PolaroidCard, shrunk and pinned over a note's top corner. On
 * desktop it overlaps only the gutter-side padding, so it never covers the text; on mobile
 * it hangs over the opposite top corner, above the title, so it clears the mobile sticker.
 */
function NotePolaroid({
  photo,
  index,
  left,
}: {
  photo: PortraitPhoto;
  index: number;
  left: boolean;
}) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const tilt = POLAROID_TILTS[index % POLAROID_TILTS.length];
  // Desktop: pinned on the gutter side (right of a left note); mobile: the other corner
  const gutterRight = left;

  return (
    // Zero-size anchor at the corner; the card grows away from it
    <div
      className={cn(
        "absolute -top-16 z-10 size-0 sm:-top-14",
        gutterRight
          ? "-left-1 sm:left-auto sm:-right-20"
          : "-right-1 sm:right-auto sm:-left-20",
      )}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: -16, rotate: 0 }}
        whileInView={{ opacity: 1, y: 0, rotate: tilt }}
        whileHover={reduced ? undefined : { rotate: 0, y: -4 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", stiffness: 200, damping: 16, delay: 0.2 }}
        className={cn(
          // Full-size box is mostly empty after the scale below, so only the card takes the pointer
          "pointer-events-none absolute top-6 w-max",
          gutterRight
            ? "left-0 origin-top-left sm:left-auto sm:right-0 sm:origin-top-right"
            : "right-0 origin-top-right sm:right-auto sm:left-0 sm:origin-top-left",
        )}
      >
        {/* The showcase card is ~345-430px tall; shrink it to a note-corner snapshot */}
        <div
          className={cn(
            "scale-[0.32] sm:scale-[0.4]",
            gutterRight
              ? "origin-top-left sm:origin-top-right"
              : "origin-top-right sm:origin-top-left",
          )}
        >
          <PolaroidCard
            url={photo.src}
            title={t.about.hero.photoAlt}
            objectPosition={photo.position ?? "50% 25%"}
            orientation="portrait"
            index={index}
            showCaption={false}
          />
        </div>
      </motion.div>
    </div>
  );
}
