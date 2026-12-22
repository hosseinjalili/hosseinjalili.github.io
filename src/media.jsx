import React, { createContext, useContext } from "react";

export const Media = createContext(null);

export function mediaKey(source) {
  if (typeof source !== "string" || !source.startsWith("/") || source.startsWith("//")) return null;
  try {
    return decodeURIComponent(new URL(source.replaceAll("&amp;", "&"), "https://hosseinjalili.com").pathname);
  } catch {
    return null;
  }
}

export function MediaImage({ src, thumbnail = false, ...props }) {
  const media = useContext(Media);
  const asset = media?.[mediaKey(src)];
  return (
    <img
      width={asset?.width}
      height={asset?.height}
      {...props}
      src={(thumbnail && asset?.thumbnail) || asset?.src || src}
    />
  );
}

export function useArticleHtml(html) {
  const media = useContext(Media);
  if (!media) return html;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const source = tag.match(/\ssrc="([^"]+)"/i)?.[1];
    const asset = media[mediaKey(source)];
    if (!asset) return tag;
    const size = asset.width && asset.height && !/\s(?:width|height)=/i.test(tag)
      ? ` width="${asset.width}" height="${asset.height}"` : "";
    return tag.replace(/\ssrc="[^"]+"/i, ` src="${asset.src}"${size}`);
  });
}
