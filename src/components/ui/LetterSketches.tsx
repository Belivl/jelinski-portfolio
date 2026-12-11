export function SopotPierSketch({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 280 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto text-neutral-700/80"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Seagulls in sky */}
        <path d="M42 22 Q48 18 54 22 Q60 18 66 22" strokeWidth="1.1" fill="none" />
        <path d="M78 14 Q83 11 88 14 Q93 11 98 14" strokeWidth="0.9" fill="none" />
        <path d="M125 19 Q129 16 133 19 Q137 16 141 19" strokeWidth="0.8" fill="none" />

        {/* Historic Sopot Grand Hotel / Kurhaus Lighthouse & Pavilion Architecture */}
        {/* Main Central Tower */}
        <path d="M205 15 L205 70" strokeWidth="1.2" />
        <path d="M211 15 L211 70" strokeWidth="1.2" />
        <path d="M204 15 L208 6 L212 15 Z" strokeWidth="1.2" fill="none" />
        <line x1="208" y1="6" x2="208" y2="2" strokeWidth="1.3" />
        {/* Tower clock & windows */}
        <circle cx="208" cy="24" r="2.5" strokeWidth="0.8" fill="none" />
        <line x1="206" y1="32" x2="210" y2="32" strokeWidth="0.9" />
        <line x1="206" y1="40" x2="210" y2="40" strokeWidth="0.9" />
        <line x1="206" y1="48" x2="210" y2="48" strokeWidth="0.9" />

        {/* Building facades and roofs */}
        <path d="M192 38 L205 38 L205 70 L192 70 Z" strokeWidth="1.1" />
        <path d="M192 38 L198 30 L205 38" strokeWidth="1.1" />
        <path d="M195 44 H201 V50 H195 Z" strokeWidth="0.75" />
        <path d="M195 54 H201 V60 H195 Z" strokeWidth="0.75" />

        {/* Right wing / Balustrades */}
        <path d="M211 38 L235 38 L235 70 L211 70" strokeWidth="1.1" />
        <path d="M211 38 L223 31 L235 38" strokeWidth="1.1" />
        <path d="M215 44 H221 V50 H215 Z" strokeWidth="0.75" />
        <path d="M225 44 H231 V50 H225 Z" strokeWidth="0.75" />
        <path d="M215 54 H221 V60 H215 Z" strokeWidth="0.75" />
        <path d="M225 54 H231 V60 H225 Z" strokeWidth="0.75" />

        {/* Grand resort side pavilion & portico */}
        <path d="M174 48 L192 48 L192 70 L174 70 Z" strokeWidth="1.0" />
        <path d="M174 48 L183 42 L192 48" strokeWidth="1.0" />
        <line x1="178" y1="52" x2="181" y2="52" strokeWidth="0.8" />
        <line x1="185" y1="52" x2="188" y2="52" strokeWidth="0.8" />
        <line x1="178" y1="60" x2="181" y2="60" strokeWidth="0.8" />
        <line x1="185" y1="60" x2="188" y2="60" strokeWidth="0.8" />

        {/* Far right pavilions */}
        <path d="M235 48 L252 48 L252 70 L235 70" strokeWidth="0.9" />
        <path d="M235 48 L244 43 L252 48" strokeWidth="0.9" />

        {/* Sopot Molo Boardwalk Deck Extending Left into the Sea */}
        <line x1="10" y1="70" x2="258" y2="70" strokeWidth="1.6" />
        <line x1="12" y1="73" x2="258" y2="73" strokeWidth="0.9" />

        {/* Wooden Pilings / Posts supporting the pier */}
        <line x1="28" y1="73" x2="28" y2="83" strokeWidth="1.2" />
        <line x1="50" y1="73" x2="50" y2="84" strokeWidth="1.2" />
        <line x1="72" y1="73" x2="72" y2="84" strokeWidth="1.2" />
        <line x1="94" y1="73" x2="94" y2="85" strokeWidth="1.2" />
        <line x1="116" y1="73" x2="116" y2="85" strokeWidth="1.2" />
        <line x1="138" y1="73" x2="138" y2="85" strokeWidth="1.2" />
        <line x1="160" y1="73" x2="160" y2="85" strokeWidth="1.2" />
        <line x1="182" y1="73" x2="182" y2="85" strokeWidth="1.2" />
        <line x1="204" y1="73" x2="204" y2="85" strokeWidth="1.2" />
        <line x1="226" y1="73" x2="226" y2="85" strokeWidth="1.2" />
        <line x1="248" y1="73" x2="248" y2="85" strokeWidth="1.2" />

        {/* Cross braces under the pier deck */}
        <line x1="50" y1="74" x2="72" y2="83" strokeWidth="0.65" strokeDasharray="1.5 1.5" />
        <line x1="94" y1="74" x2="116" y2="83" strokeWidth="0.65" strokeDasharray="1.5 1.5" />
        <line x1="138" y1="74" x2="160" y2="83" strokeWidth="0.65" strokeDasharray="1.5 1.5" />

        {/* Sea horizon & gentle water ripples */}
        <line x1="5" y1="77" x2="170" y2="77" strokeWidth="0.7" strokeDasharray="14 6 22 8" />
        <line x1="18" y1="81" x2="190" y2="81" strokeWidth="0.6" strokeDasharray="18 10 12 7" />
        <line x1="35" y1="86" x2="240" y2="86" strokeWidth="0.5" strokeDasharray="10 12 25 10" />

        {/* Hand-drawn Calligraphy "Sopot ♡" */}
        <text
          x="196"
          y="102"
          fontFamily="'Caveat', cursive"
          fontSize="26"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          letterSpacing="1"
        >
          Sopot
        </text>
        <path
          d="M246 95 C246 91 251 91 253 93 C255 91 260 91 260 95 C260 99 253 103 253 104 C253 103 246 99 246 95 Z"
          fill="currentColor"
          stroke="none"
          transform="scale(0.85) translate(40, 14)"
        />
      </svg>
    </div>
  );
}

export function GdanskCraneSketch({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 280 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto text-neutral-700/80"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Seagulls in sky */}
        <path d="M35 18 Q40 14 45 18 Q50 14 55 18" strokeWidth="1.1" fill="none" />
        <path d="M72 12 Q77 9 82 12 Q87 9 92 12" strokeWidth="0.9" fill="none" />

        {/* Historic Gdańsk Crane (Brama Żuraw) on Motława Waterfront */}
        {/* Left tower */}
        <path d="M190 28 L190 70 L203 70 L203 28 Z" strokeWidth="1.2" />
        <path d="M189 28 L196.5 20 L204 28" strokeWidth="1.2" />
        {/* Wooden crane hoist mechanism between towers */}
        <path d="M198 18 L220 18 L224 45 L194 45 Z" strokeWidth="1.2" fill="none" />
        <path d="M198 18 L209 9 L220 18" strokeWidth="1.2" />
        <line x1="209" y1="9" x2="209" y2="4" strokeWidth="1.3" />
        <line x1="202" y1="28" x2="216" y2="28" strokeWidth="0.8" />
        <line x1="209" y1="45" x2="209" y2="58" strokeWidth="1.0" />
        {/* Crane hook */}
        <path d="M208 58 Q209 63 206 63" strokeWidth="1.2" fill="none" />

        {/* Right tower */}
        <path d="M215 28 L215 70 L228 70 L228 28 Z" strokeWidth="1.2" />
        <path d="M214 28 L221.5 20 L229 28" strokeWidth="1.2" />

        {/* Adjoining Hanseatic townhouses & facades */}
        <path d="M165 38 L190 38 L190 70 L165 70 Z" strokeWidth="1.0" />
        <path d="M165 38 L177 30 L190 38" strokeWidth="1.0" />
        <path d="M228 42 L254 42 L254 70 L228 70 Z" strokeWidth="1.0" />
        <path d="M228 42 L241 34 L254 42" strokeWidth="1.0" />

        {/* Motława waterfront quayside */}
        <line x1="10" y1="70" x2="260" y2="70" strokeWidth="1.6" />
        <line x1="15" y1="74" x2="260" y2="74" strokeWidth="0.9" />

        {/* Waterfront pilings & water reflections */}
        <line x1="30" y1="74" x2="30" y2="82" strokeWidth="1.1" />
        <line x1="65" y1="74" x2="65" y2="82" strokeWidth="1.1" />
        <line x1="100" y1="74" x2="100" y2="82" strokeWidth="1.1" />
        <line x1="140" y1="74" x2="140" y2="82" strokeWidth="1.1" />
        <line x1="180" y1="74" x2="180" y2="82" strokeWidth="1.1" />

        <line x1="5" y1="79" x2="160" y2="79" strokeWidth="0.7" strokeDasharray="16 8 20 6" />
        <line x1="25" y1="84" x2="210" y2="84" strokeWidth="0.6" strokeDasharray="20 12 14 6" />

        {/* Calligraphy "Gdańsk ♡" */}
        <text
          x="185"
          y="102"
          fontFamily="'Caveat', cursive"
          fontSize="26"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          letterSpacing="1"
        >
          Gdańsk
        </text>
        <path
          d="M252 95 C252 91 257 91 259 93 C261 91 266 91 266 95 C266 99 259 103 259 104 C259 103 252 99 252 95 Z"
          fill="currentColor"
          stroke="none"
          transform="scale(0.85) translate(46, 14)"
        />
      </svg>
    </div>
  );
}

export function BotanicalSprigWithHeart({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 110 130"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto text-neutral-700/75"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Main stem curving upward */}
        <path d="M22 122 Q52 75 75 22" strokeWidth="1.3" />

        {/* Leaves on left side of stem */}
        <path d="M42 90 Q30 84 25 76 Q34 74 44 86" strokeWidth="1.0" fill="none" />
        <path d="M52 68 Q38 58 32 50 Q43 48 54 64" strokeWidth="1.0" fill="none" />
        <path d="M63 46 Q50 36 46 28 Q56 27 65 42" strokeWidth="1.0" fill="none" />

        {/* Leaves on right side of stem */}
        <path d="M35 102 Q48 98 56 102 Q48 108 36 104" strokeWidth="1.0" fill="none" />
        <path d="M48 80 Q64 74 74 78 Q64 86 50 82" strokeWidth="1.0" fill="none" />
        <path d="M59 58 Q76 50 85 54 Q75 62 61 60" strokeWidth="1.0" fill="none" />
        <path d="M69 36 Q84 26 92 30 Q83 38 71 38" strokeWidth="1.0" fill="none" />

        {/* Terminal tip leaf */}
        <path d="M75 22 Q78 12 80 8 Q83 14 77 24" strokeWidth="1.0" fill="none" />

        {/* Cute floating heart sketch near the tip */}
        <path
          d="M87 18 C87 14 91 14 93 16 C95 14 99 14 99 18 C99 22 93 26 93 27 C93 26 87 22 87 18 Z"
          strokeWidth="1.1"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function VintageCameraDoodle({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 150 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto text-neutral-700/80"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Flash radiation lines */}
        <line x1="28" y1="28" x2="16" y2="24" strokeWidth="1.2" />
        <line x1="26" y1="40" x2="14" y2="40" strokeWidth="1.2" />
        <line x1="30" y1="52" x2="18" y2="58" strokeWidth="1.2" />

        <line x1="122" y1="28" x2="134" y2="24" strokeWidth="1.2" />
        <line x1="124" y1="40" x2="136" y2="40" strokeWidth="1.2" />
        <line x1="120" y1="52" x2="132" y2="58" strokeWidth="1.2" />

        {/* Floating heart above the camera */}
        <path
          d="M71 18 C71 13 76 13 78 16 C80 13 85 13 85 18 C85 23 78 28 78 29 C78 28 71 23 71 18 Z"
          strokeWidth="1.2"
          fill="none"
        />

        {/* Camera top deck prism / flash housing */}
        <path d="M52 42 L56 34 L94 34 L98 42 Z" strokeWidth="1.3" />
        {/* Shutter button */}
        <rect x="42" y="37" width="8" height="5" rx="1.5" strokeWidth="1.1" />
        {/* Winding dial */}
        <rect x="100" y="37" width="8" height="5" rx="1.5" strokeWidth="1.1" />

        {/* Camera body rectangle with rounded corners */}
        <rect x="32" y="42" width="86" height="54" rx="6" strokeWidth="1.4" />

        {/* Viewfinder window */}
        <rect x="40" y="48" width="10" height="7" rx="1.5" strokeWidth="1.1" />

        {/* Analog Camera Lens Rings */}
        <circle cx="75" cy="69" r="21" strokeWidth="1.4" />
        <circle cx="75" cy="69" r="16" strokeWidth="1.0" />
        <circle cx="75" cy="69" r="9" strokeWidth="1.2" />

        {/* Lens reflection glint */}
        <path d="M69 64 A 7 7 0 0 1 76 62" strokeWidth="1.2" />
        <circle cx="72" cy="66" r="1.2" fill="currentColor" />

        {/* Grip texture line on body */}
        <line x1="106" y1="52" x2="106" y2="86" strokeWidth="1.0" strokeDasharray="2 3" />
      </svg>
    </div>
  );
}

export function BotanicalCornerDecor({ className = "" }: { className?: string }) {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      <svg
        viewBox="0 0 150 170"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto text-neutral-700/75"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Long curving stem originating from bottom-right */}
        <path d="M142 165 Q115 110 52 48 Q25 22 14 12" strokeWidth="1.3" />

        {/* Left leaves */}
        <path d="M124 136 Q108 128 100 118 Q112 116 126 130" strokeWidth="1.0" fill="none" />
        <path d="M102 108 Q84 96 78 86 Q90 84 104 102" strokeWidth="1.0" fill="none" />
        <path d="M78 80 Q60 68 54 58 Q66 56 80 74" strokeWidth="1.0" fill="none" />
        <path d="M52 52 Q36 40 30 32 Q42 30 54 46" strokeWidth="1.0" fill="none" />
        <path d="M28 26 Q16 18 10 12 Q20 10 30 22" strokeWidth="1.0" fill="none" />

        {/* Right leaves with small floral buds */}
        <path d="M132 150 Q145 138 148 142 Q144 152 134 154" strokeWidth="0.9" fill="none" />
        <path d="M112 122 Q128 112 136 118 Q126 128 114 126" strokeWidth="1.0" fill="none" />
        {/* Small flower bud */}
        <circle cx="138" cy="116" r="2.2" strokeWidth="0.9" fill="none" />
        <circle cx="138" cy="116" r="0.8" fill="currentColor" />

        <path d="M90 94 Q106 84 114 90 Q104 100 92 98" strokeWidth="1.0" fill="none" />
        {/* Small flower bud */}
        <circle cx="116" cy="88" r="2.2" strokeWidth="0.9" fill="none" />
        <circle cx="116" cy="88" r="0.8" fill="currentColor" />

        <path d="M68 66 Q84 56 90 62 Q82 72 70 70" strokeWidth="1.0" fill="none" />
        <path d="M42 38 Q56 28 62 34 Q54 44 44 42" strokeWidth="1.0" fill="none" />

        {/* Tip bud */}
        <circle cx="12" cy="10" r="1.8" strokeWidth="0.9" fill="none" />
      </svg>
    </div>
  );
}

export function RealSopotPostageStamp({
  date = "14.08.2027",
  city = "SOPOT",
  className = "",
}: {
  date?: string;
  city?: string;
  price?: string;
  className?: string;
}) {
  const norm = (city || "SOPOT").toUpperCase();
  const stampImg = norm.includes("BERLIN")
    ? "/gfx/berlin_stamp.webp"
    : norm.includes("TURK") || norm.includes("ISTAN")
      ? "/gfx/turkey_stamp.webp"
      : norm.includes("SANTO") || norm.includes("GREE")
        ? "/gfx/santorini_stamp.webp"
        : norm.includes("WED") || norm.includes("SLUB")
          ? "/gfx/wedding_stamp.webp"
          : norm.includes("BIRTH") || norm.includes("URODZ")
            ? "/gfx/birthday_stamp2.webp"
            : norm.includes("EVENT")
              ? "/gfx/event_stamp.webp"
              : norm.includes("PORTRAIT")
                ? "/gfx/portraits_stamp.webp"
                : norm.includes("STREET")
                  ? "/gfx/street_stamp.webp"
                  : norm.includes("GDA")
                    ? "/gfx/Gdansk_Stamp.webp"
                    : norm.includes("GDY")
                      ? "/gfx/Gdynia_Stamp.webp"
                      : "/gfx/Sopot_Stamp.webp";

  return (
    <div className={`relative inline-block select-none ${className}`}>
      {/* 1. Authentic Polish City Stamp Artwork from public/gfx */}
      <div className="relative w-28 sm:w-32 h-36 sm:h-40 rounded-sm shadow-[0_4px_16px_rgba(0,0,0,0.22)] rotate-1 overflow-hidden border border-neutral-300/60 bg-[#fbf9f4]">
        <img
          src={stampImg}
          alt={`${city} Postage Stamp`}
          className="w-full h-full object-cover"
        />
        {/* Subtle physical texture overlay */}
        <div className="absolute inset-0 bg-neutral-900/5 mix-blend-multiply pointer-events-none" />
      </div>

      {/* 2. Authentic Circular Postal Cancellation Postmark with Wavy Killer Lines */}
      <div className="absolute -left-12 -top-4 w-28 sm:w-32 h-28 sm:h-32 pointer-events-none select-none text-neutral-800/85 -rotate-12 z-20">
        <svg viewBox="0 0 140 140" className="w-full h-full" fill="none">
          {/* Double concentric circular postmark ring */}
          <circle
            cx="48"
            cy="48"
            r="38"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeDasharray="40 1.5 25 1"
          />
          <circle
            cx="48"
            cy="48"
            r="34"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeOpacity="0.75"
          />

          {/* City text along upper arc */}
          <text
            x="48"
            y="30"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="'Roboto', sans-serif"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="2.5"
          >
            {city.toUpperCase()}
          </text>

          {/* Date stamped in middle */}
          <text
            x="48"
            y="48"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="'Roboto', sans-serif"
            fontSize="8"
            fontWeight="600"
            letterSpacing="0.8"
          >
            {date}
          </text>

          {/* Postal stars / identifier at bottom */}
          <text
            x="48"
            y="64"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="'Roboto', sans-serif"
            fontSize="6.5"
            fontWeight="600"
            letterSpacing="1.5"
          >
            ★ POLSKA ★
          </text>

          {/* Wavy cancellation killer lines that run right over the stamp */}
          <g transform="translate(85, 30)">
            <path
              d="M 0 0 Q 12 -4 24 0 T 48 0 T 72 0"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M 0 7 Q 12 3 24 7 T 48 7 T 72 7"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M 0 14 Q 12 10 24 14 T 48 14 T 72 14"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="none"
            />
            <path
              d="M 0 21 Q 12 17 24 21 T 48 21 T 72 21"
              stroke="currentColor"
              strokeWidth="1.2"
              fill="none"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
