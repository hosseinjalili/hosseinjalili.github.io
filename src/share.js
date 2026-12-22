// The same metadata is available to crawlers and after in-app navigation.
export function shareTags({
  url,
  lang,
  title,
  description,
  card,
  article,
  name,
}) {
  if (!card) return {};
  const image = new URL(card.src, url).href;
  return {
    "og:type": article ? "article" : "website",
    "og:site_name": name,
    "og:locale": lang === "fa" ? "fa_IR" : "en_US",
    "og:url": url,
    "og:title": title,
    "og:description": description,
    "og:image": image,
    "og:image:type": "image/jpeg",
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": card.alt,
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": description,
    "twitter:image": image,
    "twitter:image:alt": card.alt,
  };
}
