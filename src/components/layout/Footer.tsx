import { useLanguage } from "@/lib/LanguageContext";
import { track } from "@/lib/analytics";
import { siteConfig } from "@/config/site";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LanguageKeyToggle } from "@/components/ui/LanguageKeyToggle";
import { ThemeKeyToggle } from "@/components/ui/ThemeKeyToggle";

export function Footer() {
  const { t, language, setLanguage } = useLanguage();

  const instagramSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6 sm:size-5"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );

  const socialLinks = [
    {
      id: "instagram-photo",
      name: t.contact.social.instagramPhoto,
      handle: siteConfig.socialName.instagram,
      href: siteConfig.social.instagram,
      enabled: siteConfig.socialEnabled.instagram,
      icon: instagramSvg,
    },
    // The design Instagram only lives on the contact page: two identical icons here read as a duplicate
    {
      id: "linkedin",
      name: t.contact.social.linkedin,
      handle: siteConfig.socialName.linkedin,
      href: siteConfig.social.linkedin,
      enabled: siteConfig.socialEnabled.linkedin,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      ),
    },
    {
      id: "youtube",
      name: t.contact.social.youtube,
      handle: siteConfig.socialName.youtube,
      href: siteConfig.social.youtube,
      enabled: siteConfig.socialEnabled.youtube,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      ),
    },
    {
      id: "facebook",
      name: t.contact.social.facebook,
      handle: siteConfig.socialName.facebook,
      href: siteConfig.social.facebook,
      enabled: siteConfig.socialEnabled.facebook,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      id: "messenger",
      name: t.contact.social.messenger,
      handle: siteConfig.socialName.messenger,
      href: siteConfig.social.messenger,
      enabled: siteConfig.socialEnabled.messenger,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M12 2C6.477 2 2 6.145 2 11.258c0 2.91 1.455 5.518 3.735 7.218V22l3.39-1.86c.91.252 1.878.388 2.875.388 5.523 0 10-4.145 10-9.258S17.523 2 12 2z" />
          <path d="m8 13.5 3-3.5 2.5 2.5 4.5-3.5-3 3.5-2.5-2.5L8 13.5z" />
        </svg>
      ),
    },
    {
      id: "behance",
      name: t.contact.social.behance,
      handle: siteConfig.socialName.behance,
      href: siteConfig.social.behance,
      enabled: siteConfig.socialEnabled.behance,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M3 8h5a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1-2.5 2.5H3V8z" />
          <path d="M3 13h5.5a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1-2.5 2.5H3V13z" />
          <path d="M14 7h6" />
          <path d="M14 14a3.5 3.5 0 1 0 7 0c0-2-1.5-3.5-3.5-3.5S14 12 14 14z" />
          <path d="M14 14h7" />
        </svg>
      ),
    },
    {
      id: "tiktok",
      name: t.contact.social.tiktok,
      handle: siteConfig.socialName.tiktok,
      href: siteConfig.social.tiktok,
      enabled: siteConfig.socialEnabled.tiktok,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      ),
    },
    {
      id: "twitter",
      name: t.contact.social.twitter,
      handle: siteConfig.socialName.twitter,
      href: siteConfig.social.twitter,
      enabled: siteConfig.socialEnabled.twitter,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6 sm:size-5"
        >
          <path d="M4 4l11.733 16h4.267l-11.733-16z" />
          <path d="M4 20l6.768-6.768m2.464-2.464L20 4" />
        </svg>
      ),
    },
  ];

  const activeSocialLinks = socialLinks.filter((link) => link.enabled);

  return (
    <footer className="bg-background border-t border-border py-6 sm:py-2 text-muted-foreground relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10 flex md:flex-row md:gap-0 gap-6 flex-col-reverse justify-between items-center ">
        <div className="flex flex-col md:flex-row justify-between items-center text-xs uppercase font-semibold">
          <p className="divide-neutral-800 divide-x flex">
            <span className="pr-2">
              {" "}
              &copy; {siteConfig.legal.copyrightYear}
            </span>
            <span className="pl-2">{t.footer.rights}</span>
          </p>
          <div className="flex gap-6  opacity-0">
            <a
              href={siteConfig.legal.privacyPolicyUrl}
              className="hover:text-foreground"
            >
              {t.footer.privacy}
            </a>
            <a
              href={siteConfig.legal.termsOfServiceUrl}
              className="hover:text-foreground"
            >
              {t.footer.terms}
            </a>
          </div>
        </div>
        <div className="flex w-full flex-col items-center gap-5 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-center sm:gap-6">
          {/* Mobile: icons spread across the full width with 44px tap targets */}
          <div className="flex w-full flex-wrap items-center justify-between gap-1 sm:w-auto sm:justify-center sm:gap-4">
            {activeSocialLinks.map((link) => {
              return (
                <Tooltip key={link.id}>
                  <TooltipTrigger asChild>
                    <a
                      href={link.href}
                      aria-label={`${link.name}: ${link.handle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        track("social-click", { channel: link.id, section: "footer" })
                      }
                      className="grid size-11 place-items-center rounded-lg transition-all duration-200 ease-out hover:scale-110 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:size-auto sm:rounded-sm sm:p-0.5 sm:focus-visible:ring-1"
                    >
                      {link.icon}
                    </a>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <div className="text-center">
                      <p className="font-semibold text-xs">{link.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {link.handle}
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
          <div className="flex items-center gap-3 sm:gap-2">
            {siteConfig.features.enableLanguageSwitcher && (
              <LanguageKeyToggle language={language} onChange={setLanguage} mobileLarge />
            )}
            <ThemeKeyToggle mobileLarge />
          </div>
        </div>
      </div>
    </footer>
  );
}
