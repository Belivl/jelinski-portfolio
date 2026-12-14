import { SocialKeyLink } from "./contact/SocialKeyLink";
import { useLanguage } from "@/lib/LanguageContext";
import { getActiveChannels } from "./contact/socialChannels";
import { StudioMapMonitor } from "./contact/StudioMapMonitor";

/** Social channels as broadcast buttons, then the studio location map. */
export function ContactSocials() {
  const { t } = useLanguage();
  const channels = getActiveChannels(t.contact.social);

  return (
    <div className="mt-48 flex flex-col gap-8  md:gap-24">
      <div className="flex flex-col gap-8">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-3">{t.contact.socialTitle}</h2>
          <p className="text-gray-600 dark:text-gray-400">{t.contact.socialSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {channels.map(({ id, href, portal, handle, Icon }) => (
            <SocialKeyLink
              key={id}
              href={href}
              portal={portal}
              handle={handle}
              Icon={Icon}
              tilt={-8}
            />
          ))}
        </div>
      </div>

      {/* Same max-w-4xl column as the inquiry and social buttons above */}
      <div className="w-full max-w-4xl mx-auto">
        <StudioMapMonitor />
      </div>
    </div>
  );
}
