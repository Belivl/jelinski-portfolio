import { siteConfig } from "@/config/site";
import type { translations } from "@/lib/translations";
import { BehanceIcon, FacebookIcon, InstagramIcon, LinkedinIcon, MessengerIcon, TiktokIcon, TwitterIcon, YoutubeIcon } from "./socialIcons";

type SocialKey = keyof typeof siteConfig.social & keyof typeof siteConfig.socialEnabled & keyof typeof siteConfig.socialName;
type SocialCopy = (typeof translations)["en"]["contact"]["social"];

const CHANNELS: { id: string; key: SocialKey; portal: keyof SocialCopy; Icon: (props: { className?: string }) => React.JSX.Element }[] = [
  { id: "instagram-photo", key: "instagram", portal: "instagramPhoto", Icon: InstagramIcon },
  { id: "instagram-design", key: "instagram2", portal: "instagramDesign", Icon: InstagramIcon },
  { id: "linkedin", key: "linkedin", portal: "linkedin", Icon: LinkedinIcon },
  { id: "youtube", key: "youtube", portal: "youtube", Icon: YoutubeIcon },
  { id: "facebook", key: "facebook", portal: "facebook", Icon: FacebookIcon },
  { id: "messenger", key: "messenger", portal: "messenger", Icon: MessengerIcon },
  { id: "behance", key: "behance", portal: "behance", Icon: BehanceIcon },
  { id: "tiktok", key: "tiktok", portal: "tiktok", Icon: TiktokIcon },
  { id: "twitter", key: "twitter", portal: "twitter", Icon: TwitterIcon },
]

/** The social channels switched on in siteConfig.socialEnabled, in display order. */
export function getActiveChannels(copy: SocialCopy) {
  return CHANNELS.filter((c) => siteConfig.socialEnabled[c.key]).map((c) => ({
    id: c.id,
    href: siteConfig.social[c.key],
    portal: copy[c.portal],
    handle: siteConfig.socialName[c.key],
    Icon: c.Icon,
  }));
}
