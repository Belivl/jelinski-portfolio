import { useSearchParams } from "react-router-dom";
import { CardBinder } from "@/components/cards/CardBinder";
import { AboutTimeline } from "@/components/sections/AboutTimeline";
import { BonsaiZenSection } from "@/components/sections/BonsaiZenSection";
import { CurrentObsession } from "@/components/sections/CurrentObsession";
import { PlaylistGrid } from "@/components/sections/PlaylistGrid";
import { motion } from "motion/react";
import { useLanguage } from "@/lib/LanguageContext";
import { SEO } from "@/components/SEO";
import { SameHeightRow } from "@/components/ui/SameHeightRow";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { AboutIntro } from "@/components/sections/AboutIntro";
import {
  AboutLayoutProvider,
  type AboutLayout,
} from "@/components/sections/about/aboutLayoutContext";
import { type PortraitPhoto } from "@/components/sections/about/ViewfinderHero";
import { ThreeDGoldFrame } from "@/components/ui/ThreeDGoldFrame";
import { Corkboard } from "@/components/ui/Corkboard";

const PORTRAITS: PortraitPhoto[] = [
  {
    src: "https://ik.imagekit.io/j3l1n5k1/photography/profilev3.avif?updatedAt=1769002627937",
  },
  {
    src: "https://ik.imagekit.io/j3l1n5k1/photography/about/JEL-09061_NO1z5YtJxG.avif",
  },
  {
    src: "https://ik.imagekit.io/j3l1n5k1/photography/about/ANG-1164_2E_8HkA4KI.avif",
  },
];

export function About() {
  const { t } = useLanguage();
  const { isSectionVisible } = useSiteSettings();
  const [params] = useSearchParams();
  const requested = params.get("layout");
  const layout: AboutLayout =
    requested === "classic" || requested === "console"
      ? requested
      : isSectionVisible("about-console")
        ? "console"
        : "classic";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-screen pt-10 md:pt-14 pb-20 bg-background"
    >
      <SEO title={t.about.title} description={t.about.description} />
      <AboutLayoutProvider value={layout}>
        {layout === "console" ? <ConsoleLayout /> : <ClassicLayout />}
      </AboutLayoutProvider>
    </motion.div>
  );
}

function ConsoleLayout() {
  const { isSectionVisible } = useSiteSettings();
  const column =
    "max-w-4xl mx-auto [&>section]:max-w-none [&>section]:m-0 [&>section]:p-0";

  return (
    <div className="container mx-auto px-4 sm:px-6 overflow-hidden cursor-default">
      {/* Mobile: cancels the page's side padding so the gold frame runs to the window edges */}
      <div className="-mx-4 sm:mx-auto max-w-5xl mt-12 sm:mt-16">
        <ThreeDGoldFrame>
          <Corkboard className="px-6 sm:px-8 md:px-10">
            <AboutIntro className="my-0 py-14 sm:py-16" photos={PORTRAITS} />
          </Corkboard>
        </ThreeDGoldFrame>
      </div>

      {isSectionVisible("about-timeline") && (
        <div className={`${column} mt-28 sm:mt-36`}>
          <AboutTimeline />
        </div>
      )}
      {isSectionVisible("card-binder") && (
        <div className="mt-28 sm:mt-36 [&>section]:my-0">
          <CardBinder />
        </div>
      )}
      {isSectionVisible("current-obsession") && (
        <div className={`${column} mt-28 sm:mt-36`}>
          <CurrentObsession />
        </div>
      )}
      {isSectionVisible("playlist-grid") && (
        <div className={`${column} mt-28 sm:mt-36`}>
          <PlaylistGrid />
        </div>
      )}
      {isSectionVisible("bonsai-zen") && <BonsaiZenSection />}
    </div>
  );
}

/** The original layout, unchanged. */
function ClassicLayout() {
  const { t } = useLanguage();
  const { isSectionVisible } = useSiteSettings();

  return (
    <div className="container mx-auto px-6 overflow-hidden cursor-default">
      <div className="max-w-4xl mx-auto mb-20">
        <h1 className="text-5xl md:text-7xl font-bold my-16 tracking-normal font-sato capitalize text-center">
          {t.about.title}
        </h1>
        <SameHeightRow
          className="flex-row md:gap-8 gap-2"
          gap={24}
          roundEvery={true}
          images={PORTRAITS.map((p, i) => ({
            src: p.src,
            alt: `Photographer profile picture${i + 1}`,
          }))}
        ></SameHeightRow>
        <AboutIntro photos={PORTRAITS} />
      </div>

      {isSectionVisible("about-timeline") && <AboutTimeline />}

      {isSectionVisible("bonsai-zen") && <BonsaiZenSection />}
      {isSectionVisible("card-binder") && <CardBinder />}
      {isSectionVisible("current-obsession") && <CurrentObsession />}
      {isSectionVisible("playlist-grid") && <PlaylistGrid />}
    </div>
  );
}
