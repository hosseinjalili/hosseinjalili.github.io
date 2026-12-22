import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

// Carry paths and dimensions between routes instead of embedding the
// entire journal photo library in every HTML document.
export async function pageMedia(output, images) {
  const folder = join(output, "media/optimized");
  await mkdir(folder, { recursive: true });
  async function asset(bytes, extension) {
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 20);
    const name = hash + "." + extension;
    await writeFile(join(folder, name), bytes);
    return "/media/optimized/" + name;
  }
  const manifest = {};
  for (const [key, uri] of Object.entries(images)) {
    if (key.startsWith("/media/recommendations/")) {
      manifest[key] = { src: key };
      continue;
    }
    const bytes = Buffer.from(uri.split(",")[1], "base64");
    const ext = uri.slice(11, uri.indexOf(";")).replace("svg+xml", "svg");
    const src = await asset(bytes, ext === "jpeg" ? "jpg" : ext);
    const entry = { src };
    manifest[key] = entry;
    if (!["jpeg", "png", "webp", "avif", "gif"].includes(ext)) continue;
    const image = sharp(bytes);
    const meta = await image.metadata();
    const { width, height } = meta.autoOrient;
    Object.assign(entry, { width, height });
    if (meta.pages > 1 || width <= 520) continue;
    const small = await image.autoOrient()
      .resize({ width: 520, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toBuffer();
    if (small.length < bytes.length) entry.thumbnail = await asset(small, "webp");
  }
  return manifest;
}
