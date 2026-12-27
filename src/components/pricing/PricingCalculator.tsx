import { useState, useMemo, useId, type ReactNode } from "react";
import { SlotFrame } from "@/components/ui/SlotFrame";
import {
  Camera,
  Clock,
  Image,
  MapPin,
  TagPlus,
  ArrowRight,
  Route,
  RotateCcw,
} from "lucide-react";
import { CALCULATOR_CONFIG, TRAVEL_RATE_PLN_PER_KM } from "@/data/pricing";
import { CLIENT_SHOWCASE_CATEGORIES } from "@/data/home";
import { resolveShowcaseCategory } from "@/components/sections/featured/useShowcaseCategory";
import { KeyCapButton, KeyCapSocket } from "@/components/ui/KeyCapButton";
import { KeyCapSlider } from "@/components/ui/KeyCapSlider";
import {
  CurrencyKeyToggle,
  type Currency,
} from "@/components/ui/CurrencyKeyToggle";
import { useLanguage } from "@/lib/LanguageContext";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { ShinyText } from "@/components/ShinyText";
import { KeyCapLed } from "@/components/ui/KeyCapLed";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { cn } from "@/lib/utils";

const LABEL_CLASS =
  "flex items-center gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200";

function OptionGroup({
  label,
  icon,
  className,
  children,
}: {
  label: string;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2.5">
      <span id={id} className={LABEL_CLASS}>
        {icon}
        {label}
      </span>
      <KeyCapSocket
        role="group"
        aria-labelledby={id}
        className={cn(
          "grid w-full auto-rows-[minmax(3rem,1fr)] grid-cols-1 items-stretch justify-items-stretch gap-1.5 p-1.5",
          className,
        )}
      >
        {children}
      </KeyCapSocket>
    </div>
  );
}

interface PricingCalculatorProps {
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
}

export function PricingCalculator({
  currency,
  onCurrencyChange,
}: PricingCalculatorProps) {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();
  const defaultCategory = CLIENT_SHOWCASE_CATEGORIES[0];
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    defaultCategory.id,
  );
  const [durationHours, setDurationHours] = useState<number>(
    defaultCategory.calculator.baseHours,
  );
  const [photosCount, setPhotosCount] = useState<number>(
    defaultCategory.calculator.basePhotos,
  );
  const [distanceKm, setDistanceKm] = useState<number>(50);
  const [selectedLocationId, setSelectedLocationId] =
    useState<string>("outdoor");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);

  // Live admin settings override the static defaults
  const config = useMemo(() => {
    const live = settings?.calculatorConfig;
    if (!live) return CALCULATOR_CONFIG;

    return {
      locations: (live.locations && live.locations.length > 0
        ? live.locations
        : CALCULATOR_CONFIG.locations
      ).map((loc) => {
        const fallback = CALCULATOR_CONFIG.locations.find(
          (l) => l.id === loc.id,
        );
        return {
          ...loc,
          label: fallback?.label || loc.id,
        };
      }),
      addons: (live.addons && live.addons.length > 0
        ? live.addons
        : CALCULATOR_CONFIG.addons
      )
        .filter((a) => !("isActive" in a) || a.isActive !== false)
        .map((addon) => {
          const fallback = CALCULATOR_CONFIG.addons.find(
            (a) => a.id === addon.id,
          );
          return {
            ...addon,
            label: fallback?.label || addon.id,
          };
        }),
    };
  }, [settings?.calculatorConfig]);

  // Session types are the showcase categories. Price, base hours/photos and extra rates all come
  // from the package's row in Site settings, so they match the package cards and the inquiry.
  const services = useMemo(
    () =>
      CLIENT_SHOWCASE_CATEGORIES.map((category) => {
        const shown = resolveShowcaseCategory(category, t, settings);
        const { rates } = shown;
        return {
          id: category.id,
          packageId: category.packageId,
          title: shown.title,
          basePricePLN: rates.basePricePLN,
          basePriceEUR: rates.basePriceEUR,
          baseHours: rates.baseHours,
          basePhotos: rates.basePhotos,
          hourlyRatePLN: rates.hourlyRatePLN,
          hourlyRateEUR: rates.hourlyRateEUR,
          photoRatePLN: rates.photoRatePLN,
          photoRateEUR: rates.photoRateEUR,
        };
      }),
    [t, settings],
  );

  const currentServiceConfig =
    services.find((s) => s.id === selectedServiceId) || services[0];

  // When the package's base hours/photos change (settings load or an admin edit), start the
  // sliders from the new base so the visitor isn't charged for hours the package already includes
  const baseKey = `${currentServiceConfig.id}:${currentServiceConfig.baseHours}:${currentServiceConfig.basePhotos}`;
  const [syncedBase, setSyncedBase] = useState(baseKey);
  if (syncedBase !== baseKey) {
    setSyncedBase(baseKey);
    setDurationHours(currentServiceConfig.baseHours);
    setPhotosCount(currentServiceConfig.basePhotos);
  }

  const handleServiceChange = (id: string) => {
    setSelectedServiceId(id);
    const service = services.find((s) => s.id === id);
    if (service) {
      setDurationHours(service.baseHours);
      setPhotosCount(service.basePhotos);
    }
  };

  const handleToggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  };

  const handleReset = () => {
    const baseService = services[0];
    setSelectedServiceId(baseService.id);
    setDurationHours(baseService.baseHours);
    setPhotosCount(baseService.basePhotos);
    setSelectedLocationId("outdoor");
    setDistanceKm(50);
    setSelectedAddonIds([]);
  };

  const calculation = useMemo(() => {
    const isPln = currency === "PLN";
    const basePrice = isPln
      ? currentServiceConfig.basePricePLN
      : currentServiceConfig.basePriceEUR;
    const hourlyRate = isPln
      ? currentServiceConfig.hourlyRatePLN
      : currentServiceConfig.hourlyRateEUR;
    const photoRate = isPln
      ? currentServiceConfig.photoRatePLN
      : currentServiceConfig.photoRateEUR;

    const extraHours = Math.max(
      0,
      durationHours - currentServiceConfig.baseHours,
    );
    const hoursCost = extraHours * hourlyRate;

    const extraPhotos = Math.max(
      0,
      photosCount - currentServiceConfig.basePhotos,
    );
    const photosCost = extraPhotos * photoRate;

    const location = config.locations.find(
      (loc) => loc.id === selectedLocationId,
    );
    const travelPLN = TRAVEL_RATE_PLN_PER_KM * distanceKm;
    const locationCost = !location
      ? 0
      : location.id === "travel"
        ? isPln
          ? travelPLN
          : Math.round(travelPLN / 4.25)
        : isPln
          ? location.feePLN
          : location.feeEUR;

    const addonsCost = selectedAddonIds.reduce((sum, id) => {
      const addon = config.addons.find((a) => a.id === id);
      if (!addon) return sum;
      return sum + (isPln ? addon.pricePLN : addon.priceEUR);
    }, 0);

    const total = Math.round(
      basePrice + hoursCost + photosCost + locationCost + addonsCost,
    );

    return {
      basePrice,
      extraHours,
      hoursCost,
      extraPhotos,
      photosCost,
      locationCost,
      addonsCost,
      total,
    };
  }, [
    currency,
    currentServiceConfig,
    durationHours,
    photosCount,
    selectedLocationId,
    distanceKm,
    selectedAddonIds,
    config.locations,
    config.addons,
  ]);

  const symbol = currency === "PLN" ? "zł" : "€";
  const localizedServiceTitle = currentServiceConfig.title;
  const isTravel = selectedLocationId === "travel";
  const travelRate =
    currency === "PLN"
      ? `${TRAVEL_RATE_PLN_PER_KM} zł/km`
      : `${(TRAVEL_RATE_PLN_PER_KM / 4.25).toFixed(2)} €/km`;

  const summaryLines = [
    {
      key: "base",
      label: `${localizedServiceTitle} (${t.pricing.calculatorBase})`,
      amount: calculation.basePrice,
      show: true,
    },
    {
      key: "hours",
      label: `${t.pricing.calculatorExtraDuration} (+${calculation.extraHours} ${t.pricing.hours})`,
      amount: calculation.hoursCost,
      show: calculation.hoursCost > 0,
    },
    {
      key: "photos",
      label: `${t.pricing.calculatorExtraPhotos} (+${calculation.extraPhotos})`,
      amount: calculation.photosCost,
      show: calculation.photosCost > 0,
    },
    {
      key: "location",
      label: isTravel
        ? t.pricing.calculatorTravel.replace("{km}", String(distanceKm))
        : t.pricing.calculatorLocationFee,
      amount: calculation.locationCost,
      show: calculation.locationCost > 0,
    },
    {
      key: "addons",
      label: t.pricing.calculatorSelectedAddons,
      amount: calculation.addonsCost,
      show: calculation.addonsCost > 0,
    },
  ];

  // The contact form opens with this package, the calculated total as budget and the setup in the notes
  const inquiryHref = `/contact?${new URLSearchParams({
    offer: selectedServiceId,
    budget: String(calculation.total),
    currency,
    details: `${t.pricing.customPackagePrefix} ${localizedServiceTitle} (${durationHours} ${t.pricing.hours}, ${photosCount} ${t.pricing.photos}${isTravel ? `, ${distanceKm} km` : ""}, ${calculation.total} ${symbol})`,
  })}`;

  return (
    <SlotFrame cardClassName="p-5 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-8 lg:col-span-7">
          <OptionGroup
            label={t.pricing.serviceType}
            icon={<Camera className="size-4 text-neutral-500" />}
            className="grid-cols-1 sm:grid-cols-2"
          >
            {services.map((service) => {
              const isSelected = selectedServiceId === service.id;
              const label = service.title;
              return (
                <KeyCapButton
                  key={service.id}
                  withSocket={false}
                  size="auto"
                  active={isSelected}
                  aria-pressed={isSelected}
                  onClick={() => handleServiceChange(service.id)}
                  className="h-auto w-full self-stretch"
                  innerClassName="flex-col items-start justify-center gap-1 px-3.5 py-3 text-left"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <KeyCapLed on={isSelected} />
                    {label}
                  </span>
                  <span className="text-xs text-neutral-500">
                    {service.baseHours} {t.pricing.hours} · {service.basePhotos}{" "}
                    {t.pricing.photos}
                  </span>
                </KeyCapButton>
              );
            })}
          </OptionGroup>

          <KeyCapSlider
            label={t.pricing.shootDuration}
            inputLabel={t.pricing.shootDuration}
            unit={t.pricing.hours}
            icon={<Clock className="size-4 text-neutral-500" />}
            min={1}
            max={12}
            step={0.5}
            value={durationHours}
            onValueChange={setDurationHours}
            format={(v) => `${v} ${t.pricing.hours}`}
          />

          <KeyCapSlider
            label={t.pricing.photosCount}
            inputLabel={t.pricing.photosCount}
            unit={t.pricing.photos}
            icon={<Image className="size-4 text-neutral-500" />}
            min={5}
            max={400}
            step={5}
            value={photosCount}
            onValueChange={setPhotosCount}
            format={(v) => `${v} ${t.pricing.photos}`}
          />

          <OptionGroup
            label={t.pricing.locationType}
            icon={<MapPin className="size-4 text-neutral-500" />}
          >
            {config.locations.map((loc) => {
              const isSelected = selectedLocationId === loc.id;
              const fee = currency === "PLN" ? loc.feePLN : loc.feeEUR;
              const localizedLabel =
                t.pricing.calculatorLocations[
                  loc.id as keyof typeof t.pricing.calculatorLocations
                ] || loc.label;
              return (
                <KeyCapButton
                  key={loc.id}
                  withSocket={false}
                  size="auto"
                  active={isSelected}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedLocationId(loc.id)}
                  className="h-auto w-full self-stretch"
                  innerClassName="justify-between gap-3 px-3.5 text-sm"
                >
                  <span className="flex items-center gap-2 text-left">
                    <KeyCapLed on={isSelected} />
                    {localizedLabel}
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums">
                    {loc.id === "travel"
                      ? travelRate
                      : fee === 0
                        ? t.pricing.calculatorIncluded
                        : `+${fee} ${symbol}`}
                  </span>
                </KeyCapButton>
              );
            })}
          </OptionGroup>

          {isTravel && (
            <KeyCapSlider
              label={t.pricing.calculatorDistance}
              inputLabel={t.pricing.calculatorDistance}
              unit="km"
              icon={<Route className="size-4 text-neutral-500" />}
              min={5}
              max={500}
              step={5}
              value={distanceKm}
              onValueChange={setDistanceKm}
              format={(v) => `${v} km`}
            />
          )}

          <OptionGroup
            label={t.pricing.addons}
            icon={<TagPlus className="size-4 text-neutral-500" />}
            className="grid-cols-1 sm:grid-cols-2"
          >
            {config.addons.map((addon) => {
              const isChecked = selectedAddonIds.includes(addon.id);
              const addonPrice =
                currency === "PLN" ? addon.pricePLN : addon.priceEUR;
              const localizedLabel =
                t.pricing.calculatorAddons[
                  addon.id as keyof typeof t.pricing.calculatorAddons
                ] || addon.label;
              return (
                <KeyCapButton
                  key={addon.id}
                  withSocket={false}
                  size="auto"
                  active={isChecked}
                  aria-pressed={isChecked}
                  onClick={() => handleToggleAddon(addon.id)}
                  className="h-auto w-full self-stretch"
                  innerClassName="justify-between gap-3 px-3.5 py-3 text-[13px]"
                >
                  <span className="flex items-center gap-2 text-left leading-tight">
                    <KeyCapLed on={isChecked} />
                    {localizedLabel}
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">
                    +{addonPrice} {symbol}
                  </span>
                </KeyCapButton>
              );
            })}
          </OptionGroup>
        </div>

        <KeyCapSocket className="flex h-fit flex-col items-stretch justify-start gap-6 rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <CurrencyKeyToggle
              currency={currency}
              onChange={onCurrencyChange}
            />
            <KeyCapButton
              size="auto"
              className="h-8"
              socketClassName="h-10"
              innerClassName="gap-1.5 px-3 text-xs font-medium"
              onClick={handleReset}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              {t.pricing.resetCalculator}
            </KeyCapButton>
          </div>

          <dl className="space-y-3 text-sm">
            {summaryLines
              .filter((line) => line.show)
              .map((line) => (
                <div key={line.key} className="flex justify-between gap-4">
                  <dt className="text-neutral-600 dark:text-neutral-400">
                    {line.label}
                  </dt>
                  <dd className="font-semibold tabular-nums text-neutral-800 dark:text-neutral-200">
                    {line.key === "base" ? "" : "+"}
                    {line.amount} {symbol}
                  </dd>
                </div>
              ))}
          </dl>

          <div className="border-t border-black/10 dark:border-white/10 pt-5">
            <span className="block text-sm text-neutral-600 dark:text-neutral-400">
              {t.pricing.estimatedTotal}
            </span>
            <ShinyText
              variant="gold"
              speed={2.6}
              className="mt-1 text-4xl font-black tracking-tight sm:text-5xl"
            >
              <AnimatedNumber value={calculation.total} />
              <span className="ml-1 text-2xl font-bold">{symbol}</span>
            </ShinyText>
          </div>

          <div>
            <KeyCapButton
              variant="gold"
              size="auto"
              withSocket={false}
              className="h-12 w-full"
              innerClassName="gap-2 px-5"
              to={inquiryHref}
              trackEvent="calculator-quote"
              trackData={{
                offer: selectedServiceId,
                total: calculation.total,
                currency,
              }}
            >
              {t.pricing.bookCalculated}
              <ArrowRight className="size-4" aria-hidden="true" />
            </KeyCapButton>
            <p className="mt-3 text-center text-[11px] text-pretty text-neutral-500">
              {t.pricing.calculatorDepositNotice}
            </p>
          </div>
        </KeyCapSocket>
      </div>
    </SlotFrame>
  );
}
