import {
  Blend,
  BookOpen,
  BriefcaseBusiness,
  Building,
  Cake,
  Camera,
  Car,
  Compass,
  Feather,
  Film,
  Flame,
  Folder,
  Globe,
  ImageIcon,
  Images,
  MapPin,
  Mountain,
  Music,
  Newspaper,
  PartyPopper,
  PawPrint,
  Plane,
  Smartphone,
  Smile,
  Tickets,
  Trees,
  User,
  type LucideIcon,
} from "lucide-react";

/** Gallery categories: their icons and how they split into client work vs personal work. */

// Category icons map with comprehensive coverage for photos and story/postcard categories
const categoryIcons: Record<string, LucideIcon> = {
  all: Images,
  session: User,
  client: BriefcaseBusiness,
  event: Tickets,
  wedding: Blend,
  birthday: Cake,
  party: PartyPopper,
  "social-event": PartyPopper,
  "portrait-session": User,
  "studio-session": Camera,
  travel: Plane,
  street: Camera,
  landscape: Mountain,
  nature: Trees,
  architecture: Building,
  urban: Building,
  animal: PawPrint,
  wildlife: PawPrint,
  cars: Car,
  vehicle: Car,
  "automotive-commercial": Car,
  various: ImageIcon,
  portrait: User,
  people: User,
  stories: BookOpen,
  story: BookOpen,
  postcards: Compass,
  postcard: Compass,
  blog: Newspaper,
  editorial: Feather,
  documentary: Film,
  concert: Music,
  festival: PartyPopper,
  backstage: Film,
  mobile: Smartphone,
  trip: Globe,
  places: MapPin,
  adventure: Compass,
  outdoor: Trees,
  moody: Flame,
  lifestyle: Smile,
};

export const getCategoryIcon = (category: string) => {
  if (!category) return Folder;
  const key = category.toLowerCase().trim();
  return categoryIcons[key] || Folder;
};

// Explicit separation: Commercial vs Personal Work
export const COMMERCIAL_CATEGORIES = [
  "all",
  "portrait",
  "event",
  "birthday",
  "wedding",
  "client",
];

export const PERSONAL_CATEGORIES = [
  "travel",
  "street",
  "architecture",
  "cars",
  "landscape",
  "animal",
  "various",
];

/**
 * Old or variant category ids that the gallery shows under one filter. Portrait sessions were
 * tagged "session" before; they belong with the portraits (the "Portraits" offer links here).
 */
const CATEGORY_ALIASES: Record<string, string> = {
  session: "portrait",
  "portrait-session": "portrait",
  "studio-session": "portrait",
};

export function normalizeCategory<T extends string | undefined>(category: T): T {
  if (!category) return category;
  return (CATEGORY_ALIASES[category.toLowerCase().trim()] ?? category) as T;
}
