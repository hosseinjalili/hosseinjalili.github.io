import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { launch } from "./print-resume.mjs";

// Render once per route at build time. Only local, public assets are eligible.
export async function generateCards({
  pages,
  postsByLanguage,
  output,
  server,
  fontCss,
  portrait,
  media,
  mediaKey,
}) {
  const { default: Cover, model } = await server.ssrLoadModule(
    "/scripts/ShareCover.jsx",
  );
  const css = await readFile(
    new URL("share-cover.css", import.meta.url),
    "utf8",
  );
  const target = join(output, "media/share");
  await mkdir(target, { recursive: true });
  const cards = {};
  const cache = new Map();
  async function source(path) {
    const key = mediaKey(path);
    if (!key) return;
    if (cache.has(key)) return cache.get(key);
    let bytes;
    if (/^\/media\/projects\/[\w.-]+\.(?:png|jpe?g|webp|avif)$/i.test(key)) {
      bytes = await readFile("public" + key);
    } else if (media[key]?.startsWith("data:image/")) {
      bytes = Buffer.from(media[key].split(",")[1], "base64");
    }
    if (!bytes) return;
    try {
      const img = await sharp(bytes)
        .autoOrient()
        .resize(1250, 1250, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 95 })
        .toBuffer();
      const src = "data:image/webp;base64," + img.toString("base64");
      cache.set(key, src);
      return src;
    } catch {
      console.warn("Using illustration for unreadable cover", key);
    }
  }
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      offline: true,
      deviceScaleFactor: 1,
    });
    for (const { path, lang, urlPath } of pages) {
      const data = model(path, lang, postsByLanguage[lang]);
      const pictures = (await Promise.all(data.sources.map(source))).filter(
        Boolean,
      );
      const markup = renderToStaticMarkup(
        createElement(Cover, { ...data, pictures, portrait }),
      );
      await page.setContent(`<!doctype html><html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}"><head>
        <meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:">
        <style>${fontCss}\n${css}</style></head><body>${markup}</body></html>`);
      await page.evaluate(async () => {
        await Promise.all([...document.images].map((i) => i.decode()));
        await document.fonts.ready;
        for (const e of document.querySelectorAll("[data-fit]")) {
          // Measure line boxes. Arabic marks can extend beyond scrollHeight.
          const style = getComputedStyle(e);
          let size = parseFloat(style.fontSize);
          const maxHeight = parseFloat(style.maxHeight);
          e.style.maxHeight = "none";
          const tooBig = () =>
            e.getBoundingClientRect().height > maxHeight + 1 ||
            e.scrollWidth > e.clientWidth + 2;
          while (tooBig() && size > 32) {
            size -= 2;
            e.style.fontSize = size + "px";
          }
          if (tooBig()) {
            const units = Array.from(e.textContent);
            while (units.length && tooBig()) {
              units.pop();
              e.textContent = units.join("") + "…";
            }
          }
          if (!e.textContent.replace("…", "").trim() || tooBig())
            throw Error("Social title did not fit");
        }
      });
      const bytes = await page.screenshot({
        type: "jpeg",
        quality: 91,
        animations: "disabled",
      });
      const hash = createHash("sha256")
        .update(bytes)
        .digest("hex")
        .slice(0, 12);
      const stem =
        path.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "") || "home";
      const file = `${lang}-${stem.slice(0, 64)}-${hash}.jpg`;
      await writeFile(join(target, file), bytes);
      cards[urlPath] = { src: "/media/share/" + file, alt: data.alt };
    }
  } finally {
    await browser.close();
  }
  console.log("Social previews:", Object.keys(cards).length);
  return cards;
}
