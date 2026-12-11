import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import { tornEdge } from "./tornEdge";

export function PaperNote({
  index,
  when,
  title,
  description,
}: {
  index: number;
  when: string;
  title: string;
  description: string;
}) {
  const tilt = index % 2 === 0 ? -1.5 : 1.2;
  return (
    <div
      className="relative z-10 w-full max-w-md justify-self-center lg:justify-self-start"
      style={{ rotate: `${tilt}deg`, filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.6))" }}
    >
      <span
        aria-hidden
        className="absolute -top-3 left-1/2 z-10 h-7 w-24 -translate-x-1/2 bg-[#e9dfc0]/80"
        style={{ rotate: `${-tilt * 2}deg` }}
      />
      <div className="relative overflow-hidden bg-[#fffef0] px-7 pt-9 pb-12" style={{ clipPath: tornEdge(index + 1) }}>
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <AdaptedPaperTexture variant="testimonial" colorPaper="#fffef0" className="h-full w-full opacity-65 mix-blend-multiply" />
        </div>
        <p className="relative font-handwriting text-[1.75rem] leading-none text-[#2a4d9b]">{when}</p>
        <h3 className="relative mt-3 text-2xl font-semibold text-neutral-900" style={{ textWrap: "balance" }}>
          {title}
        </h3>
        <p className="relative mt-3 text-base leading-relaxed text-neutral-700" style={{ textWrap: "pretty" }}>
          {description}
        </p>
      </div>
    </div>
  );
}
