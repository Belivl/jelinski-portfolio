import { useEffect, useRef, useState } from "react";
import { ArrowRight, Images, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/LanguageContext";
import { KeyCapButton } from "@/components/ui/KeyCapButton";
import { SmartImage } from "@/components/ui/SmartImage";
import { type TestimonialItem } from "@/lib/contentful";
import { cn } from "@/lib/utils";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import {
  FRAMES,
  type FrameId,
  CONTACT_SHEET,
  STORY_LINK,
  sprockets,
  loadReview,
} from "./process/session";
import { PaperNote } from "./process/PaperNote";
import { tornEdge } from "./process/tornEdge";
import { ChatWindow, Bubble } from "./process/Chat";

export function ProcessSteps() {
  const { t, language } = useLanguage();
  const p = t.process;
  const s = p.story;

  const [review, setReview] = useState<TestimonialItem>();
  useEffect(() => {
    let live = true;
    loadReview().then((r) => live && setReview(r));
    return () => {
      live = false;
    };
  }, []);


  const reviewText =
    language === "pl" ? review?.text_pl || review?.text : review?.text;
  const reviewRole =
    language === "pl" ? review?.role_pl || review?.role : review?.role;

  const steps = [
    {
      when: p.step1When,
      title: p.step1Title,
      description: p.step1Desc,
      artifact: <ChatWindow labels={s} messages={s.chat1} />,
    },
    {
      when: p.step2When,
      title: p.step2Title,
      description: p.step2Desc,
      artifact: <ChatWindow labels={s} messages={s.chat2} />,
    },
    {
      when: p.step3When,
      title: p.step3Title,
      description: p.step3Desc,
      artifact: (
        <figure className="w-full space-y-3 lg:mx-auto lg:max-w-[30rem]">
          {CONTACT_SHEET.map((row, r) => (
            <div
              key={r}
              className="relative rounded-sm bg-[#0a0a0a] px-1.5 pt-[30px] pb-[22px]"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[18px] bg-repeat-x"
                style={{ backgroundImage: sprockets }}
              />
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-[18px] bg-repeat-x"
                style={{ backgroundImage: sprockets }}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {row.map((id, i) => (
                  <div key={id} className="relative">
                    <p
                      aria-hidden
                      className="absolute -top-3 left-0.5 text-[9px] font-bold leading-none tracking-wider text-neutral-500 tabular-nums"
                    >
                      {r * 4 + i + 1} <span className="text-[6px]">▶</span> {id}
                    </p>
                    <div className="relative aspect-2/3 overflow-hidden bg-white dark:bg-neutral-900">
                      <SmartImage
                        src={FRAMES[id]}
                        alt={`${s.frameAlt} ${id}`}
                        objectPosition="50% 30%"
                        sizes="(min-width: 1024px) 170px, 25vw"
                        transformation={[{ quality: 80 }]}
                        showAltOnHover={false}
                        className="absolute h-full w-full object-cover"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <figcaption className="sr-only">{s.contactSheet}</figcaption>
        </figure>
      ),
    },
    {
      when: p.step4When,
      title: p.step4Title,
      description: p.step4Desc,
      artifact: (
        <ChatWindow labels={s}>
          <Bubble from="me" label={s.me}>
            <p>{s.sneakPeek}</p>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {(
                [
                  ["01458", p.step2Alt],
                  ["01578", p.step3Alt],
                  ["01631", p.step4Alt],
                ] as [FrameId, string][]
              ).map(([id, alt]) => (
                <div
                  key={id}
                  className="relative aspect-3/4 overflow-hidden rounded-lg bg-white dark:bg-neutral-900"
                >
                  <SmartImage
                    src={FRAMES[id]}
                    alt={alt}
                    objectPosition="50% 25%"
                    sizes="120px"
                    transformation={[{ quality: 80 }]}
                    showAltOnHover={false}
                    className="absolute h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </Bubble>
          <Bubble from="me" label={s.me}>
            <p>{s.galleryReady}</p>
            <div className="mt-2 flex items-center gap-3 rounded-xl bg-neutral-950/10 p-2.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-background dark:bg-neutral-950 text-amber-200">
                <Images className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {s.galleryCardTitle}
                </span>
                <span className="flex items-center gap-1 text-[13px] text-neutral-700">
                  <Lock className="size-3" aria-hidden />
                  {s.galleryCardSub}
                </span>
              </span>
            </div>
          </Bubble>
        </ChatWindow>
      ),
    },
  ];

  // The real review closes the story as one more panel in the stack
  const panelCount = steps.length + (reviewText ? 1 : 0);

  // Tall panels (common on mobile) can't stick at the top or their bottom would never be seen,
  // so each panel's height feeds its sticky offset: it scrolls fully into view, then pins by its bottom edge
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const h = e.borderBoxSize?.[0]?.blockSize ?? (e.target as HTMLElement).offsetHeight;
        (e.target as HTMLElement).style.setProperty("--panel-h", `${h}px`);
      }
    });
    Array.from(list.children).forEach((li) => ro.observe(li));
    return () => ro.disconnect();
  }, [panelCount]);
  const panel = (i: number) => ({
    className: cn(
      // Every panel is the same height on desktop so the stack lines up
      "sticky top-(--stack-top) grid items-center gap-10 rounded-[28px] border border-white/0 bg-transparent p-5 [--stack-base:5rem] [--stack-step:0.75rem] sm:p-8 lg:h-[34rem] lg:gap-16 lg:p-10 lg:[--stack-base:7.5rem] lg:[--stack-step:1.25rem]",
      // Only panels that get covered recede; the last one never does
      i < panelCount - 1 && "stack-panel",
    ),
    style: {
      // Stack just under the navbar, unless the panel is too tall to fit: then pin its bottom to the viewport
      "--stack-top": `min(calc(var(--stack-base) + ${i} * var(--stack-step)), calc(100svh - var(--panel-h, 0px) - 1rem))`,
      viewTimelineName: `--step-${i}`,
      ...(i < panelCount - 1 && { "--next-step": `--step-${i + 1}` }),
    } as React.CSSProperties,
    shade: i < panelCount - 1 && (
      <span
        aria-hidden
        className="stack-shade pointer-events-none absolute inset-0 z-30 rounded-[inherit] bg-none opacity-0"
      />
    ),
  });

  return (
    <section className="relative py-20 sm:py-28">
      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <div className="mb-14 max-w-7xl lg:mb-20 mx-auto">
          <h2 className="font-sato text-5xl sm:text-6xl lg:text-[4.5rem] text-center  text-pretty font-bold leading-[0.95] tracking-tight text-neutral-900 dark:text-white">
            {p.title}
          </h2>
        </div>

        {/* Steps: each panel sticks and the next one stacks over it */}
        <ol
          ref={listRef}
          role="list" /* Safari drops list semantics when list-style is none */
          className="space-y-10 lg:space-y-24"
          style={
            {
              timelineScope: Array.from({ length: panelCount }, (_, i) => `--step-${i}`).join(", "),
            } as React.CSSProperties
          }
        >
          {steps.map((step, i) => (
            <li
              key={step.title}
              className={cn(panel(i).className, "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}
              style={panel(i).style}
            >
              {panel(i).shade}
              <PaperNote
                index={i}
                when={step.when}
                title={step.title}
                description={step.description}
              />
              <div className="w-full max-w-xl justify-self-center lg:max-w-none">
                {step.artifact}
              </div>
            </li>
          ))}

          {reviewText && (
            <li className={panel(steps.length).className} style={panel(steps.length).style}>
              <figure className="grid w-full items-center gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
                {/* Taped polaroid */}
                <div className="relative mx-auto w-full max-w-[17rem] -rotate-3 lg:max-w-xs">
                  <span
                    aria-hidden
                    className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 rotate-2 bg-[#e9dfc0]/80 shadow-sm"
                  />
                  <div className="bg-[#f6f5f1] p-3 pb-14 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.85)]">
                    <div className="relative aspect-square overflow-hidden bg-neutral-200">
                      <SmartImage
                        src={FRAMES["01621"]}
                        alt={p.step4Alt}
                        objectPosition="50% 18%"
                        sizes="320px"
                        transformation={[{ quality: 85 }]}
                        showAltOnHover={false}
                        className="absolute h-full w-full object-cover"
                      />
                    </div>
                    <p className="absolute right-0 bottom-3 left-0 text-center font-handwriting text-2xl text-[#2a4d9b]">
                      {s.reviewDate}
                    </p>
                  </div>
                </div>

                {/* The review, written on a note */}
                <div
                  className="relative lg:rotate-[0.6deg]"
                  style={{ filter: "drop-shadow(0 24px 40px rgba(0,0,0,0.6))" }}
                >
                  <span
                    aria-hidden
                    className="absolute -top-3 left-10 z-10 h-7 w-28 -rotate-6 bg-[#e9dfc0]/80"
                  />
                  <div
                    className="relative overflow-hidden bg-[#fffef0] px-7 pt-10 pb-12 sm:px-12 sm:pt-12"
                    style={{ clipPath: tornEdge(7) }}
                  >
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                    >
                      <AdaptedPaperTexture
                        variant="testimonial"
                        colorPaper="#fffef0"
                        className="h-full w-full opacity-65 mix-blend-multiply"
                      />
                    </div>
                    <span
                      aria-hidden
                      className="absolute top-2 left-5 font-handwriting text-8xl leading-none text-[#2a4d9b]/25"
                    >
                      “
                    </span>
                    <blockquote
                      className="relative text-lg leading-relaxed text-neutral-800 sm:text-xl"
                      style={{ textWrap: "pretty" }}
                    >
                      {reviewText}
                    </blockquote>
                    <figcaption className="relative mt-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                      <span>
                        <span className="block font-handwriting text-4xl leading-none text-[#2a4d9b]">
                          {review?.name || s.client}
                        </span>
                        {reviewRole && (
                          <span className="mt-1 block text-sm text-neutral-600">
                            {reviewRole}
                          </span>
                        )}
                      </span>
                      <Link
                        to={`/blog/${STORY_LINK}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2a4d9b]"
                      >
                        {s.seeSession}
                        <ArrowRight className="size-4" aria-hidden />
                      </Link>
                    </figcaption>
                  </div>
                </div>
              </figure>
            </li>
          )}
        </ol>

        {/* Closing call to action, after the whole story */}
        {/* Same plastic card as the FAQ and gear CTAs */}
        <div className="group relative mt-24 flex flex-col items-center justify-between gap-6 rounded-2xl border border-(--plastic-border) bg-(--plastic-bg) p-6 plastic-texture sm:flex-row sm:p-8 lg:mt-32">
          <div className="ml-2 max-w-xl text-left">
            <h3 className="font-sato text-2xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-3xl">
              {s.ctaTitle}
            </h3>
            <p className="mt-2 text-neutral-600 dark:text-neutral-400 sm:text-lg">{s.ctaText}</p>
          </div>
          <div className="flex w-full shrink-0 sm:w-auto">
            <KeyCapButton
              variant="gold"
              className="w-full sm:w-auto"
              to="/contact?offer=portraits"
              size="xl"
              trackEvent="cta-book"
              trackData={{ section: "process" }}
            >
              <span className="flex items-center gap-2">
                {t.nav.book}
                <ArrowRight
                  className="size-4 stroke-3 text-neutral-900"
                  aria-hidden
                />
              </span>
            </KeyCapButton>
          </div>
        </div>
      </div>
    </section>
  );
}
