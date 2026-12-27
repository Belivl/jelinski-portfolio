import { Suspense, lazy } from "react";
import { motion } from "motion/react";
import { Coin2 } from "../ui/Coin2";
import { useLanguage } from "@/lib/LanguageContext";
import { Blaze } from "@/components/canvasui/Blaze";
import { useTheme } from "@/lib/ThemeContext";

const BelialCoin3D = lazy(() =>
  import("@/components/ui/BelialCoin3D").then((m) => ({
    default: m.BelialCoin3D,
  })),
);

/** The Belial coin: 3D and tossable on click; the flat CSS coin shows while three.js loads. */
function CoinToss() {
  const { t } = useLanguage();
  return (
    <div className="relative flex justify-center items-center w-[200px] md:w-[500px] h-[120px] md:h-[300px] pointer-events-auto">
      <Suspense
        fallback={
          <div className="scale-[0.45] pointer-events-none">
            <Coin2>
              <img src="/logo.png" alt="" className="opacity-90 w-[180px]" />
            </Coin2>
          </div>
        }
      >
        <BelialCoin3D label={t.projects.flipCoin} scale={0.65} />
      </Suspense>
    </div>
  );
}

export function AboutBelial() {
  const { t } = useLanguage();
  // Bright sparks burn out to white, which vanishes on the light page; dimmer ones stay orange
  const { theme } = useTheme();
  const sparkBrightness = theme === "dark" ? 1.4 : 0.75;

  return (
    <section className="relative px-0 py-24">
      {/* Flame Sides Decor */}
      <div className="top-0 right-0 left-0 z-10 absolute flex justify-between items-center max-w-screen h-screen cursor-default pointer-events-none">
        <motion.img
          initial={{ x: "-100%" }}
          animate={{ x: [0, 12, 0], y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          src="/FlameSide.svg"
          alt="Y"
          className="z-10 opacity-10 dark:opacity-50 scale-50 md:scale-100 -translate-x-1/2 md:-translate-x-[10%] mix-blend-overlay"
        />
        <motion.img
          initial={{ x: "-100%" }}
          animate={{ x: [0, -12, 0], y: [0, -6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          src="/FlameSide.svg"
          alt="Y"
          className="opacity-10 dark:opacity-50 rotate-180 scale-50 md:scale-100 translate-x-1/8 md:translate-x-[10%] mix-blend-overlay"
        />
      </div>
      {/* Ambient Blaze Canvas on the sides: rotated 90 degrees so fire & sparks shoot from sides towards center and vanish.
          z-20 keeps the sparks above the flame-side art and the content (z-10); it takes no pointer
          events, so the coin underneath stays clickable. */}
      <div
        className="z-20 absolute inset-0 flex justify-between pointer-events-none"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)",
        }}
      >
        {/*
          Left edge: the Blaze box is 100vh wide and 50vw tall, rotated 90° about its top-left corner
          and shifted back into view, so its bottom (where the fire starts) sits on the left screen
          edge and the sparks travel halfway across. (The old centered rotation left the base
          ~600px off-screen, so almost nothing was visible.)
        */}
        <div
          className="top-1/2 left-0 absolute w-[100vh] h-[50vw] pointer-events-none"
          style={{
            transformOrigin: "0 0",
            transform: "translate(50vw, -50vh) rotate(90deg)",
            maskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 60%, transparent 100%), linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 60%, transparent 100%), linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
            maskComposite: "intersect",
            WebkitMaskComposite: "destination-in",
          }}
        >
          <Blaze
            height={1}
            speed={5}
            sparks={sparkBrightness}
            sparkDensity={1.6}
            sparkSize={6}
            layers={8}
            smoke={3}
            glow={2}
            distortion={0.7}
            distortionScale={2}
            sparkColor={[1, 0.45, 0.08]}
            smokeColor={[0.9, 0.35, 0.06]}
            className="w-full h-full mix-blend-screen"
          />
        </div>

        {/* Right edge: the mirror of the left one (rotated -90°, anchored at the right edge). */}
        <div
          className="top-1/2 left-full absolute w-[100vh] h-[50vw] pointer-events-none"
          style={{
            transformOrigin: "0 0",
            transform: "translate(-50vw, 50vh) rotate(-90deg)",
            maskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 60%, transparent 100%), linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 60%, transparent 100%), linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
            maskComposite: "intersect",
            WebkitMaskComposite: "destination-in",
          }}
        >
          <Blaze
            height={1}
            speed={5}
            sparks={sparkBrightness}
            sparkDensity={1.6}
            sparkSize={6}
            layers={8}
            smoke={1}
            glow={2}
            distortion={0.7}
            distortionScale={2}
            sparkColor={[1, 0.45, 0.08]}
            smokeColor={[0.9, 0.35, 0.06]}
            className="w-full h-full mix-blend-screen"
          />
        </div>
      </div>

      {/* Main Content with Blaze Heat & Flame Effects */}
      <div className="z-10 relative flex flex-col justify-center items-center gap-12 mx-auto container">
        <div className="flex justify-center items-center py-2">
          <span className="drop-shadow-[0_0_25px_rgba(251,146,60,0.35)] font-script1 text-[64px] text-amber-100 select-none">
            Belial
          </span>
        </div>

        <div className="flex flex-col justify-center items-center gap-12">
          <div className="relative w-2/3 font-script1 font-bold text-[20px] md:text-[39px] text-center text-balance tracking-wide">
            "{t.projects.belialMeaning}"
            <span className="top-4 left-1/2 absolute opacity-5 font-sans font-black text-[100px] md:text-[200px] dark:text-[#F2F0EC] uppercase -translate-x-1/2 -translate-y-[40%] pointer-events-none select-none">
              Belial
            </span>
          </div>
          <div className="font-regular text-neutral-600 dark:text-neutral-400 text-sm italic tracking-wider">
            {t.projects.source}
          </div>
        </div>
      </div>

      <div className="z-10 relative mx-auto mt-4 container">
        <div className="relative flex justify-center items-center w-full">
          <div
            id="star"
            className="top-1/2 left-1/2 absolute -translate-x-1/2 -translate-y-1/2"
          >
            <motion.img
              initial={{ scale: 0, y: 0 }}
              animate={{
                y: [0, -12, 0],
                scale: 1,
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              id="star1"
              src="/Star1.svg"
              alt="Star"
              className="w-[260px] h-[260px] starAnim"
            />
          </div>
          <div className="z-20 relative">
            <CoinToss />
          </div>
        </div>
      </div>
    </section>
  );
}
