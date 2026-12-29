export const SITE_URL = "https://www.alecbytes.com";

const SITE_NAME = "Alec Patterson | Software Developer";

// Real screenshot of the homepage, 1200x630.
const OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Alec Patterson's wizard-themed portfolio homepage",
};

// Next.js replaces nested fields such as openGraph instead of merging them, so each
// route builds its complete metadata here. Omit `title` to use the site name.
export function pageMetadata({ title, description, path }) {
  const socialTitle = title ? `${title} | Alec Patterson` : SITE_NAME;

  return {
    title: { absolute: socialTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}
