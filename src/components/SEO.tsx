import { Helmet } from "react-helmet-async";

interface SEOProps {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
}

export const SEO = ({
  title,
  description,
  image,
  url = window.location.href, // Be careful with this on server side, but fine for SPA client side
  type = "website",
}: SEOProps) => {
  const siteTitle = "Michał Jeliński";
  const finalTitle = title === siteTitle ? title : `${title} | ${siteTitle}`;
  const metaDescription =
    description ||
    "Portraits, parties, weddings and corporate events in Tricity.";
  // Fallback preview card (same as index.html) when a page has no image of its own
  const ogImage = image
    ? image.startsWith("http")
      ? image
      : `${window.location.origin}/${image.replace(/^\//, "")}`
    : `${window.location.origin}/og-image.jpg`;

  // <html lang> is set by LanguageProvider: Helmet 2 under React 19 strips it instead of setting it.
  return (
    <Helmet title={finalTitle}>
      <meta name="description" content={metaDescription} />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="canonical" href={url} />


      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={ogImage} />

      {/* Analytics (Umami) is loaded once in index.html, not per page */}
    </Helmet>
  );
};
