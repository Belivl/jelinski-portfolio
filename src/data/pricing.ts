export interface PricingTier {
  id: string;
  badge?: string;
  popular?: boolean;
  basePricePLN: number;
  basePriceEUR: number;
  duration: string;
  imagesCount: number;
  deliveryDays: number;
  calcomEventType?: string;
  inclusions: string[];
}

export interface PricingAddon {
  id: string;
  pricePLN: number;
  priceEUR: number;
  type: "flat" | "per_unit";
  unit?: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "portrait",
    badge: "Most Popular",
    popular: true,
    basePricePLN: 500,
    basePriceEUR: 120,
    duration: "1 - 2 Hours",
    imagesCount: 5,
    deliveryDays: 7,
    calcomEventType: "session",
    inclusions: [
      "1 - 2 hours on-location or outdoor in Tricity",
      "5 magazine-grade retouched high-res photos",
      "Private online proofing & selection gallery",
      "Wardrobe styling & moodboard consultation",
      "48-hour sneak peek preview (3 photos)",
      "High-res print & digital personal rights",
    ],
  },
  {
    id: "brand",
    badge: "For Creators & Brands",
    popular: false,
    basePricePLN: 950,
    basePriceEUR: 220,
    duration: "2 - 3 Hours",
    imagesCount: 30,
    deliveryDays: 5,
    calcomEventType: "brand-commercial",
    inclusions: [
      "Up to 3 hours shoot (studio / workplace / outdoor)",
      "30 fully edited high-resolution commercial assets",
      "Full commercial usage & web marketing rights",
      "Multiple outfit & setup transitions",
      "Concept planning & brand aesthetic alignment",
      "Express 48h highlight delivery for socials",
    ],
  },
  {
    id: "event",
    badge: "Celebrations & Gatherings",
    popular: false,
    basePricePLN: 1400,
    basePriceEUR: 320,
    duration: "4 - 5 Hours",
    imagesCount: 100,
    deliveryDays: 10,
    calcomEventType: "event-coverage",
    inclusions: [
      "Half-day dynamic documentary & candid coverage",
      "100+ color-graded high-resolution photos",
      "Private password-protected guest download portal",
      "Fast 48h highlights gallery for instant sharing",
      "Candid emotions, key moments & atmosphere shots",
      "Drone/aerial venue shots (where permitted)",
    ],
  },
  {
    id: "custom",
    badge: "Bespoke Productions",
    popular: false,
    basePricePLN: 2200,
    basePriceEUR: 500,
    duration: "Full Day / Custom",
    imagesCount: 200,
    deliveryDays: 14,
    calcomEventType: "custom-production",
    inclusions: [
      "Full day or multi-day coverage & studio production",
      "Unlimited color-corrected shots + 40 signature retouches",
      "Full global commercial & advertising license",
      "Assistant photographer / lighting technician included",
      "Pre-production storyboarding & location scouting",
      "Custom physical fine-art prints or photo album",
    ],
  },
];

/**
 * Pb95 price in Poland, zł per litre. 5.99 is the maximum retail price set for 18 Nov 2026
 * (e-petrol.pl forecast 5.92-6.06 for 16-22 Nov). Update it when fuel prices move.
 */
export const FUEL_PRICE_PLN = 5.99;
/** Travel outside Tricity: the fuel price rounded up to the next 0.50 zł, per km */
export const TRAVEL_RATE_PLN_PER_KM = Math.ceil(FUEL_PRICE_PLN * 2) / 2;

export const CALCULATOR_CONFIG = {
  serviceTypes: [
    {
      id: "portrait",
      baseHours: 1.5,
      basePhotos: 12,
      basePricePLN: 450,
      basePriceEUR: 110,
      hourlyRatePLN: 180,
      hourlyRateEUR: 45,
      photoRatePLN: 25,
      photoRateEUR: 6,
    },
    {
      id: "brand",
      baseHours: 2,
      basePhotos: 25,
      basePricePLN: 850,
      basePriceEUR: 200,
      hourlyRatePLN: 220,
      hourlyRateEUR: 55,
      photoRatePLN: 20,
      photoRateEUR: 5,
    },
    {
      id: "event",
      baseHours: 4,
      basePhotos: 80,
      basePricePLN: 1300,
      basePriceEUR: 300,
      hourlyRatePLN: 250,
      hourlyRateEUR: 60,
      photoRatePLN: 10,
      photoRateEUR: 2.5,
    },
  ],
  locations: [
    { id: "outdoor", label: "Tricity Outdoor / Client Location", feePLN: 0, feeEUR: 0 },
    { id: "studio", label: "Professional Studio Rental", feePLN: 250, feeEUR: 60 },
    { id: "travel", label: "Outside Tricity (>30km Travel)", feePLN: 150, feeEUR: 35 },
  ],
  addons: [
    {
      id: "selphyPrints",
      label: "Canon Selphy CP1500 On-Site Lab Prints (10x15cm)",
      pricePLN: 180,
      priceEUR: 45,
    },
    {
      id: "instaxPrints",
      label: "Fujifilm Instax Evo Retro Keepsake Pack",
      pricePLN: 120,
      priceEUR: 30,
    },
    {
      id: "mobileStudio",
      label: "Mobile Studio Backdrop & Octa Softbox Setup",
      pricePLN: 200,
      priceEUR: 50,
    },
    {
      id: "express24",
      label: "24-Hour Express Turnaround",
      pricePLN: 200,
      priceEUR: 50,
    },
    {
      id: "makeup",
      label: "Professional MUA & Hair Styling Partner",
      pricePLN: 250,
      priceEUR: 60,
    },
    {
      id: "secondShooter",
      label: "Second Photographer (for large events)",
      pricePLN: 450,
      priceEUR: 110,
    },
    {
      id: "prints",
      label: "Fine-Art Archival Prints Box (15 Prints)",
      pricePLN: 180,
      priceEUR: 45,
    },
  ],
};
