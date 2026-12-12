import { useMemo, useId, type ReactNode } from "react";
import { AdaptedPaperTexture } from "@/components/ui/PaperShader";
import {
  Tickets,
  PartyPopper,
  Heart,
  Cake,
  BriefcaseBusiness,
  Building,
  Car,
  PawPrint,
  Smartphone,
  Feather,
  Film,
  Music,
  Box,
  Palette,
  BookType,
  MonitorSmartphone,
  SquareUser,
  Plane,
  Camera,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type StampDefinition = {
  name: string;
  countryHeader?: string;
  denomination?: string;
  postmarkCity?: string;
  postmarkDate?: string;
  bgHex: string;
  accentHex: string;
  renderGraphic?: () => ReactNode;
  imageUrl?: string;
  Icon?: LucideIcon;
};

// Exact perforated SVG stamp path for 100x120 viewBox with 5 top/bottom & 6 left/right holes
export const STAMP_PERFORATED_PATH =
  "M 0,0 " +
  "L 12.66,0 A 4 4 0 0 0 20.66,0 L 29.33,0 A 4 4 0 0 0 37.33,0 L 46,0 A 4 4 0 0 0 54,0 L 62.66,0 A 4 4 0 0 0 70.66,0 L 79.33,0 A 4 4 0 0 0 87.33,0 L 100,0 " +
  "L 100,11 A 4 4 0 0 0 100,19 L 100,28 A 4 4 0 0 0 100,36 L 100,45 A 4 4 0 0 0 100,53 L 100,62 A 4 4 0 0 0 100,70 L 100,79 A 4 4 0 0 0 100,87 L 100,96 A 4 4 0 0 0 100,104 L 100,120 " +
  "L 87.33,120 A 4 4 0 0 0 79.33,120 L 70.66,120 A 4 4 0 0 0 62.66,120 L 54,120 A 4 4 0 0 0 46,120 L 37.33,120 A 4 4 0 0 0 29.33,120 L 20.66,120 A 4 4 0 0 0 12.66,120 L 0,120 " +
  "L 0,104 A 4 4 0 0 0 0,96 L 0,87 A 4 4 0 0 0 0,79 L 0,70 A 4 4 0 0 0 0,62 L 0,53 A 4 4 0 0 0 0,45 L 0,36 A 4 4 0 0 0 0,28 L 0,19 A 4 4 0 0 0 0,11 Z";

// --- AUTHENTIC POSTAL CANCELLATION RUBBER INK POSTMARK ---
export function CancellationPostmark({
  city = "POST",
  date = "24.08.22",
}: {
  city?: string;
  date?: string;
}) {
  return (
    <g
      className="pointer-events-none select-none"
      transform="translate(18, 22) rotate(-14)"
      opacity="0.82"
    >
      {/* Outer Circular Rubber Stamp Ring */}
      <circle
        cx="14"
        cy="22"
        r="25"
        fill="none"
        stroke="#1c1917"
        strokeWidth="1.6"
        strokeDasharray="40 2 20 2"
      />
      <circle
        cx="14"
        cy="22"
        r="22"
        fill="none"
        stroke="#1c1917"
        strokeWidth="0.8"
        strokeOpacity="0.7"
      />

      {/* Curved / Center Circular Postal Text */}
      <text
        x="14"
        y="14"
        textAnchor="middle"
        fill="#1c1917"
        fontSize="5"
        fontWeight="800"
        letterSpacing="0.8"
        fontFamily="monospace, monospace"
      >
        {city.toUpperCase()}
      </text>
      <text
        x="14"
        y="23"
        textAnchor="middle"
        fill="#1c1917"
        fontSize="4.2"
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="monospace, monospace"
      >
        {date}
      </text>
      <text
        x="14"
        y="31"
        textAnchor="middle"
        fill="#1c1917"
        fontSize="3.8"
        fontWeight="700"
        letterSpacing="0.6"
        fontFamily="monospace, monospace"
      >
        ★ POSTA ★
      </text>

      {/* Wavy Cancellation Killer Lines running off the stamp */}
      <g transform="translate(38, 12)">
        <path
          d="M 0 0 Q 8 -4 16 0 T 32 0 T 48 0"
          fill="none"
          stroke="#1c1917"
          strokeWidth="1.4"
        />
        <path
          d="M 0 5 Q 8 1 16 5 T 32 5 T 48 5"
          fill="none"
          stroke="#1c1917"
          strokeWidth="1.4"
        />
        <path
          d="M 0 10 Q 8 6 16 10 T 32 10 T 48 10"
          fill="none"
          stroke="#1c1917"
          strokeWidth="1.4"
        />
        <path
          d="M 0 15 Q 8 11 16 15 T 32 15 T 48 15"
          fill="none"
          stroke="#1c1917"
          strokeWidth="1.4"
        />
      </g>
    </g>
  );
}

// --- REAL-LIFE VINTAGE STAMP ILLUSTRATIONS ---

// 1. Berlin (Deutsche Bundespost Berlin - Fernsehturm & Brandenburg)
function BerlinGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Fernsehturm Spire */}
      <line x1="50" y1="28" x2="50" y2="46" strokeWidth="2.4" />
      <circle
        cx="50"
        cy="51"
        r="8.5"
        fill="currentColor"
        fillOpacity="0.4"
        strokeWidth="2"
      />
      <line x1="50" y1="59.5" x2="50" y2="90" strokeWidth="2.8" />
      {/* Brandenburg Gate Columns */}
      <rect
        x="22"
        y="70"
        width="6.5"
        height="20"
        fill="currentColor"
        fillOpacity="0.8"
        strokeWidth="0"
      />
      <rect
        x="33"
        y="70"
        width="6.5"
        height="20"
        fill="currentColor"
        fillOpacity="0.8"
        strokeWidth="0"
      />
      <rect
        x="60.5"
        y="70"
        width="6.5"
        height="20"
        fill="currentColor"
        fillOpacity="0.8"
        strokeWidth="0"
      />
      <rect
        x="71.5"
        y="70"
        width="6.5"
        height="20"
        fill="currentColor"
        fillOpacity="0.8"
        strokeWidth="0"
      />
      <rect
        x="18"
        y="66"
        width="64"
        height="4.5"
        rx="1"
        fill="currentColor"
        strokeWidth="0"
      />
    </g>
  );
}

// 2. Turkey (Türkiye Cumhuriyeti Postaları - Cappadocia Balloon & Crescent)
function TurkeyGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Turkish Crescent & Star */}
      <path
        d="M 74 30 A 8 8 0 1 1 68 42 A 6.5 6.5 0 1 0 74 30 Z"
        fill="currentColor"
        fillOpacity="0.9"
        strokeWidth="0.6"
      />
      <polygon
        points="73,34 74,37 77,37 75,39 76,42 73,40 71,42 72,39 70,37 73,37"
        fill="currentColor"
        strokeWidth="0"
      />
      {/* Hot Air Balloon */}
      <ellipse
        cx="42"
        cy="48"
        rx="16"
        ry="19"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="2"
      />
      <path
        d="M 32 60 C 35 68 39 72 42 72 C 45 72 49 68 52 60"
        strokeWidth="1.8"
      />
      <line
        x1="42"
        y1="29"
        x2="42"
        y2="72"
        strokeWidth="1.4"
        strokeDasharray="3 2"
      />
      {/* Basket */}
      <line x1="38" y1="72" x2="40" y2="80" strokeWidth="1.2" />
      <line x1="46" y1="72" x2="44" y2="80" strokeWidth="1.2" />
      <rect
        x="38"
        y="80"
        width="8"
        height="7"
        rx="1.5"
        fill="currentColor"
        strokeWidth="1.2"
      />
    </g>
  );
}

// 3. Japan (Nippon Yubin 日本郵便 - Torii & Rising Sun)
function JapanGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Rising Sun */}
      <circle
        cx="50"
        cy="52"
        r="18"
        fill="#ef4444"
        fillOpacity="0.5"
        stroke="#ffffff"
        strokeWidth="1.8"
      />
      {/* Torii Gate Top Curved Beams */}
      <path d="M 20 42 Q 50 36 80 42" strokeWidth="4.2" />
      <path d="M 25 49 L 75 49" strokeWidth="2.8" />
      {/* Torii Columns */}
      <line x1="33" y1="42" x2="31" y2="88" strokeWidth="3.6" />
      <line x1="67" y1="42" x2="69" y2="88" strokeWidth="3.6" />
      <line x1="50" y1="40" x2="50" y2="49" strokeWidth="2.8" />
    </g>
  );
}

// 4. Zakopane / Tatry (Tatrzański Park Narodowy)
function ZakopaneGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="72"
        cy="36"
        r="7.5"
        fill="currentColor"
        fillOpacity="0.4"
        strokeWidth="1.5"
      />
      {/* Alpine Mountain Peaks */}
      <path
        d="M 16 88 L 48 30 L 80 88 Z"
        fill="currentColor"
        fillOpacity="0.25"
        strokeWidth="2.6"
      />
      {/* Snowcap */}
      <path
        d="M 48 30 L 39 48 L 44 45 L 48 50 L 53 44 L 57 48 Z"
        fill="currentColor"
        strokeWidth="0"
      />
      {/* Secondary Peak */}
      <path d="M 52 88 L 74 48 L 86 88" strokeWidth="2.2" />
      <line
        x1="48"
        y1="30"
        x2="50"
        y2="88"
        strokeWidth="1.6"
        strokeDasharray="3 3"
      />
    </g>
  );
}

// 5. Bieszczady (Bieszczadzki Park Narodowy)
function BieszczadyGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M 16 75 Q 40 48 65 66 T 88 60" strokeWidth="2.4" />
      <path d="M 16 86 Q 50 64 88 82" strokeWidth="2.2" />
      <g transform="translate(26, 44)">
        <polygon
          points="12,0 4,14 8,14 2,24 7,24 0,36 24,36 17,24 22,24 16,14 20,14"
          fill="currentColor"
          strokeWidth="0"
        />
        <rect
          x="10"
          y="36"
          width="4"
          height="6"
          fill="currentColor"
          strokeWidth="0"
        />
      </g>
      <g transform="translate(56, 50) scale(0.75)">
        <polygon
          points="12,0 4,14 8,14 2,24 7,24 0,36 24,36 17,24 22,24 16,14 20,14"
          fill="currentColor"
          strokeWidth="0"
        />
        <rect
          x="10"
          y="36"
          width="4"
          height="6"
          fill="currentColor"
          strokeWidth="0"
        />
      </g>
    </g>
  );
}

// 6. Łeba (Słowiński Park Narodowy - Wydmy)
function LebaGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="34"
        cy="38"
        r="10"
        fill="currentColor"
        fillOpacity="0.4"
        strokeWidth="1.8"
      />
      <path d="M 16 72 Q 45 44 86 66" strokeWidth="2.8" />
      <path d="M 16 86 Q 55 62 86 84" strokeWidth="2.4" />
      <path d="M 28 50 Q 50 44 68 51" strokeWidth="1.6" strokeDasharray="3 3" />
    </g>
  );
}

// 7. Ustka (Latarnia Morska Ustka)
function UstkaGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Light Rays */}
      <polygon
        points="50,30 16,22 20,40"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="0"
      />
      <polygon
        points="50,30 84,22 80,40"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="0"
      />
      {/* Lighthouse Tower */}
      <polygon
        points="45,34 42,80 58,80 55,34"
        fill="currentColor"
        fillOpacity="0.25"
        strokeWidth="2.4"
      />
      <rect
        x="44"
        y="26"
        width="12"
        height="8"
        rx="2"
        fill="currentColor"
        strokeWidth="1.8"
      />
      <polygon
        points="50,18 43,26 57,26"
        fill="currentColor"
        strokeWidth="1.4"
      />
      <line x1="43" y1="48" x2="57" y2="48" strokeWidth="1.8" />
      <line x1="42" y1="64" x2="58" y2="64" strokeWidth="1.8" />
      <path d="M 18 86 Q 34 80 50 86 T 82 86" strokeWidth="2.4" />
    </g>
  );
}

// 8. Rewa (Zatoka Pucka / Windsurfing)
function RewaGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M 50 20 Q 72 28 78 46 Q 60 50 50 38 Q 40 50 22 46 Q 28 28 50 20 Z"
        fill="currentColor"
        fillOpacity="0.4"
        strokeWidth="2"
      />
      <line
        x1="50"
        y1="38"
        x2="50"
        y2="68"
        strokeWidth="1.2"
        strokeDasharray="3 2"
      />
      <ellipse
        cx="50"
        cy="74"
        rx="14"
        ry="3.5"
        fill="currentColor"
        strokeWidth="1.4"
      />
      <path d="M 18 86 Q 34 80 50 86 T 82 86" strokeWidth="2.4" />
    </g>
  );
}

// 9. Chłopy (Przystań Rybacka Chłopy)
function ChlopiGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M 22 68 Q 30 84 50 84 Q 70 84 78 68 L 84 58 L 16 58 Z"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="2.4"
      />
      <line x1="50" y1="24" x2="50" y2="58" strokeWidth="2.6" />
      <polygon
        points="50,28 72,52 50,52"
        fill="currentColor"
        fillOpacity="0.45"
        strokeWidth="1.6"
      />
      <line x1="50" y1="26" x2="26" y2="58" strokeWidth="1.6" />
      <path d="M 16 88 Q 33 82 50 88 T 84 88" strokeWidth="2.2" />
    </g>
  );
}

// 10. Gdańsk (Żuraw Gdański / Poczta Polska)
function GdanskGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Historic Crane */}
      <path
        d="M 32 88 L 32 46 L 42 39 L 42 24 L 58 24 L 58 39 L 68 46 L 68 88 Z"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="2.4"
      />
      <polygon
        points="40,39 20,49 40,55"
        fill="currentColor"
        strokeWidth="1.4"
      />
      <polygon
        points="60,39 80,49 60,55"
        fill="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M 44 88 L 44 68 Q 50 62 56 68 L 56 88"
        fill="#000000"
        fillOpacity="0.35"
        strokeWidth="1.6"
      />
      <line x1="22" y1="92" x2="78" y2="92" strokeWidth="2" />
    </g>
  );
}

// 11. Baltic Sail (Tall Ship Galleon)
function BalticSailGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M 18 68 Q 28 86 50 86 Q 72 86 82 68 L 86 58 L 14 58 Z"
        fill="currentColor"
        fillOpacity="0.3"
        strokeWidth="2.4"
      />
      <line x1="38" y1="22" x2="38" y2="58" strokeWidth="2.5" />
      <line x1="62" y1="26" x2="62" y2="58" strokeWidth="2.5" />
      <path
        d="M 28 28 Q 38 24 48 28 L 48 40 Q 38 44 28 40 Z"
        fill="currentColor"
        fillOpacity="0.6"
        strokeWidth="1.5"
      />
      <path
        d="M 26 42 Q 38 38 50 42 L 50 56 Q 38 60 26 56 Z"
        fill="currentColor"
        fillOpacity="0.6"
        strokeWidth="1.5"
      />
      <path
        d="M 54 32 Q 62 28 70 32 L 70 44 Q 62 48 54 44 Z"
        fill="currentColor"
        fillOpacity="0.6"
        strokeWidth="1.5"
      />
      <path
        d="M 52 46 Q 62 42 72 46 L 72 56 Q 62 60 52 56 Z"
        fill="currentColor"
        fillOpacity="0.6"
        strokeWidth="1.5"
      />
    </g>
  );
}

// 12. Airplane / General Travel
function AirplaneGraphic() {
  return (
    <g
      className="text-white"
      stroke="currentColor"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="50"
        cy="56"
        r="28"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        strokeOpacity="0.5"
      />
      <ellipse
        cx="50"
        cy="56"
        rx="13"
        ry="28"
        strokeWidth="1.2"
        strokeOpacity="0.4"
      />
      <g transform="translate(50, 56) rotate(-35) translate(-22, -22)">
        <path
          d="M 22 4 L 26 17 L 42 24 L 42 29 L 26 25 L 25 36 L 31 40 L 31 44 L 22 41 L 13 44 L 13 40 L 19 36 L 18 25 L 2 29 L 2 24 L 18 17 Z"
          fill="currentColor"
          strokeWidth="1.8"
        />
      </g>
    </g>
  );
}

// --- SPECIAL DESTINATION REAL-LIFE USED STAMPS ---

export const SPECIAL_DESTINATIONS: Record<string, StampDefinition> = {
  berlin: {
    name: "BERLIN",
    countryHeader: "DEUTSCHE POST",
    denomination: "60 Pf",
    postmarkCity: "BERLIN 12",
    postmarkDate: "08.08.22",
    bgHex: "#1e3a8a", // Prussian Blue
    accentHex: "#dbeafe",
    imageUrl: "/gfx/berlin_stamp.webp",
    renderGraphic: BerlinGraphic,
  },
  germany: {
    name: "BERLIN",
    countryHeader: "DEUTSCHE POST",
    denomination: "60 Pf",
    postmarkCity: "BERLIN 12",
    postmarkDate: "08.08.22",
    bgHex: "#1e3a8a",
    accentHex: "#dbeafe",
    imageUrl: "/gfx/berlin_stamp.webp",
    renderGraphic: BerlinGraphic,
  },
  turkey: {
    name: "TÜRKİYE",
    countryHeader: "TÜRKİYE POSTALARI",
    denomination: "150 K",
    postmarkCity: "ISTANBUL PTT",
    postmarkDate: "28.09.23",
    bgHex: "#991b1b", // Anatolian Crimson
    accentHex: "#fee2e2",
    imageUrl: "/gfx/turkey_stamp.webp",
    renderGraphic: TurkeyGraphic,
  },
  turcja: {
    name: "TÜRKİYE",
    countryHeader: "TÜRKİYE POSTALARI",
    denomination: "150 K",
    postmarkCity: "ISTANBUL PTT",
    postmarkDate: "28.09.23",
    bgHex: "#991b1b",
    accentHex: "#fee2e2",
    imageUrl: "/gfx/turkey_stamp.webp",
    renderGraphic: TurkeyGraphic,
  },
  istanbul: {
    name: "TÜRKİYE",
    countryHeader: "TÜRKİYE POSTALARI",
    denomination: "150 K",
    postmarkCity: "ISTANBUL PTT",
    postmarkDate: "28.09.23",
    bgHex: "#991b1b",
    accentHex: "#fee2e2",
    imageUrl: "/gfx/turkey_stamp.webp",
    renderGraphic: TurkeyGraphic,
  },
  santorini: {
    name: "SANTORINI",
    countryHeader: "ΕΛΛΗΝΙΚΑ ΤΑΧΥΔΡΟΜΕΙΑ",
    denomination: "€2,50",
    postmarkCity: "SANTORINI",
    postmarkDate: "14.09.24",
    bgHex: "#0284c7",
    accentHex: "#e0f2fe",
    imageUrl: "/gfx/santorini_stamp.webp",
  },
  greece: {
    name: "SANTORINI",
    countryHeader: "ΕΛΛΗΝΙΚΑ ΤΑΧΥΔΡΟΜΕΙΑ",
    denomination: "€2,50",
    postmarkCity: "SANTORINI",
    postmarkDate: "14.09.24",
    bgHex: "#0284c7",
    accentHex: "#e0f2fe",
    imageUrl: "/gfx/santorini_stamp.webp",
  },
  grecja: {
    name: "SANTORINI",
    countryHeader: "ΕΛΛΗΝΙΚΑ ΤΑΧΥΔΡΟΜΕΙΑ",
    denomination: "€2,50",
    postmarkCity: "SANTORINI",
    postmarkDate: "14.09.24",
    bgHex: "#0284c7",
    accentHex: "#e0f2fe",
    imageUrl: "/gfx/santorini_stamp.webp",
  },
  japan: {
    name: "JAPAN",
    countryHeader: "日本郵便 NIPPON",
    denomination: "¥84",
    postmarkCity: "TOKYO CENTRAL",
    postmarkDate: "26.07.25",
    bgHex: "#c2410c", // Torii Vermilion
    accentHex: "#ffedd5",
    renderGraphic: JapanGraphic,
  },
  japon: {
    name: "JAPAN",
    countryHeader: "日本郵便 NIPPON",
    denomination: "¥84",
    postmarkCity: "TOKYO CENTRAL",
    postmarkDate: "26.07.25",
    bgHex: "#c2410c",
    accentHex: "#ffedd5",
    renderGraphic: JapanGraphic,
  },
  matsuri: {
    name: "JAPAN",
    countryHeader: "日本郵便 NIPPON",
    denomination: "¥84",
    postmarkCity: "KYOTO POST",
    postmarkDate: "26.07.25",
    bgHex: "#c2410c",
    accentHex: "#ffedd5",
    renderGraphic: JapanGraphic,
  },
  zakopane: {
    name: "TATRY",
    countryHeader: "POCZTA POLSKA",
    denomination: "4,50 zł",
    postmarkCity: "ZAKOPANE 1",
    postmarkDate: "15.04.24",
    bgHex: "#0f172a", // Deep Alpine Slate
    accentHex: "#f1f5f9",
    renderGraphic: ZakopaneGraphic,
  },
  tatry: {
    name: "TATRY",
    countryHeader: "POCZTA POLSKA",
    denomination: "4,50 zł",
    postmarkCity: "ZAKOPANE 1",
    postmarkDate: "15.04.24",
    bgHex: "#0f172a",
    accentHex: "#f1f5f9",
    renderGraphic: ZakopaneGraphic,
  },
  bieszczady: {
    name: "BIESZCZADY",
    countryHeader: "POCZTA POLSKA",
    denomination: "3,00 zł",
    postmarkCity: "USTRZYKI G.",
    postmarkDate: "09.10.25",
    bgHex: "#14532d", // Wild Spruce
    accentHex: "#dcfce7",
    renderGraphic: BieszczadyGraphic,
  },
  leba: {
    name: "ŁEBA",
    countryHeader: "POCZTA POLSKA",
    denomination: "2,80 zł",
    postmarkCity: "ŁEBA PORT",
    postmarkDate: "01.05.21",
    bgHex: "#b45309", // Dune Ochre
    accentHex: "#fef3c7",
    renderGraphic: LebaGraphic,
  },
  wydmy: {
    name: "WYDMY",
    countryHeader: "POCZTA POLSKA",
    denomination: "2,80 zł",
    postmarkCity: "ŁEBA SŁOWIŃSKI",
    postmarkDate: "01.05.21",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    renderGraphic: LebaGraphic,
  },
  ustka: {
    name: "USTKA",
    countryHeader: "POCZTA POLSKA",
    denomination: "2,50 zł",
    postmarkCity: "USTKA 1",
    postmarkDate: "18.07.25",
    bgHex: "#0369a1", // Maritime Navy
    accentHex: "#e0f2fe",
    renderGraphic: UstkaGraphic,
  },
  rewa: {
    name: "REWA",
    countryHeader: "POCZTA POLSKA",
    denomination: "2,70 zł",
    postmarkCity: "REWA CYPL",
    postmarkDate: "09.04.24",
    bgHex: "#0284c7", // Coastal Azure
    accentHex: "#e0f2fe",
    renderGraphic: RewaGraphic,
  },
  chlopi: {
    name: "CHŁOPY",
    countryHeader: "POCZTA POLSKA",
    denomination: "2,20 zł",
    postmarkCity: "CHŁOPY PRZYST.",
    postmarkDate: "24.02.24",
    bgHex: "#1e40af", // Baltic Deep Blue
    accentHex: "#dbeafe",
    renderGraphic: ChlopiGraphic,
  },
  gdansk: {
    name: "GDAŃSK",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "28.08.22",
    bgHex: "#78350f", // Amber Port
    accentHex: "#fef3c7",
    imageUrl: "/gfx/Gdansk_Stamp.webp",
    renderGraphic: GdanskGraphic,
  },
  olowianka: {
    name: "GDAŃSK",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "28.08.22",
    bgHex: "#78350f",
    accentHex: "#fef3c7",
    imageUrl: "/gfx/Gdansk_Stamp.webp",
    renderGraphic: GdanskGraphic,
  },
  gdynia: {
    name: "GDYNIA",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "GDYNIA 1",
    postmarkDate: "15.06.23",
    bgHex: "#0369a1",
    accentHex: "#e0f2fe",
    imageUrl: "/gfx/Gdynia_Stamp.webp",
    renderGraphic: BalticSailGraphic,
  },
  sopot: {
    name: "SOPOT",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "SOPOT MOLO",
    postmarkDate: "10.07.24",
    bgHex: "#0f766e",
    accentHex: "#ccfbf1",
    imageUrl: "/gfx/Sopot_Stamp.webp",
    renderGraphic: UstkaGraphic,
  },
  balticsail: {
    name: "GDYNIA",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "GDYNIA 1",
    postmarkDate: "28.08.22",
    bgHex: "#172554", // Nautical Navy
    accentHex: "#dbeafe",
    imageUrl: "/gfx/Gdynia_Stamp.webp",
    renderGraphic: BalticSailGraphic,
  },
  jarmark: {
    name: "GDAŃSK",
    countryHeader: "POLSKA",
    denomination: "4 zł",
    postmarkCity: "GDAŃSK STARE M.",
    postmarkDate: "13.08.21",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    imageUrl: "/gfx/Gdansk_Stamp.webp",
    renderGraphic: GdanskGraphic,
  },
};

// --- GENERAL CATEGORY STAMPS ---

export const CATEGORY_STAMPS: Record<string, StampDefinition> = {
  travel: {
    name: "TRAVEL",
    countryHeader: "AIR MAIL",
    denomination: "PAR AVION",
    postmarkCity: "AIR TRANSIT",
    postmarkDate: "2026",
    bgHex: "#0284c7", // Sky Azure
    accentHex: "#e0f2fe",
    renderGraphic: AirplaneGraphic,
  },
  street: {
    name: "STREET",
    bgHex: "#18181b", // Sumi Black
    accentHex: "#f4f4f5",
    imageUrl: "/gfx/street_stamp.webp",
    Icon: Camera,
  },
  portrait: {
    name: "PORTRAIT",
    bgHex: "#b45309", // Warm Amber
    accentHex: "#fef3c7",
    imageUrl: "/gfx/portraits_stamp.webp",
    Icon: SquareUser,
  },
  session: {
    name: "SESSION",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    imageUrl: "/gfx/portraits_stamp.webp",
    Icon: SquareUser,
  },
  "portrait-session": {
    name: "PORTRAIT",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    imageUrl: "/gfx/portraits_stamp.webp",
    Icon: SquareUser,
  },
  "studio-session": {
    name: "STUDIO",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    imageUrl: "/gfx/portraits_stamp.webp",
    Icon: SquareUser,
  },
  event: {
    name: "EVENT",
    bgHex: "#c2410c", // Golden Vermilion
    accentHex: "#ffedd5",
    imageUrl: "/gfx/event_stamp.webp",
    Icon: Tickets,
  },
  "social-event": {
    name: "EVENT",
    bgHex: "#c2410c",
    accentHex: "#ffedd5",
    imageUrl: "/gfx/event_stamp.webp",
    Icon: Tickets,
  },
  party: {
    name: "PARTY",
    bgHex: "#a21caf", // Fuchsia
    accentHex: "#fae8ff",
    imageUrl: "/gfx/event_stamp.webp",
    Icon: PartyPopper,
  },
  festival: {
    name: "FESTIVAL",
    bgHex: "#a21caf",
    accentHex: "#fae8ff",
    imageUrl: "/gfx/event_stamp.webp",
    Icon: PartyPopper,
  },
  wedding: {
    name: "WEDDING",
    bgHex: "#be123c", // Sakura Rose
    accentHex: "#ffe4e6",
    imageUrl: "/gfx/wedding_stamp.webp",
    Icon: Heart,
  },
  birthday: {
    name: "BIRTHDAY",
    bgHex: "#be185d", // Birthday Berry
    accentHex: "#fce7f3",
    imageUrl: "/gfx/birthday_stamp2.webp",
    Icon: Cake,
  },
  client: {
    name: "CLIENT",
    bgHex: "#0f766e", // Banker Emerald
    accentHex: "#ccfbf1",
    Icon: BriefcaseBusiness,
  },
  commercial: {
    name: "COMMERCIAL",
    bgHex: "#0f766e",
    accentHex: "#ccfbf1",
    Icon: BriefcaseBusiness,
  },
  landscape: {
    name: "LANDSCAPE",
    bgHex: "#3f6212", // Earth Sage Moss
    accentHex: "#ecfccb",
    renderGraphic: ZakopaneGraphic,
  },
  nature: {
    name: "NATURE",
    bgHex: "#047857", // Forest Matcha
    accentHex: "#d1fae5",
    renderGraphic: BieszczadyGraphic,
  },
  architecture: {
    name: "URBAN",
    bgHex: "#334155", // Blueprint Slate
    accentHex: "#f1f5f9",
    Icon: Building,
  },
  urban: {
    name: "URBAN",
    bgHex: "#334155",
    accentHex: "#f1f5f9",
    Icon: Building,
  },
  cars: {
    name: "SPEED",
    bgHex: "#b91c1c", // Racing Crimson
    accentHex: "#fee2e2",
    Icon: Car,
  },
  vehicle: {
    name: "AUTO",
    bgHex: "#b91c1c",
    accentHex: "#fee2e2",
    Icon: Car,
  },
  "automotive-commercial": {
    name: "AUTO",
    bgHex: "#b91c1c",
    accentHex: "#fee2e2",
    Icon: Car,
  },
  animal: {
    name: "FAUNA",
    bgHex: "#854d0e", // Tawny Ochre
    accentHex: "#fef9c3",
    Icon: PawPrint,
  },
  wildlife: {
    name: "WILDLIFE",
    bgHex: "#854d0e",
    accentHex: "#fef9c3",
    Icon: PawPrint,
  },
  mobile: {
    name: "MOBILE",
    bgHex: "#0e7490", // Radiant Cyan
    accentHex: "#cffafe",
    Icon: Smartphone,
  },
  postcards: {
    name: "POSTCARD",
    countryHeader: "POCZTA POLSKA",
    denomination: "3,20 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "2026",
    bgHex: "#c2410c",
    accentHex: "#ffedd5",
    renderGraphic: AirplaneGraphic,
  },
  postcard: {
    name: "POSTCARD",
    countryHeader: "POCZTA POLSKA",
    denomination: "3,20 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "2026",
    bgHex: "#c2410c",
    accentHex: "#ffedd5",
    renderGraphic: AirplaneGraphic,
  },
  stories: {
    name: "STORY",
    countryHeader: "POCZTA POLSKA",
    denomination: "3,20 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "2026",
    bgHex: "#0284c7",
    accentHex: "#e0f2fe",
    renderGraphic: AirplaneGraphic,
  },
  story: {
    name: "STORY",
    countryHeader: "POCZTA POLSKA",
    denomination: "3,20 zł",
    postmarkCity: "GDAŃSK 1",
    postmarkDate: "2026",
    bgHex: "#0284c7",
    accentHex: "#e0f2fe",
    renderGraphic: AirplaneGraphic,
  },
  editorial: {
    name: "EDITORIAL",
    bgHex: "#3730a3", // Royal Indigo
    accentHex: "#e0e7ff",
    Icon: Feather,
  },
  documentary: {
    name: "DOCS",
    bgHex: "#44403c", // Film Walnut
    accentHex: "#f5f5f4",
    Icon: Film,
  },
  concert: {
    name: "CONCERT",
    bgHex: "#6b21a8", // Electric Violet
    accentHex: "#f3e8ff",
    Icon: Music,
  },
  music: {
    name: "MUSIC",
    bgHex: "#6b21a8",
    accentHex: "#f3e8ff",
    Icon: Music,
  },
  "3d": {
    name: "3D",
    bgHex: "#1d4ed8",
    accentHex: "#dbeafe",
    Icon: Box,
  },
  "ui/ux": {
    name: "UI/UX",
    bgHex: "#4338ca",
    accentHex: "#e0e7ff",
    Icon: MonitorSmartphone,
  },
  branding: {
    name: "BRAND",
    bgHex: "#b45309",
    accentHex: "#fef3c7",
    Icon: BookType,
  },
  design: {
    name: "DESIGN",
    bgHex: "#be123c",
    accentHex: "#ffe4e6",
    Icon: Palette,
  },
};

/**
 * Travel as a plain category stamp, like the others: one icon on one colour, no destination
 * art, country header, value or postmark. Used for travel posts when `drawn` is on.
 */
const TRAVEL_CATEGORY_STAMP: StampDefinition = {
  name: "TRAVEL",
  bgHex: "#0284c7", // Sky Azure
  accentHex: "#e0f2fe",
  Icon: Plane,
};

const DEFAULT_STAMP: StampDefinition = {
  name: "POST",
  countryHeader: "POCZTA POLSKA",
  denomination: "3,20 zł",
  postmarkCity: "GDAŃSK 1",
  postmarkDate: "2026",
  bgHex: "#0284c7",
  accentHex: "#e0f2fe",
  renderGraphic: AirplaneGraphic,
};

/**
 * Match a postcard/post to its best stamp definition:
 * - If category is NOT travel-related (e.g. portrait, street, event, wedding, cars, client, etc.),
 *   it ALWAYS uses its distinct category stamp.
 * - ONLY if category is "travel" (or stories/postcards) does it resolve individual
 *   destination/city/country used stamps (Berlin, Turkey, Tatry, Bieszczady, Leba, Ustka, Gdansk, etc.).
 */
export function resolveStamp(options: {
  category?: string;
  place?: string;
  city?: string;
  title?: string;
  id?: string;
  /** Travel posts get the plain travel category stamp instead of a destination stamp. */
  plainTravel?: boolean;
}): StampDefinition {
  const normCat = (options.category || "").toLowerCase().trim();
  const combined =
    `${options.id || ""} ${options.place || ""} ${options.city || ""} ${options.title || ""}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // strip accents (e.g. gdańsk -> gdansk)

  const isTravelCategory =
    !normCat ||
    normCat === "travel" ||
    normCat === "postcards" ||
    normCat === "postcard" ||
    normCat === "stories" ||
    normCat === "story" ||
    normCat === "trip" ||
    normCat === "journey";

  if (options.plainTravel && isTravelCategory) return TRAVEL_CATEGORY_STAMP;

  // Non-travel category: strictly use the dedicated category stamp (wedding, birthday, portrait, street, event, etc.)
  if (!isTravelCategory && CATEGORY_STAMPS[normCat]) {
    return CATEGORY_STAMPS[normCat];
  }

  // Direct check for the Tricity city stamps (Gdańsk, Gdynia, Sopot)
  if (
    combined.includes("gdansk") ||
    combined.includes("olowianka") ||
    combined.includes("oliwa") ||
    combined.includes("wrzeszcz") ||
    combined.includes("matarnia") ||
    combined.includes("jarmark") ||
    combined.includes("brzezno") ||
    combined.includes("stogi")
  ) {
    return SPECIAL_DESTINATIONS.gdansk;
  }
  if (
    combined.includes("gdynia") ||
    combined.includes("orlowo") ||
    combined.includes("redlowo") ||
    combined.includes("balticsail")
  ) {
    return SPECIAL_DESTINATIONS.gdynia;
  }
  if (
    combined.includes("sopot") ||
    combined.includes("molo")
  ) {
    return SPECIAL_DESTINATIONS.sopot;
  }
  if (
    combined.includes("trojmiasto") ||
    combined.includes("tricity") ||
    combined.includes("tri-city")
  ) {
    return SPECIAL_DESTINATIONS.gdansk;
  }

  // Check special destinations (Berlin, Turkey, Santorini, Zakopane, Tatry, etc.)
  for (const [key, def] of Object.entries(SPECIAL_DESTINATIONS)) {
    const normKey = key.toLowerCase();
    if (combined.includes(normKey)) {
      return def;
    }
  }

  // Non-travel category fallback
  if (CATEGORY_STAMPS[normCat]) {
    return CATEGORY_STAMPS[normCat];
  }

  // Default travel stamp if no specific destination matched
  return CATEGORY_STAMPS.travel || DEFAULT_STAMP;

  return DEFAULT_STAMP;
}

/**
 * Deterministically compute seed-based slight angle and offsets
 */
export function getDeterministicStampTransform(
  seed: string | number = "default",
) {
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const normalized1 = Math.abs(Math.sin(hash) * 10000) % 1;
  const normalized2 = Math.abs(Math.cos(hash) * 10000) % 1;

  // Rotation bounded between -5.5 deg and +5.5 deg
  const rotation = Number(((normalized1 - 0.5) * 11).toFixed(2));
  // Position jitter bounded strictly to +-3px
  const offsetX = Number(((normalized2 - 0.5) * 6).toFixed(1));
  const offsetY = Number(((normalized1 * normalized2 - 0.25) * 6).toFixed(1));

  return { rotation, offsetX, offsetY };
}

interface PostageStampProps {
  category?: string;
  place?: string;
  city?: string;
  title?: string;
  id?: string;
  size?: "sm" | "md" | "lg" | "xl" | "responsive";
  className?: string;
  /**
   * Prefer the drawn stamp (white icon or line art on the stamp's colour) over its image, and
   * give travel posts the plain travel stamp (plane icon) instead of a destination stamp.
   * Stamps that only have an image still show it.
   */
  drawn?: boolean;
}

export function PostageStamp({
  category = "",
  place = "",
  city = "",
  title = "",
  id = "",
  size = "md",
  className = "",
  drawn = false,
}: PostageStampProps) {
  const clipId = useId();
  const stamp = useMemo(() => {
    return resolveStamp({ category, place, city, title, id, plainTravel: drawn });
  }, [category, place, city, title, id, drawn]);

  const isUsedTravelStamp = Boolean(stamp.countryHeader || stamp.postmarkCity);

  // Size definitions matching postcard columns cleanly
  const sizeClasses = useMemo(() => {
    switch (size) {
      case "sm":
        return "w-11 h-[52.8px]";
      case "lg":
        return "w-16 h-[76.8px]";
      case "xl":
        // Only the blog post's postcard front uses xl: about a tenth of the card's width, like a real stamp
        return "w-12 h-[57.6px] sm:w-16 sm:h-[76.8px] md:w-20 md:h-[96px] lg:w-24 lg:h-[115.2px]";
      case "responsive":
        return "w-11 h-[52.8px] md:w-13 md:h-[62.4px]";
      case "md":
      default:
        return "w-13 h-[62.4px]";
    }
  }, [size]);

  const hasDrawing = Boolean(stamp.renderGraphic || stamp.Icon);
  if (stamp.imageUrl && !(drawn && hasDrawing)) {
    return (
      <div
        className={`relative select-none pointer-events-none ${sizeClasses} ${className}`}
        style={{
          filter:
            "drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.45)) drop-shadow(0 1.5px 3px rgba(0, 0, 0, 0.25))",
        }}
      >
        <img
          src={stamp.imageUrl}
          alt={stamp.name}
          className="w-full h-full object-contain pointer-events-none select-none"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative select-none pointer-events-none ${sizeClasses} ${className}`}
      style={{
        filter:
          "drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.35)) drop-shadow(0 1.5px 3px rgba(0, 0, 0, 0.2))",
      }}
    >
      <svg
        viewBox="0 0 100 120"
        className="w-full h-full overflow-visible transition-transform duration-300 ease-out"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={STAMP_PERFORATED_PATH} />
          </clipPath>
          <linearGradient
            id={`stampGrad-${stamp.name.replace(/\s+/g, "_")}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={stamp.bgHex} stopOpacity="1" />
            <stop offset="100%" stopColor={stamp.bgHex} stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Outer perforated stamp body */}
        <path
          d={STAMP_PERFORATED_PATH}
          fill="hsla(0, 0%, 90%, 1)"
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="1"
        />

            {/* Adapted Vintage Stamp Security Paper Texture */}
            <foreignObject
              x="0"
              y="0"
              width="100"
              height="120"
              clipPath={`url(#${clipId})`}
              className="pointer-events-none select-none"
            >
              <div className="w-full h-full overflow-hidden">
                <AdaptedPaperTexture
                  variant="stamp"
                  className="w-full h-full mix-blend-multiply opacity-50"
                />
              </div>
            </foreignObject>

            {/* Dual inner vintage border rules */}
            <rect
              x="7.5"
              y="7.5"
              width="85"
              height="105"
              rx="1"
              fill={`url(#stampGrad-${stamp.name.replace(/\s+/g, "_")})`}
              stroke="rgba(255, 255, 255, 0.75)"
              strokeWidth="1.2"
            />
            <rect
              x="10.5"
              y="10.5"
              width="79"
              height="99"
              rx="0.5"
              fill="none"
              stroke="rgba(255, 255, 255, 0.35)"
              strokeWidth="0.6"
              strokeDasharray="2.5 1.8"
            />

            {/* Authentic Postal Country / Authority Header if used travel stamp */}
            {stamp.countryHeader && (
              <text
                x="50"
                y="17.5"
                textAnchor="middle"
                fill="rgba(255, 255, 255, 0.95)"
                fontSize="5.2"
                fontWeight="800"
                letterSpacing="0.9"
                fontFamily="Georgia, serif, system-ui"
              >
                {stamp.countryHeader}
              </text>
            )}

            {/* Authentic Currency / Denomination in Bottom Corner */}
            {stamp.denomination && (
              <g>
                <rect
                  x="13"
                  y="97"
                  width="26"
                  height="10"
                  rx="1.5"
                  fill="rgba(0, 0, 0, 0.3)"
                  stroke="rgba(255, 255, 255, 0.3)"
                  strokeWidth="0.5"
                />
                <text
                  x="26"
                  y="104.5"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="5"
                  fontWeight="800"
                  fontFamily="Georgia, serif, system-ui"
                >
                  {stamp.denomination}
                </text>
              </g>
            )}

            {/* Location Name Badge in Bottom Right Corner if used travel stamp */}
            {stamp.countryHeader && (
              <text
                x="85"
                y="104.5"
                textAnchor="end"
                fill="rgba(255, 255, 255, 0.85)"
                fontSize="4.8"
                fontWeight="700"
                letterSpacing="0.8"
                fontFamily="system-ui, sans-serif"
              >
                {stamp.name}
              </text>
            )}

            {/* Center Vector Artwork / Graphic */}
            {stamp.renderGraphic ? (
              <g transform={stamp.countryHeader ? "translate(0, 2)" : ""}>
                {stamp.renderGraphic()}
              </g>
            ) : stamp.Icon ? (
              <foreignObject x="16" y="16" width="68" height="88">
                <div className="flex justify-center items-center w-full h-full text-white">
                  <stamp.Icon
                    size={46}
                    strokeWidth={2.1}
                    className="drop-shadow-sm"
                  />
                </div>
              </foreignObject>
            ) : null}

        {/* Authentic Used Stamp Postal Cancellation Rubber Postmark */}
        {isUsedTravelStamp && (
          <CancellationPostmark
            city={stamp.postmarkCity || stamp.name}
            date={stamp.postmarkDate || "24.08.22"}
          />
        )}
      </svg>
    </div>
  );
}
