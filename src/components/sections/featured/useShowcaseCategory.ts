import { useLanguage } from "@/lib/LanguageContext";
import {
  useSiteSettings,
  getPackageOverride,
  FALLBACK_CALCULATOR_CONFIG,
  type CalculatorServiceTypeConfig,
} from "@/hooks/useSiteSettings";
import { CLIENT_SHOWCASE_CATEGORIES, type ClientShowcaseCategory } from "@/data/home";

type CategoryCopy = {
  badge?: string;
  title?: string;
  description?: string;
  highlights?: string[];
};

type Translations = ReturnType<typeof useLanguage>["t"];
type Settings = ReturnType<typeof useSiteSettings>["settings"];

/**
 * Price, base hours/photos and extra rates for one package. The single source is the package's
 * row in Site settings → Pricing → calculator (`calculatorConfig.serviceTypes`, id = category id).
 * Until that row exists (settings saved before rows were per package), it falls back to the old
 * sources: the "Curated Packages Overrides" price, the category's own hours/photos, and the old
 * shared calculator row for its packageId (portrait / event) for rates. That old row's hours and
 * photos are used only when no other package shares it.
 */
export function resolvePackageRates(
  category: ClientShowcaseCategory,
  settings: Settings | undefined,
): CalculatorServiceTypeConfig {
  const rows = settings?.calculatorConfig?.serviceTypes ?? [];
  const own = rows.find((row) => row.id === category.id);
  if (own) return own;

  const legacy =
    rows.find((row) => row.id === category.packageId) ||
    FALLBACK_CALCULATOR_CONFIG.serviceTypes.find((row) => row.id === category.packageId) ||
    FALLBACK_CALCULATOR_CONFIG.serviceTypes[0];
  const legacyIsOwn =
    rows.some((row) => row.id === category.packageId) &&
    CLIENT_SHOWCASE_CATEGORIES.filter((c) => c.packageId === category.packageId).length === 1;

  const override =
    getPackageOverride(settings, category.id) ||
    getPackageOverride(settings, category.packageId);
  const overridePLN =
    override?.isActive && typeof override.pricePLN === "number" && override.pricePLN > 0
      ? override.pricePLN
      : undefined;

  return {
    id: category.id,
    basePricePLN: overridePLN ?? category.fromPricePLN,
    // Overrides only store PLN; EUR follows the same rate as before
    basePriceEUR: overridePLN ? Math.round(overridePLN / 4.25) : category.fromPriceEUR,
    baseHours: legacyIsOwn ? legacy.baseHours : category.calculator.baseHours,
    basePhotos: legacyIsOwn ? legacy.basePhotos : category.calculator.basePhotos,
    hourlyRatePLN: legacy.hourlyRatePLN,
    hourlyRateEUR: legacy.hourlyRateEUR,
    photoRatePLN: legacy.photoRatePLN,
    photoRateEUR: legacy.photoRateEUR,
  };
}

/** One row per package, for the settings editor (existing rows kept, missing ones filled in). */
export function packageRateRows(settings: Settings | undefined): CalculatorServiceTypeConfig[] {
  return CLIENT_SHOWCASE_CATEGORIES.map((category) => resolvePackageRates(category, settings));
}

/**
 * Translated copy and price for one showcase category. Price and turnaround follow the
 * admin's package overrides (matched by category id, then package id) when set.
 */
export function resolveShowcaseCategory(
  category: ClientShowcaseCategory,
  t: Translations,
  settings: Settings,
) {
  const copy = (t.featured.categories as Record<string, CategoryCopy>)?.[
    category.id
  ];

  const rates = resolvePackageRates(category, settings);
  // Turnaround days still come from "Curated Packages Overrides"
  const override =
    getPackageOverride(settings, category.id) ||
    getPackageOverride(settings, category.packageId);

  const highlights = (copy?.highlights || category.highlights || []).map(
    (highlight) =>
      override?.turnaroundDays && /\b\d+\s*(days|dni)\b/i.test(highlight)
        ? highlight.replace(
            /\b\d+\s*(days|dni)\b/i,
            `${override.turnaroundDays} $1`,
          )
        : highlight,
  );

  return {
    badge: copy?.badge || category.badge,
    title: copy?.title || category.title,
    description: copy?.description || category.description,
    highlights,
    pricePLN: rates.basePricePLN,
    priceEUR: rates.basePriceEUR,
    baseHours: rates.baseHours,
    basePhotos: rates.basePhotos,
    rates,
  };
}

export function useShowcaseCategory(category: ClientShowcaseCategory) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  return resolveShowcaseCategory(category, t, settings);
}
