import { v, type Infer } from "convex/values";

/**
 * People credited on photos (models, make-up artists, …) and their public links.
 * Shared by the schema, the Convex functions and the frontend.
 */

export const linkKindValidator = v.union(
  v.literal("instagram"),
  v.literal("website"),
  v.literal("contact"),
  v.literal("other"),
);
export type LinkKind = Infer<typeof linkKindValidator>;

export const modelLinkValidator = v.object({
  kind: linkKindValidator,
  url: v.string(),
  label: v.optional(v.string()),
});
export type ModelLink = Infer<typeof modelLinkValidator>;

/** link: name + clickable links · name: plain name only · hidden: not shown anywhere public. */
export const visibilityValidator = v.union(v.literal("link"), v.literal("name"), v.literal("hidden"));
export type ModelVisibility = Infer<typeof visibilityValidator>;

export const creditRoleValidator = v.union(
  v.literal("model"),
  v.literal("makeup"),
  v.literal("styling"),
  v.literal("hair"),
  v.literal("other"),
);
export type CreditRole = Infer<typeof creditRoleValidator>;
export const CREDIT_ROLES: CreditRole[] = ["model", "makeup", "styling", "hair", "other"];

/** One person on one photo. A missing role means "model". */
export const photoCreditValidator = v.object({
  modelId: v.id("models"),
  role: v.optional(creditRoleValidator),
});

/** Same person in the same role (a missing role counts as "model"). */
export const sameCredit = (a: { modelId: string; role?: CreditRole }, b: { modelId: string; role?: CreditRole }) =>
  a.modelId === b.modelId && (a.role ?? "model") === (b.role ?? "model");

export const modelFields = {
  name: v.string(),
  links: v.array(modelLinkValidator),
  visibility: visibilityValidator,
};

const INSTAGRAM_HANDLE = /^[A-Za-z0-9._]{1,30}$/;

/**
 * Turn what was typed into a safe absolute URL, or null when it isn't one.
 * Instagram also accepts "@handle", "handle" or "instagram.com/handle".
 * Only http(s) survives, so a "javascript:" link can never reach the page.
 */
export function normalizeLinkUrl(kind: LinkKind, raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;

  if (kind === "instagram") {
    const handle = input
      .replace(/^@/, "")
      .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
      .split(/[/?#]/)[0];
    if (INSTAGRAM_HANDLE.test(handle)) return `https://www.instagram.com/${handle}/`;
  }

  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** "@handle" for an Instagram URL, else the bare host (for compact display). */
export function linkDisplayText(link: ModelLink): string {
  if (link.label) return link.label;
  try {
    const url = new URL(link.url);
    if (link.kind === "instagram") return `@${url.pathname.split("/").filter(Boolean)[0] ?? ""}`;
    return url.hostname.replace(/^www\./, "");
  } catch {
    return link.url;
  }
}
