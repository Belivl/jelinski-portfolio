import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import { FRAMES } from "./session";

export type Message = { from: string; text: string };

export type ChatLabels = { client: string; me: string; exampleChat: string };

export function ChatWindow({
  labels: s,
  messages,
  children,
}: {
  labels: ChatLabels;
  messages?: readonly Message[];
  children?: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-neutral-900/80">
      <div className="flex items-center gap-3 border-b border-black/10 dark:border-white/10 px-4 py-3">
        <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <SmartImage
            src={FRAMES["01417"]} //01417
            alt=""
            objectPosition="50% 12%"
            sizes="36px"
            transformation={[{ quality: 70 }]}
            showAltOnHover={false}
            className="absolute h-full w-full object-cover"
          />
        </span>
        <span className="font-semibold text-neutral-900 dark:text-white">
          {s.client}
        </span>
      </div>
      <ol role="list" className="flex flex-col gap-2 p-4">
        {messages?.map((m, i) => (
          <Bubble
            key={i}
            from={m.from}
            label={m.from === "me" ? s.me : s.client}
          >
            {m.text}
          </Bubble>
        ))}
        {children}
      </ol>
    </div>
  );
}

export function Bubble({ from, label, children }: { from: string; label: string; children: React.ReactNode }) {
  const mine = from === "me";
  return (
    <li
      className={cn(
        "max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug",
        mine
          ? "self-end rounded-br-md bg-amber-100 text-neutral-900"
          : "self-start rounded-bl-md bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100",
      )}
    >
      <span className="sr-only">{label}: </span>
      {children}
    </li>
  );
}
