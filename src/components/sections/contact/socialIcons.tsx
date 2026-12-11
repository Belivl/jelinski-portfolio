import { useId } from "react";

/**
 * Full-colour brand marks for the social keys, drawn on a 24×24 grid. They are simplified
 * drawings of each logo; swap in official assets if exact marks are needed.
 */
type IconProps = { className?: string };

const Svg = ({ className, children }: IconProps & { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const FacebookIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <circle cx="12" cy="12" r="12" fill="#0866FF" />
    <path
      fill="#fff"
      d="M13.6 24v-9.2h3.1l.5-3.6h-3.6V8.9c0-1 .3-1.8 1.8-1.8h1.9V3.9c-.3 0-1.5-.1-2.8-.1-2.8 0-4.6 1.7-4.6 4.8v2.6H6.8v3.6h3.1V24z"
    />
  </Svg>
);

export const YoutubeIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="0.5" y="3.5" width="23" height="17" rx="5" fill="#FF0033" />
    <path fill="#fff" d="M9.6 8.2v7.6l6.6-3.8z" />
  </Svg>
);

export const InstagramIcon = ({ className }: IconProps) => {
  const id = useId();
  return (
  <Svg className={className}>
    <defs>
      <radialGradient id={id} cx="0.3" cy="1.05" r="1.25">
        <stop offset="0" stopColor="#FFDD55" />
        <stop offset="0.25" stopColor="#FF8A3D" />
        <stop offset="0.5" stopColor="#E1306C" />
        <stop offset="0.75" stopColor="#C13584" />
        <stop offset="1" stopColor="#5851DB" />
      </radialGradient>
    </defs>
    <rect x="0.5" y="0.5" width="23" height="23" rx="6.5" fill={`url(#${id})`} />
    <rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.8" />
    <circle cx="16.3" cy="7.7" r="1.05" fill="#fff" />
  </Svg>
  );
};

export const LinkedinIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="0.5" y="0.5" width="23" height="23" rx="4.5" fill="#0A66C2" />
    <circle cx="6.6" cy="6.6" r="1.8" fill="#fff" />
    <rect x="5" y="9.6" width="3.2" height="9.4" fill="#fff" />
    <path
      fill="#fff"
      d="M10.4 9.6h3.1v1.3c.5-.8 1.5-1.6 3-1.6 3.1 0 3.7 2 3.7 4.7V19H17v-4.4c0-1.1 0-2.4-1.5-2.4s-1.8 1.2-1.8 2.3V19h-3.3z"
    />
  </Svg>
);

export const MessengerIcon = ({ className }: IconProps) => {
  const id = useId();
  return (
  <Svg className={className}>
    <defs>
      <linearGradient id={id} x1="0.2" y1="1" x2="0.8" y2="0">
        <stop offset="0" stopColor="#0099FF" />
        <stop offset="0.6" stopColor="#A033FF" />
        <stop offset="1" stopColor="#FF5280" />
      </linearGradient>
    </defs>
    <path
      fill={`url(#${id})`}
      d="M12 1C5.9 1 1 5.6 1 11.5c0 3.1 1.3 5.8 3.5 7.6V23l3.4-1.9c1.3.4 2.7.6 4.1.6 6.1 0 11-4.6 11-10.3S18.1 1 12 1z"
    />
    <path fill="#fff" d="m5.6 14.6 3.6-5.7 3.2 2.4 4.9-2.6-3.6 5.7-3.2-2.4z" />
  </Svg>
  );
};

export const WhatsappIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <path fill="#25D366" d="M12 1a11 11 0 0 0-9.5 16.5L1 23l5.7-1.5A11 11 0 1 0 12 1z" />
    <path
      fill="#fff"
      d="M8.6 6.8c.3-.6.6-.6.9-.6h.6c.2 0 .5 0 .7.5l.9 2.2c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.4 0 .6.4.7 1 1.4 1.6 1.9.7.6 1.3.9 1.8 1.1.2.1.4.1.5-.1l.8-.9c.2-.2.4-.2.6-.1l2.1 1c.3.1.4.3.4.5 0 .5-.2 1.3-.7 1.7-.6.5-1.4.8-2.2.8-1 0-3-.6-4.8-2.3-2.1-1.9-3-3.9-3.2-4.8-.2-1.1.1-2.3.6-2.8z"
    />
  </Svg>
);

export const BehanceIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="0.5" y="0.5" width="23" height="23" rx="4.5" fill="#1769FF" />
    <text x="12" y="16.2" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="Arial, sans-serif">
      Bē
    </text>
  </Svg>
);

const TIKTOK_NOTE =
  "M13.6 4h2.6c.2 1.7 1.4 3 3.1 3.2v2.7c-1.1 0-2.2-.3-3.1-.9v5.6c0 2.9-2.3 5.2-5.2 5.2s-5.2-2.3-5.2-5.2 2.3-5.2 5.2-5.2l.8.1v2.7l-.8-.1c-1.4 0-2.5 1.1-2.5 2.5S9.6 17 11 17s2.6-1.1 2.6-2.5z";
export const TiktokIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="0.5" y="0.5" width="23" height="23" rx="5" fill="#000" />
    <path fill="#25F4EE" d={TIKTOK_NOTE} transform="translate(-0.6 -0.5)" />
    <path fill="#FE2C55" d={TIKTOK_NOTE} transform="translate(0.6 0.5)" />
    <path fill="#fff" d={TIKTOK_NOTE} />
  </Svg>
);

export const TwitterIcon = ({ className }: IconProps) => (
  <Svg className={className}>
    <rect x="0.5" y="0.5" width="23" height="23" rx="5" fill="#000" />
    <path fill="#fff" d="M5.5 5.5h3.6l3.2 4.4 3.8-4.4h1.9l-4.8 5.6 5.3 7.4h-3.6l-3.4-4.8-4.2 4.8H5.4l5.2-6z" />
  </Svg>
);
