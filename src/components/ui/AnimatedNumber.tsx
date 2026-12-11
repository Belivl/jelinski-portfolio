import { useEffect, useState } from "react";
import { useSpring } from "motion/react";

/** A whole number that springs to each new value. */
export function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 280, damping: 24 });
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
  }, [spring]);

  return <span>{displayValue}</span>;
}
