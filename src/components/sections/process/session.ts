import { getTestimonials, type TestimonialItem } from "@/lib/contentful";

/**
 * The section follows one real client session: Fizjo.tusia, studio, 24 April 2025.
 * Photos are the real frames; the chats are example conversations (labelled as such);
 * the closing review is her real testimonial, loaded from Contentful.
 */
export const IK = "https://ik.imagekit.io/j3l1n5k1/photography/2025/04-24";

export const FRAMES = {
  "01417": `${IK}/JEL-01417_r_nh87Ew3.avif?updatedAt=1769014577941`,
  "01427": `${IK}/JEL-01427-2_wqE-3pDCs9.avif?updatedAt=1769014578352`,
  "01446": `${IK}/JEL-01446-3_e-LddVxXHG.avif?updatedAt=1769014578372`,
  "01458": `${IK}/JEL-01458_HSidrJYUm.avif?updatedAt=1769014578188`,
  "01489": `${IK}/JEL-01489_PLJjJ3AX_t.avif?updatedAt=1769014578302`,
  "01496": `${IK}/JEL-01496_L6DQfH3PUW.avif?updatedAt=1769014578399`,
  "01578": `${IK}/JEL-01578_ndLAxe9MI.avif?updatedAt=1769014578291`,
  "01621": `${IK}/JEL-01621_TcF_jjytB.avif?updatedAt=1769014578263`,
  "01631": `${IK}/JEL-01631_T0quA2-vg.avif?updatedAt=1769014578199`,
} as const;

export type FrameId = keyof typeof FRAMES;

export const CONTACT_SHEET: FrameId[][] = [
  ["01417", "01427", "01446", "01458"],
  ["01489", "01496", "01578", "01621"],
];

export const STORY_LINK = "fizjotusia25";

/* Sprocket holes: the fill matches the page background so they read as holes through the film. */
export const sprockets = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='18'%3E%3Crect x='6' y='5' width='10' height='8' rx='1.5' fill='%231c1c1c'/%3E%3C/svg%3E")`;

/* Her review is fetched once per page load, however many times the section mounts. */
export let reviewRequest: Promise<TestimonialItem | undefined> | null = null;

export const loadReview = () =>
  (reviewRequest ??= getTestimonials().then((list) => list.find((item) => item.link === STORY_LINK)));
