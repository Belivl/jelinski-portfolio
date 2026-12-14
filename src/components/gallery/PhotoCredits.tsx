import { useMemo } from "react";
import { useQuery } from "convex/react";
import { Contact, Globe, Link as LinkIcon } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { CREDIT_ROLES, type CreditRole, type LinkKind, type ModelLink } from "../../../convex/modelCredits";
import type { Photo } from "@/data/photos";
import { useLanguage } from "@/lib/LanguageContext";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/** Outline Instagram glyph in currentColor, to sit with the lucide icons on the amber screen. */
function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

const KIND_ICONS: Record<LinkKind, React.ComponentType<{ className?: string }>> = {
  instagram: InstagramGlyph,
  website: Globe,
  contact: Contact,
  other: LinkIcon,
};

/**
 * "Featuring Anna [ig] · Kasia [ig] [web]": everyone credited on the given photos, grouped by
 * role and deduplicated. Used on the story header (all the story's photos) and in the lightbox
 * screen (the current photo). Hidden models never reach the client (models.listPublic);
 * name-only models arrive without links. Renders nothing when nobody is credited (see reserveLine).
 */
export function PhotoCredits({
  photos,
  where,
  storyId,
  reserveLine = false,
  singleLine = false,
}: {
  photos: Photo[];
  /** For analytics: which screen the link was clicked on. */
  where: "story" | "lightbox";
  storyId?: string;
  /**
   * Keep the line (showing "---") when these photos credit nobody, so a display that steps
   * through photos doesn't change height. The lightbox sets it when any photo in the set is credited.
   */
  reserveLine?: boolean;
  /** One line, clipped, instead of one line per role: keeps a fixed-height display fixed. */
  singleLine?: boolean;
}) {
  const { t } = useLanguage();
  const models = useQuery(api.models.listPublic);

  const groups = useMemo(() => {
    if (!models) return [];
    const byId = new Map(models.map((m) => [m._id as string, m]));
    const seen = new Map<CreditRole, Set<string>>();
    for (const photo of photos) {
      for (const credit of photo.credits ?? []) {
        if (!byId.has(credit.modelId)) continue;
        const role = credit.role ?? "model";
        if (!seen.has(role)) seen.set(role, new Set());
        seen.get(role)!.add(credit.modelId);
      }
    }
    return CREDIT_ROLES.filter((role) => seen.has(role)).map((role) => ({
      role,
      people: [...seen.get(role)!].map((id) => byId.get(id)!),
    }));
  }, [models, photos]);

  const lineClass = "mx-0.5 min-w-0 text-xs md:text-sm text-amber-100/70";
  const label = (role: CreditRole) => <span className="text-amber-100/50">{t.blog.credits.roles[role]}:</span>;

  if (groups.length === 0) {
    if (reserveLine) {
      return (
        <p className={cn(lineClass, "w-0 min-w-full flex gap-1.5 whitespace-nowrap overflow-hidden")}>
          {label("model")}
          <span>---</span>
        </p>
      );
    }
    // Credits exist but the model list is still loading: hold the line's height so nothing jumps
    if (!models && photos.some((p) => p.credits?.length)) {
      return <p aria-hidden="true" className={lineClass}>&nbsp;</p>;
    }
    return null;
  }

  const openLink = (name: string, link: ModelLink) =>
    track("model-link", { model: name, kind: link.kind, where, story: storyId });

  const renderGroup = ({ role, people }: (typeof groups)[number]) => (
    <>
      {label(role)}
      {people.map((person, i) => (
        <span key={person._id} className="inline-flex items-center gap-1 min-w-0">
          <span className="text-amber-100">{person.name}</span>
          {person.links.map((link) => {
            const Icon = KIND_ICONS[link.kind];
            return (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => openLink(person.name, link)}
                aria-label={`${person.name}: ${t.blog.credits.kinds[link.kind]}`}
                title={t.blog.credits.kinds[link.kind]}
                // 24px hit area around a 14px icon; -my-1 keeps it from growing the line
                className="inline-flex items-center justify-center size-6 -my-1 rounded text-amber-300/80 hover:text-amber-200 hover:bg-amber-400/10 focus-visible:outline-2 focus-visible:outline-amber-400 transition-colors"
              >
                <Icon className="size-3.5" />
              </a>
            );
          })}
          {i < people.length - 1 && <span aria-hidden="true" className="text-amber-100/40">·</span>}
        </span>
      ))}
    </>
  );

  if (singleLine) {
    return (
      // w-0 min-w-full: fill the display's width without widening a w-fit display
      <p className={cn(lineClass, "w-0 min-w-full flex items-center gap-x-1.5 overflow-hidden whitespace-nowrap")}>
        {groups.map((group, i) => (
          <span key={group.role} className="inline-flex items-center gap-x-1.5 shrink-0">
            {i > 0 && <span aria-hidden="true" className="text-amber-100/40">|</span>}
            {renderGroup(group)}
          </span>
        ))}
      </p>
    );
  }

  return (
    <div className={cn(lineClass, "flex flex-col gap-1")}>
      {groups.map((group) => (
        <p key={group.role} className="flex flex-wrap items-center gap-x-1.5 gap-y-1 min-w-0">
          {renderGroup(group)}
        </p>
      ))}
    </div>
  );
}
