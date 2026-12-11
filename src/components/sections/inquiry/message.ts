import { Camera, PartyPopper, Calendar, Box, MessageSquare, type LucideIcon } from "lucide-react";
import type { translations } from "@/lib/translations";

/** Copy for the copy-paste inquiry (t.contact.inquiry). */
export type InquiryCopy = (typeof translations)["en"]["contact"]["inquiry"];

export type ProjectTypeId = "portrait" | "party" | "event" | "3d" | "other";

export const PROJECT_TYPES: { id: ProjectTypeId; icon: LucideIcon }[] = [
  { id: "portrait", icon: Camera },
  { id: "party", icon: PartyPopper },
  { id: "event", icon: Calendar },
  { id: "3d", icon: Box },
  { id: "other", icon: MessageSquare },
];

export const CURRENCIES = [
  { id: "PLN", symbol: "zł" },
  { id: "EUR", symbol: "€" },
] as const;

export interface InquiryFields {
  name: string;
  email: string;
  date: string;
  location: string;
  projectType: ProjectTypeId;
  details: string;
  hasBudget: boolean;
  budget: string;
  currency: (typeof CURRENCIES)[number]["id"];
  /** Honeypot: real visitors never see or fill it. */
  _honey: string;
}

export const INITIAL_FIELDS: InquiryFields = {
  name: "",
  email: "",
  date: "",
  location: "",
  projectType: "portrait",
  details: "",
  hasBudget: false,
  budget: "500",
  currency: "PLN",
  _honey: "",
};

const symbolOf = (id: string) => CURRENCIES.find((c) => c.id === id)?.symbol || "$";

export const projectTypeName = (copy: InquiryCopy, id: ProjectTypeId) =>
  copy.types[id as keyof typeof copy.types];

export function composeInquirySubject(copy: InquiryCopy, f: InquiryFields): string {
  const typeLabel = projectTypeName(copy, f.projectType) || copy.subjectFallback;
  const dateStr = f.date ? `[${f.date}]` : "";
  const locStr = f.location ? `[${f.location}]` : "";
  const nameStr = f.name ? ` - ${f.name}` : "";
  return `[${typeLabel}]${dateStr}${locStr}${nameStr}`;
}

/** Ready-to-send message for the chosen project type, filled with the visitor's details. */
export function composeInquiryMessage(copy: InquiryCopy, f: InquiryFields): string {
  const templates = copy.templates;
  const clientName = f.name || templates.defaultName;
  const eventDate = f.date || templates.defaultDate;
  const eventLocation = f.location || templates.defaultLocation;
  const extraDetails = f.details || templates.defaultDetails;
  const budgetInfo = f.hasBudget ? `\n${templates.budgetRange} ${f.budget} ${symbolOf(f.currency)}` : "";
  // Each template has its own field labels; index loosely and fall back to "other"
  const tpl = templates[f.projectType as keyof typeof templates] as Record<string, string>;

  switch (f.projectType) {
    case "portrait":
      return `${tpl.hi}\n\n${tpl.intro}\n${budgetInfo}\n\n${tpl.sessionType} ${extraDetails}\n${tpl.timeframe} ${eventDate}\n${tpl.location} ${eventLocation}\n\n${tpl.availability}\n${tpl.best}\n${clientName}`;
    case "party":
      return `${tpl.hi}\n\n${tpl.intro}\n${budgetInfo}\n\n${tpl.occasion} ${extraDetails}\n${tpl.date} ${eventDate}\n${tpl.location} ${eventLocation}\n\n${tpl.availability}\n${tpl.cheers}\n${clientName}`;
    case "event":
      return `${tpl.hi}\n\n${tpl.intro}\n${budgetInfo}\n\n${tpl.name} ${extraDetails}\n${tpl.date} ${eventDate}\n${tpl.location} ${eventLocation}\n\n${tpl.closing}\n${tpl.regards}\n${clientName}`;
    case "3d":
      return `${tpl.hi}\n\n${tpl.intro}\n${budgetInfo}\n\n${tpl.description} ${extraDetails}\n${tpl.deadline} ${eventDate}\n${tpl.purpose} ${eventLocation}\n\n${tpl.closing}\n${tpl.best}\n${clientName}`;
    default: {
      const ot = templates.other;
      return `${ot.hi}\n\n${ot.intro}\n${budgetInfo}\n\n${ot.subject} ${f.projectType}\n${ot.message} ${extraDetails}\n${ot.dateLocation} ${eventDate} / ${eventLocation}\n\n${ot.closing}\n${ot.best}\n${clientName}`;
    }
  }
}
