import { type TestimonialItem } from "@/lib/contentful";

export interface ArchivalCardData extends TestimonialItem {
  photoUrl?: string;
}

/**
 * Minimal fallback testimonials — shown only when Contentful is unreachable.
 * These are replaced entirely when real data loads.
 */
/**
 * Name, role, text and caption straight from the testimonial (Contentful),
 * in the current language, falling back to English when a Polish field is empty.
 */
export function localizeTestimonial(item: ArchivalCardData, language: string) {
  const pl = language === "pl";
  return {
    name: (pl && item.name_pl) || item.name || "",
    role: (pl && item.role_pl) || item.role || "",
    text: (pl && item.text_pl) || item.text || "",
    caption: (pl && item.photoCaption_pl) || item.photoCaption || "",
  };
}

export const FALLBACK_TESTIMONIALS: ArchivalCardData[] = [
  {
    id: 1,
    name: "Fizjo.tusia",
    role: "Masseuse",
    text: "Michał captured the energy of my practice beautifully. Every shot feels authentic and warm.",
    name_pl: "Fizjo.tusia",
    role_pl: "Masażystka",
    text_pl:
      "Michał pięknie uchwycił energię mojej praktyki. Każde zdjęcie jest autentyczne i ciepłe.",
    noteColor: "#F8E9F3",
    pinColor: "#D95082",
    link: "fizjotusia25",
    featured: true,
  },
  {
    id: 2,
    name: "Susan",
    role: "Birthday girl",
    text: "The birthday photos turned out amazing! So natural and fun.",
    name_pl: "Zuzia",
    role_pl: "Solenizantka",
    text_pl:
      "Zdjęcia z urodzin wyszły fantastycznie! Takie naturalne i radosne.",
    noteColor: "#f7f4ee",
    pinColor: "#F49342",
    link: "zu25",
    featured: true,
  },
  {
    id: 3,
    name: "Maddie",
    role: "Model",
    text: "Professional, creative, and easy to work with. The results speak for themselves.",
    name_pl: "Madzia",
    role_pl: "Modelka",
    text_pl:
      "Profesjonalny, kreatywny i łatwy we współpracy. Efekty mówią same za siebie.",
    noteColor: "#f4f7f4",
    pinColor: "#3b82f6",
    link: "mad100",
    featured: true,
  },
  {
    id: 4,
    name: "Marius",
    role: "Event Organizer",
    text: "Great event coverage — captured both the grand moments and the small details.",
    name_pl: "Mariusz",
    role_pl: "Organizator Wydarzeń",
    text_pl:
      "Świetna relacja z wydarzenia — uchwycił zarówno wielkie momenty, jak i małe detale.",
    noteColor: "#fcfbf7",
    pinColor: "#4FB06D",
    featured: true,
  },
  {
    id: 6,
    name: "Tom",
    role: "Model",
    text: "Belial understands light and composition on a deeper level. A true artist behind the lens.",
    name_pl: "Tomek",
    role_pl: "Model",
    text_pl:
      "Belial rozumie światło i kompozycję na głębszym poziomie. Prawdziwy artysta za obiektywem.",
    noteColor: "#f7f4ee",
    pinColor: "#9333ea",
    link: "tom25",
    featured: true,
  },
];
