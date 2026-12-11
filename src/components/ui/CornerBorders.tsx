import { cn } from "@/lib/utils";

interface CornerBordersProps {
  isVisible?: boolean;
  size?: string;
  className?: string;
  offset?: string;
  thickness?: string;
  radius?: string;
  useGroupHover?: boolean;
}

export function CornerBorders({
  isVisible = false,
  size = "w-2 h-2",
  className = "border-amber-400 dark:border-amber-500",
  offset = "0",
  thickness = "border", // e.g. "border-t-2" → 2px arms; anything without a width → 1px
  radius = "2px",
  useGroupHover = true,
}: CornerBordersProps) {
  const corners = [
    {
      pos: "top-0 left-0",
      border: "border-t border-l",
      rounded: "rounded-tl-[2px]",
      translate: "-translate-x-1 -translate-y-1",
      cornerKey: "topLeft" as const,
    },
    {
      pos: "top-0 right-0",
      border: "border-t border-r",
      rounded: "rounded-tr-[2px]",
      translate: "translate-x-1 -translate-y-1",
      cornerKey: "topRight" as const,
    },
    {
      pos: "bottom-0 right-0",
      border: "border-b border-r",
      rounded: "rounded-br-[2px]",
      translate: "translate-x-1 translate-y-1",
      cornerKey: "bottomRight" as const,
    },
    {
      pos: "bottom-0 left-0",
      border: "border-b border-l",
      rounded: "rounded-bl-[2px]",
      translate: "-translate-x-1 translate-y-1",
      cornerKey: "bottomLeft" as const,
    },
  ];

  // "border-t-2" → "2"; values without a numeric width keep the 1px default
  const width = thickness.match(/-(\d+)$/)?.[1];
  const getBorderClass = (baseBorder: string) =>
    width
      ? baseBorder
          .split(" ")
          .map((b) => `${b}-${width}`)
          .join(" ")
      : baseBorder;

  // Same lock-on as the .viewfinder utility: brackets snap in from 4px out with a small overshoot.
  // Triggered by hover, keyboard focus on the group, or keyboard focus on anything inside it.
  const reveal =
    "opacity-100 translate-x-0 translate-y-0 duration-[260ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]";
  const groupReveal = [
    "group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:duration-[260ms] group-hover:ease-[cubic-bezier(0.34,1.56,0.64,1)]",
    "group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:duration-[260ms] group-focus-visible:ease-[cubic-bezier(0.34,1.56,0.64,1)]",
    "group-has-[:focus-visible]:opacity-100 group-has-[:focus-visible]:translate-x-0 group-has-[:focus-visible]:translate-y-0",
  ].join(" ");

  return (
    <>
      {corners.map((corner, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn(
            "absolute pointer-events-none transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:translate-x-0 motion-reduce:translate-y-0",
            corner.pos,
            corner.rounded,
            size,
            className,
            getBorderClass(corner.border),
            isVisible ? reveal : "opacity-0",
            !isVisible && corner.translate,
            !isVisible && useGroupHover && groupReveal,
          )}
          style={{
            top: corner.pos.includes("top-0") ? offset : undefined,
            bottom: corner.pos.includes("bottom-0") ? offset : undefined,
            left: corner.pos.includes("left-0") ? offset : undefined,
            right: corner.pos.includes("right-0") ? offset : undefined,
            borderTopLeftRadius: corner.cornerKey === "topLeft" ? radius : undefined,
            borderTopRightRadius: corner.cornerKey === "topRight" ? radius : undefined,
            borderBottomRightRadius: corner.cornerKey === "bottomRight" ? radius : undefined,
            borderBottomLeftRadius: corner.cornerKey === "bottomLeft" ? radius : undefined,
          }}
        />
      ))}
    </>
  );
}
