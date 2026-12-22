import { pageMedia } from "./page-media.mjs";
import { generateCards } from "./share-cards.mjs";
import { shareTags } from "../src/share.js";
import { printResume } from "./print-resume.mjs";
import { access, readFile, writeFile, mkdir, cp, unlink } from "node:fs/promises";
import { join, dirname, extname, posix, resolve } from "node:path";
import { createServer } from "vite";
import { marked } from "marked";
import sanitize from "sanitize-html";
import sharp from "sharp";
import { articleRecords } from "../src/records.js";
import { createElement } from "react";
import { renderToString } from "react-dom/server";


const output = resolve("dist");
const shell = await readFile(join(output, "index.html"), "utf8");
const stylesheet = shell.match(
  /<link rel="stylesheet" crossorigin href="(\/site-assets\/[^"]+\.css)">/,
);
const script = shell.match(
  /<script type="module" crossorigin src="(\/site-assets\/[^"]+\.js)"><\/script>/,
);
if (!stylesheet) throw new Error("The built page is missing its stylesheet");
if (!script) throw new Error("The built page is missing its script");
const stylesheetPath = join(output, stylesheet[1]);
const css = await readFile(stylesheetPath, "utf8");
const fontFaces = /@font-face\s*\{[^{}]*\}/g;
const faces = [...css.matchAll(fontFaces)].map(([face]) => face);
let fontCss = faces.join("\n");
const fontFiles = [...new Set(
  Array.from(fontCss.matchAll(/\/site-assets\/[\w-]+\.woff2/g), ([file]) => file),
)];
const dataUrl = (type, bytes) => `data:${type};base64,${bytes.toString("base64")}`;
for (const file of fontFiles) {
  fontCss = fontCss.replaceAll(file, dataUrl("font/woff2", await readFile(join(output, file))));
}
// Inline the primary scripts separately so the page can render before
// both fonts arrive. Load extended Latin only on pages that need it.
const embeddedFonts = [...fontCss.matchAll(fontFaces)].map(([face]) => face);
const fontFor = (script) =>
  embeddedFonts[faces.findIndex(face => face.includes("vazirmatn-" + script + "-wght"))];
const extended = faces.find(face => face.includes("vazirmatn-latin-ext-"));
const layoutCss = css.replace(fontFaces, "") + extended;
const arabic = fontFor("arabic"), latin = fontFor("latin");
if (!arabic || !latin || !extended) throw Error("Missing Vazirmatn font subsets");
const scriptPath = join(output, script[1]);
const javascript = (await readFile(scriptPath, "utf8")).replace(/<\/script/gi, "<\\/script");
const icon = dataUrl("image/svg+xml", await readFile("public/favicon.svg"));
const portraitFile = await readFile("public/media/hossein.webp");
const portrait = dataUrl("image/webp", portraitFile);
const hero = dataUrl("image/webp", await sharp(portraitFile)
  .resize({ width: 848, withoutEnlargement: true })
  .webp({ quality: 80, effort: 6 })
  .toBuffer());
const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; base-uri 'none'";
const template = shell
  .replace("<head>", () => `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}">`)
  .replace('href="/favicon.svg"', () => `href="${icon}"`)
  .replace(stylesheet[0], () => `<style data-site-layout>${layoutCss}</style><!--primary-font-->`)
  .replace(script[0], "")
  .replace("</body>", () => "<!--embedded-site-->\n</body>");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c],
  );
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});
const imageTypes = {
  ".avif": "image/avif", ".gif": "image/gif", ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

async function encodeImage(key) {
  const type = imageTypes[extname(key).toLowerCase()];
  if (!type || posix.normalize(key) !== key) return null;
  const uploaded = key.startsWith("/media/uploads/");
  const bundled = key.startsWith("/media/recommendations/");
  const legacy = key.startsWith("/assets/images/");
  if (!uploaded && !bundled && !legacy) return null;
  const file = bundled ? "public" + key : key.slice(1);
  let bytes;
  try {
    bytes = await readFile(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  if (uploaded && bytes.length > 200_000 && [".jpg", ".jpeg", ".png", ".webp", ".avif"].includes(extname(key).toLowerCase())) {
    const image = sharp(bytes);
    const { pages = 1 } = await image.metadata();
    if (pages === 1) {
      const smaller = await image
        .autoOrient()
        .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      if (smaller.length < bytes.length) return dataUrl("image/webp", smaller);
    }
  }
  return dataUrl(type, bytes);
}
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const { routes, metadata, profile, portfolio, studyAt } =
    await server.ssrLoadModule("/src/content.js");
  const { searchData, jsonLd, primary: origin } = await server.ssrLoadModule("/src/search.js");
  const { renderedMonth } = await server.ssrLoadModule("/src/useCurrentMonth.js");
  const { recommendations } = await server.ssrLoadModule("/src/resume.js");
  const { mediaKey } = await server.ssrLoadModule("/src/media.jsx");
  const journal = JSON.parse(await readFile("content/journal.json", "utf8"));
  const renderBody = (body) =>
    sanitize(marked.parse(body), {
      allowedTags: [...sanitize.defaults.allowedTags, "img", "del"],
      allowedAttributes: {
        ...sanitize.defaults.allowedAttributes,
        img: ["src", "alt", "title", "height", "width", "loading"],
      },
    });
  const posts = articleRecords(journal, renderBody);
  const postsByLanguage = { fa: posts, en: articleRecords(journal, renderBody, "en") };
  const slugs = new Set();
  for (const p of portfolio.projects) {
    if (!p.slug) continue;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug) || !p.summary || !p.summaryEn || !p.story?.length)
      throw new Error("Invalid or incomplete case study: " + p.titleEn);
    slugs.add(p.slug);
    for (const item of p.gallery ?? []) {
      const key = mediaKey(item.image);
      if (!key || !/^\/media\/(projects|uploads)\/[^/]+$/.test(key) || !imageTypes[extname(key).toLowerCase()])
        throw new Error("Invalid project image: " + item.image);
      await access(key.startsWith("/media/projects/") ? "public"+key : key.slice(1));
    }
  }
  const sources = new Set(recommendations.map((recommendation) => recommendation.photo));
  for (const project of portfolio.projects) {
    if (project.cover) sources.add(project.cover);
  }
  for (const post of [...posts, ...postsByLanguage.en]) {
    if (post.cover) sources.add(post.cover);
    for (const [, src] of post.html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi)) sources.add(src);
  }
  const mediaEntries = await Promise.all(
    [...new Set(Array.from(sources, mediaKey).filter(Boolean))].map(async (key) =>
      [key, await encodeImage(key)],
    ),
  );
  const media = Object.fromEntries(mediaEntries.filter(([, encoded]) => encoded));
  await cp("content", join(output, "content"), { recursive: true });
  await cp("media/uploads", join(output, "media/uploads"), { recursive: true });
  const paths = [...new Set([...routes, ...posts.map((post) => post.url)])]
    .filter((path) => !path.includes("?"));
  const pages = ["fa", "en"].flatMap((lang) =>
    paths.map((path) => ({
      lang,
      path,
      urlPath: (lang === "en" ? "/en" : "") + path,
    })),
  );
  const cards = await generateCards({pages, postsByLanguage, output, server, fontCss, portrait, media, mediaKey});
  const assets = await pageMedia(output, media);
  const canonicalUrls = new Set();
  for (const { path, lang, urlPath } of pages) {
    const localPosts = postsByLanguage[lang];
    const { title, description } = metadata(path, localPosts, lang);
    const url = new URL(urlPath, origin).href;
    const tags = shareTags({
      url, lang, title, description, card: cards[urlPath],
      name: lang === "fa" ? profile.name : profile.englishName,
      article: localPosts.some(p => p.url === path),
    });
    const search = searchData({
      path, lang, posts: localPosts, englishPosts: postsByLanguage.en, card: cards[urlPath],
    });
    if (search.indexable) canonicalUrls.add(search.canonical);
    // Search Console verification applies only to the public root of this host.
    const meta = [
      ...(urlPath === "/" ? [
        '<meta name="google-site-verification" content="I38d412yFUIwHB9pInVo6m4EXMmCmlHymfk6VsYTJWw">',
      ] : []),
      "<title>" + escape(title) + "</title>",
      '<meta name="description" content="' + escape(description) + '">',
      ...Object.entries(tags).map(([key, value]) => {
        const attr = key.startsWith("og:") ? "property" : "name";
        return `<meta ${attr}="${key}" content="${escape(value)}">`;
      }),
      '<link rel="canonical" href="' + escape(search.canonical) + '">',
      '<meta name="robots" content="' + search.robots + '">',
      ...Object.entries(search.alternates).map(([language, href]) =>
        `<link rel="alternate" hreflang="${language}" href="${escape(href)}">`
      ),
      search.structured ?
        `<script type="application/ld+json" id="search-data">${jsonLd(search.structured)}</script>` : "",
    ].join("\n");
    const file = join(output, urlPath, path.endsWith("/") ? "index.html" : "");
    if (!file.startsWith(output + "/"))
      throw new Error("Invalid route: " + path);
    await mkdir(dirname(file), { recursive: true });
    const markup = renderToString(
      createElement(App, { path, posts: localPosts, lang, media: assets }),
    );
    // Move React's initial image hints ahead of the stylesheet, only once.
    const hints = markup.match(/^(?:<link rel="preload" as="image" [^>]+>)+/)?.[0] || "";
    const content = markup.slice(hints.length);
    // Project descriptions determine where the comparison/gallery starts.
    // Set their primary typeface early. Elsewhere stream text immediately.
    const mainFont = lang === "fa" ? arabic : latin;
    const secondaryFont = lang === "fa" ? latin : arabic;
    const earlyFont = !!studyAt(path);
    const siteData = JSON.stringify({ posts: postsByLanguage, media: assets, cards, urlPath }).replaceAll("<", "\\u003c");
    const portraitUrl = path === "/" || path === "/about/" ? hero : "/media/hossein.webp";
    await writeFile(
      file,
      template
        .replace(
          'lang="fa" dir="rtl"',
          lang === "en" ? 'lang="en" dir="ltr"' : 'lang="fa" dir="rtl"',
        )
        .replace('<div id="root">', `<div id="root" data-month="${renderedMonth}">`)
        .replace("<!--page-meta-->", () => hints)
        .replace("<!--primary-font-->", () => earlyFont ? `<style>${mainFont}</style>` : "")
        .replace(/<meta charset="utf-8"\s*\/?>/i, tag => tag + "\n" + meta)
        .replace("<!--page-content-->", () => `<!--email_off-->${content}<!--/email_off-->`)
        .replace("<!--embedded-site-->", () =>
          (earlyFont ? "" : `<style>${mainFont}</style>`) +
          `<style>${secondaryFont}</style><style>:root{--portrait:url(${portraitUrl})}</style>\n` +
          `<script type="application/json" id="site-data">${siteData}</script>\n` +
          `<script type="module">${javascript}</script>`,
        ),
    );
  }
  const sitemap = Array.from(canonicalUrls, (url) =>
    "  <url><loc>" + escape(url) + "</loc></url>",
  );
  await writeFile(join(output, "sitemap.xml"), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemap, "</urlset>", "",
  ].join("\n"));
  const entries = posts.map((p) => {
    const url = escape(new URL(p.url, origin).href);
    return (
      "<entry><title>" +
      escape(p.title) +
      "</title><id>" +
      url +
      '</id><link href="' +
      url +
      '"/><updated>' +
      p.date +
      'T12:00:00Z</updated><content type="html">' +
      escape(p.html) +
      "</content></entry>"
    );
  });
  await writeFile(
    join(output, "feed.xml"),
    '<feed xmlns="http://www.w3.org/2005/Atom"><title>روزمرگی‌ها</title><author><name>' +
      escape(profile.name) +
      "</name></author><id>" +
      origin +
      '/</id><link rel="self" href="' +
      origin +
      '/feed.xml"/><updated>' +
      new Date().toISOString() +
      "</updated>" +
      entries.join("") +
      "</feed>",
  );
  await Promise.all([stylesheetPath, scriptPath, ...fontFiles.filter(file => !extended.includes(file)).map((file) => join(output, file))].map(unlink));
  await mkdir(join(output, "licenses"), { recursive: true });
  await cp("src/assets/LICENSE-Vazirmatn", join(output, "licenses", "Vazirmatn.txt"));
  await printResume({server, output, origin});
} finally {
  await server.close();
}
