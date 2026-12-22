// Run from the repository root after npm run build. Never edits dist or the source.
import { readFile, writeFile, mkdir, readdir, copyFile, access } from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { printResume } from "./print-resume.mjs";

const site = "https://hosseinjalili.ir";
const primary = "https://hosseinjalili.com";
const source = resolve("dist");
const target = resolve(process.argv[2] || "plesk-output");
await mkdir(target, { recursive: true });
assert.equal((await readdir(target)).length, 0, "Choose a fresh, empty output folder.");
assert.equal((await readFile(join(source, "CNAME"), "utf8")).trim(), "hosseinjalili.com");
const journal = JSON.parse(await readFile("content/journal.json", "utf8"));
const files = new Set();
async function add(path) {
  const src = join(source, path), dest = join(target, path);
  await mkdir(dirname(dest), { recursive: true });
  if (path.endsWith(".html") && path !== "write/index.html") {
    const raw = await readFile(src, "utf8");
    const data = raw.match(/<script type="application\/json" id="site-data">([^<]+)<\/script>/);
    assert(data, "Missing embedded journal in " + path);
    const model = JSON.parse(data[1]);
    for (const lang of ["fa", "en"]) {
      const posts = model.posts[lang];
      assert.equal(posts.length, journal.posts.length);
      for (const entry of journal.posts) {
        const record = posts.find(p => p.id === entry.id);
        assert(record, "Post missing: " + entry.title);
        if (record.url.startsWith("/posts/") && record.url.includes("?")) continue;
        assert(/^\/(life|posts)\/[\w-]+\/$/.test(record.url), "Unexpected post URL");
        await access(join(source, lang === "en" ? "en" : "", record.url, "index.html"));
      }
    }
    // Keep the existing .com canonical, including React's navigation metadata.
    let page = raw
      // Use the same destination as the client before JavaScript runs.
      .replace(/ href="[^"]*" data-ir-href="(https:\/\/[^"]+)"/g, ' href="$1"')
      .replace('href="' + primary + '/feed.xml"', 'href="' + site + '/feed.xml"')
      .replace(/(<meta (?:property="og:(?:url|image)"|name="twitter:image") content=")https:\/\/hosseinjalili\.com\//g, "$1" + site + "/");
    if (path === "index.html") {
      const tag = '<meta name="google-site-verification" content="fuXuT7wpn0NjeRrINWJ7tjDTkavoCQTToOwxK-h2_SA">';
      page = page.replace(/<meta name="google-site-verification" content="[^"]+">/, tag);
      assert(page.includes(tag), "Missing verification tag for .ir");
    }
    assert(page.includes('rel="canonical" href="' + primary + '/'));
    assert(page.includes('href="' + site + '/feed.xml"'));
    await writeFile(dest, page);
  } else if (path === "feed.xml") {
    const xml = await readFile(src, "utf8");
    // Link to the mirror, keeping the Atom entry IDs stable across both domains.
    await writeFile(dest, xml.replaceAll('href="' + primary + '/', 'href="' + site + '/'));
  } else {
    await copyFile(src, dest);
  }
  files.add(path);
}
async function walk(dir = "") {
  for (const item of await readdir(join(source, dir), { withFileTypes: true })) {
    const name = dir ? dir + "/" + item.name : item.name;
    if (item.name.startsWith(".") || name === "CNAME") continue;
    assert(!item.isSymbolicLink(), "Refusing symlink in build");
    if (item.isDirectory()) await walk(name);
    else if (item.isFile()) await add(name);
  }
}
await walk();
// Regenerate the two documents with local .ir links, leaving the .com build intact.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
try {
  await printResume({ server, output: target, origin: site });
} finally {
  await server.close();
}
for (const path of ["index.html", "en/index.html", "posts/index.html", "feed.xml", "write/index.html", "media/hossein.webp", "sitemap.xml"]) {
  assert(files.has(path), "Missing file: " + path);
}
console.log("Plesk mirror ready:", files.size, "files,", journal.posts.length, "posts in", target);
