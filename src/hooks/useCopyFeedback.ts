import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copy text to the clipboard and expose a short-lived `copied` flag for the button's
 * confirmation state. Resets after `resetMs`; repeated copies restart the timer.
 */
export function useCopyFeedback(resetMs = 2000): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = useCallback(
    (text: string) => {
      void navigator.clipboard.writeText(text);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), resetMs);
    },
    [resetMs],
  );

  return [copied, copy];
}
