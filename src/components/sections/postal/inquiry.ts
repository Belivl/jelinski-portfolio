import type { translations } from "@/lib/translations";
import type { Language } from "@/lib/translations";
import { CLIENT_SHOWCASE_CATEGORIES, type ClientShowcaseCategory } from "@/data/home";
import { resolveShowcaseCategory } from "@/components/sections/featured/useShowcaseCategory";

/** Copy for the whole postal inquiry flow (t.contact.postalInquiry). */
export type PostalCopy = (typeof translations)["en"]["contact"]["postalInquiry"];

type Translations = (typeof translations)["en"];
type Settings = Parameters<typeof resolveShowcaseCategory>[2];

/** The offers match the showcase categories (src/data/home.ts). */
export type PhotographyOffer = ClientShowcaseCategory["id"];
export type InquiryStep = 1 | 2 | 3 | 4;
export type Currency = "PLN" | "EUR";

export interface InquiryForm {
  projectType: PhotographyOffer;
  details: string;
  date: string;
  location: string;
  hasBudget: boolean;
  budget: string;
  currency: Currency;
  name: string;
  email: string;
  /** Honeypot: real visitors never see or fill it. */
  _honey: string;
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const INITIAL_FORM: InquiryForm = {
  projectType: "portraits",
  details: "",
  date: "",
  location: "Gdańsk",
  hasBudget: true,
  budget: "500",
  currency: "PLN",
  name: "",
  email: "",
  _honey: "",
};

export interface PhotographyTier {
  id: PhotographyOffer;
  title: string;
  tagline: string;
  pricePLN: number;
  priceEUR: number;
  /** Base session length, e.g. "1.5h" (goes into the letter). */
  duration: string;
  /** Base hours and photos, worded like the pricing calculator: "1.5 h · 15 photos". */
  summary: string;
  photo: { src: string; position: string };
}

/**
 * One stamp per showcase category, so titles, prices (including admin overrides) and photos
 * always match the offer cards on the home and services pages.
 */
export function getPhotographyTiers(t: Translations, settings: Settings, language: Language): PhotographyTier[] {
  const subtitles = t.featured.categories as Record<string, { subtitle?: string } | undefined>;
  return CLIENT_SHOWCASE_CATEGORIES.map((category) => {
    const resolved = resolveShowcaseCategory(category, t, settings);
    const cover = category.photos[0];
    return {
      id: category.id,
      title: resolved.badge,
      tagline:
        subtitles[category.id]?.subtitle || (language === "pl" ? category.subtitlePl : category.subtitle),
      pricePLN: resolved.pricePLN,
      priceEUR: resolved.priceEUR,
      duration: `${resolved.baseHours}h`,
      summary: `${resolved.baseHours} ${t.pricing.hours} · ${resolved.basePhotos} ${t.pricing.photos}`,
      photo: { src: cover?.url ?? "", position: cover?.objectPosition ?? "50% 50%" },
    };
  });
}

export const tierPrice = (tier: PhotographyTier | undefined, currency: Currency) =>
  currency === "PLN" ? (tier?.pricePLN ?? 500) : (tier?.priceEUR ?? 120);

export const currencySymbol = (currency: Currency) => (currency === "PLN" ? "zł" : "€");

/** Tri-City and nearby suggestions shown under the location field. */
export const getNearbyCities = (copy: PostalCopy) => [
  "Gdańsk",
  "Sopot",
  "Gdynia",
  "Rumia",
  "Reda",
  copy.step2.locationElsewhere,
];

/** Everything that ends up in the letter, already resolved (edits or defaults). */
export interface LetterContent {
  salutation: string;
  intro: string;
  closing: string;
  questions: string[];
  clientName: string;
  location: string;
  date: string;
  tierTitle: string;
  tierDuration: string;
}

/** The letter as plain text: the email body that is actually sent. */
export function composeLetterText(copy: PostalCopy, letter: LetterContent, form: InquiryForm): string {
  const L = copy.letter;
  const details = [
    `• ${L.place} ${letter.location}, Poland`,
    `• ${L.proposedDate} ${letter.date}`,
    `• ${L.typeOfEvent} ${letter.tierTitle}`,
    `• ${L.estimatedDuration} ${letter.tierDuration}`,
    ...(form.hasBudget ? [`• ${L.estimatedBudget} ~${form.budget} ${currencySymbol(form.currency)}`] : []),
    ...(form.details.trim() ? [`• ${L.visionNotes} "${form.details.trim()}"`] : []),
  ].join("\n");
  const asked = letter.questions.map((q) => q.trim()).filter(Boolean);
  const questions = asked.length ? `\n\n${L.questionsHeader}\n${asked.map((q) => `• ${q}`).join("\n")}` : "";

  return `${letter.salutation || L.salutation}

${letter.intro || L.introTemplate.replace("{location}", letter.location)}

${L.detailsHeader}
${details}${questions}

${letter.closing || L.closing}

${L.thanks}

${L.signoff}
${letter.clientName}`;
}

export function composeSubject(tierTitle: string | undefined, form: InquiryForm): string {
  const locPart = form.location ? ` [${form.location}]` : "";
  const namePart = form.name ? ` - ${form.name}` : "";
  return `[${tierTitle || "Inquiry"}]${locPart}${namePart}`;
}
