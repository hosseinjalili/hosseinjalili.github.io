import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { chromium } from "playwright-core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export async function launch() {
  if (process.env.CHROME_PATH)
    return chromium.launch({ executablePath: process.env.CHROME_PATH });
  if (process.platform !== "linux")
    return chromium.launch({ channel: "chrome" });
  const { default: bundled } = await import("@sparticuz/chromium");
  return chromium.launch({ executablePath: await bundled.executablePath() });
}

// Chromium embeds static Vazirmatn as searchable TrueType subsets.
async function printFonts() {
  const base = new URL(".", import.meta.resolve("@fontsource/vazirmatn"));
  const subsets = JSON.parse(
    await readFile(new URL("unicode.json", base), "utf8"),
  );
  const rules = [];
  for (const weight of [400, 500, 600, 700, 800, 900]) {
    for (const [subset, range] of Object.entries(subsets)) {
      const font = await readFile(
        new URL(`files/vazirmatn-${subset}-${weight}-normal.woff2`, base),
      );
      rules.push(
        `@font-face{font-family:Vazirmatn;font-weight:${weight};unicode-range:${range};src:url(data:font/woff2;base64,${font.toString("base64")}) format("woff2")}`,
      );
    }
  }
  return rules.join("\n");
}

export async function printResume({ server, output, origin }) {
  const fontCss = await printFonts();
  const { default: ResumePrint } = await server.ssrLoadModule(
    "/scripts/ResumePrint.jsx",
  );
  const { resumePath } = await server.ssrLoadModule("/src/resume.js");
  const { profile } = await server.ssrLoadModule("/src/content.js");
  const css = await readFile(
    new URL("resume-print.css", import.meta.url),
    "utf8",
  );
  const paperRules = [fontCss];
  const browser = await launch();
  try {
    for (const lang of ["fa", "en"]) {
      const page = await browser.newPage({ offline: true, locale: lang });
      await page.emulateMedia({ media: "print" });
      const label =
        lang === "fa"
          ? "رزومهٔ " + profile.name
          : profile.englishName + " | Résumé";
      const body = renderToStaticMarkup(
        createElement(ResumePrint, { lang, origin }),
      );
      await page.setContent(`<!doctype html><html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}">
      <head><meta charset="utf-8"><style>${fontCss}\n${css}</style></head><body>${body}</body></html>`);
      const scales = await page.evaluate(async (title) => {
        document.title = title;
        await document.fonts.ready;
        if (
          ![...document.fonts].some((font) => font.status === "loaded") ||
          [...document.fonts].some((font) => font.status === "error")
        )
          throw Error("Could not load the résumé fonts");
        // Adjust spacing and type together, without clipping newly added entries.
        return [...document.querySelectorAll(".sheet")].map((sheet) => {
          const footer = sheet.querySelector("footer"),
            content = sheet.querySelector(".page-content");
          for (let n = 111; n >= 90; n--) {
            sheet.style.setProperty("--scale", n / 100);
            if (
              footer.getBoundingClientRect().bottom <=
                sheet.getBoundingClientRect().bottom - 37 &&
              footer.getBoundingClientRect().top -
                content.getBoundingClientRect().bottom >=
                16 &&
              sheet.scrollWidth <= sheet.clientWidth
            )
              return n;
          }
          throw Error(
            "Résumé content no longer fits. Rebalance the print layout.",
          );
        });
      }, label);
      // Reuse each fitted page's exact type scale for native browser printing.
      scales.forEach((scale, index) => {
        paperRules.push(
          `html[lang="${lang}"] .resume-paper .sheet:nth-of-type(${index + 1}) { --scale: ${scale / 100}; }`,
        );
      });
      const pdf = await page.pdf({
        preferCSSPageSize: true,
        printBackground: true,
        tagged: true,
        outline: true,
      });
      const file = join(output, resumePath(lang));
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, pdf);
      console.log("Résumé", lang, scales, pdf.length, "bytes");
      await page.close();
    }
    await writeFile(join(output, "resume/print-fonts.css"), paperRules.join("\n"));
  } finally {
    await browser.close();
  }
}
