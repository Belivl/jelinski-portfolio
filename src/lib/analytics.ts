/**
 * Umami custom events. The tracker script is loaded once in index.html, where it also records
 * page views (including SPA navigations) and skips localhost, /dev, /admin and /login.
 *
 * Don't use Umami's `data-umami-event` attribute on links: for <a> elements the tracker calls
 * preventDefault and sets location.href, which turns router links into full page reloads.
 * Call `track()` from a click handler instead (or pass `trackEvent` to KeyCapButton).
 *
 * Event names (keep this list in sync when adding new ones):
 * - cta-book          { section }               any "Book a session" / "Get in touch" button
 * - cta-portfolio     { section }               "View portfolio" buttons
 * - nav-click         { to }                    main navigation links
 * - offer-photos      { offer }                 "View photos" on an offer
 * - offer-choose      { offer, section }        "Choose this package"
 * - calculator-quote  { offer, total, currency } "Choose this quote" in the price calculator
 * - reviews-view-all  { section }
 * - faq-open          { id }
 * - social-click      { channel, section }
 * - gallery-view      { view }                  stories / photos / map
 * - gallery-filter    { category }
 * - photo-open        { category }
 * - inquiry-step      { step, offer }           reached step 2, 3 or 4 of the contact letter
 * - inquiry-sent      { offer, currency, budget }
 * - inquiry-error     { offer }
 * - language-bar      { action, to }            language suggestion bar: action "switch" or "dismiss"
 * - model-link        { model, kind, where, story } a credited model's link; where: story header or lightbox
 */

export type TrackData = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, string | number | boolean>) => void;
    };
  }
}

/** Send a custom event to Umami. Silently does nothing while the script loads or when blocked. */
export function track(event: string, data?: TrackData) {
  try {
    const clean = data
      ? (Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined)) as Record<
          string,
          string | number | boolean
        >)
      : undefined;
    window.umami?.track(event, clean);
  } catch {
    // Analytics must never break the page
  }
}
