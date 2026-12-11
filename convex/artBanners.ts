import { v, type Infer } from "convex/values";

/**
 * The banners on the /art page: one per section, in display order. Each section is a
 * route, /art/<slug>. Visibility is not stored here: it reuses the existing
 * `sectionsVisibility` keys in ART_SECTION_VISIBILITY_KEY.
 * Shared by the schema, the update mutation and the frontend.
 */

export const ART_SECTION_IDS = ["projects", "design", "art", "3d"] as const;
export type ArtSectionId = (typeof ART_SECTION_IDS)[number];

/** URL slug per section. "art" lives at /art/illustration so the URL isn't /art/art. */
export const ART_SECTION_SLUGS: Record<ArtSectionId, string> = {
  projects: "projects",
  design: "design",
  art: "illustration",
  "3d": "3d",
};

/** The `sectionsVisibility` key that hides each section (and its banner). */
export const ART_SECTION_VISIBILITY_KEY: Record<ArtSectionId, string> = {
  projects: "project-list",
  design: "design-gallery",
  art: "art-gallery",
  "3d": "threed-gallery",
};

const MAX_URL = 2048;
const MAX_POSITION = 40;

export const artBannerValidator = v.object({
  id: v.union(...ART_SECTION_IDS.map((id) => v.literal(id))),
  image: v.string(),
  /** CSS object-position, e.g. "center", "50% 30%". */
  objectPosition: v.string(),
});
export const artBannersValidator = v.array(artBannerValidator);

export type ArtBanner = Infer<typeof artBannerValidator>;

export const DEFAULT_ART_BANNERS: ArtBanner[] = [
  {
    id: "projects",
    image: "https://ik.imagekit.io/j3l1n5k1/gfx/project/corona/TestRenderV4_yTNNfidzc.avif",
    objectPosition: "center",
  },
  {
    id: "design",
    image:
      "https://ik.imagekit.io/j3l1n5k1/gfx/project/belial/FBBanner2018State_PH5YhA_2g3.avif?updatedAt=1769087488242",
    objectPosition: "center",
  },
  {
    id: "art",
    image: "https://ik.imagekit.io/j3l1n5k1/gfx/2021/Satyra1_fv43ErsuZJ.avif?updatedAt=1769089272211",
    objectPosition: "center 30%",
  },
  {
    id: "3d",
    image:
      "https://ik.imagekit.io/j3l1n5k1/gfx/2021/MichalJelinski-WSB-MartwaNatura2_JgaCJp1PtT.avif?updatedAt=1769089169502",
    objectPosition: "center",
  },
];

const POSITION_RE = /^[a-z0-9.%\s-]+$/i;

/**
 * Normalizes an admin-supplied banner list: keeps the first entry per section, drops
 * non-https images and odd positions (falling back to the default for that section), and
 * appends any missing sections so all four always exist, in the admin's order.
 */
export function sanitizeArtBanners(input: ArtBanner[]): ArtBanner[] {
  const defaults = new Map(DEFAULT_ART_BANNERS.map((b) => [b.id, b]));
  const seen = new Set<ArtSectionId>();
  const out: ArtBanner[] = [];

  for (const banner of input) {
    if (seen.has(banner.id)) continue;
    seen.add(banner.id);
    const fallback = defaults.get(banner.id)!;
    const image = banner.image.trim();
    const position = banner.objectPosition.trim();
    out.push({
      id: banner.id,
      image: image.length <= MAX_URL && image.startsWith("https://") ? image : fallback.image,
      objectPosition:
        position.length > 0 && position.length <= MAX_POSITION && POSITION_RE.test(position)
          ? position
          : fallback.objectPosition,
    });
  }
  for (const banner of DEFAULT_ART_BANNERS) {
    if (!seen.has(banner.id)) out.push(banner);
  }
  return out;
}
