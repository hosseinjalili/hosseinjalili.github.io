import portfolio from "../content/portfolio.json";
export { portfolio };
const givenName = "سید حسین";
const familyName = "جلیلی حسن کیاده";
export const profile = {
  givenName,
  familyName,
  name: givenName + " " + familyName,
  englishName: "Hossein Jalili HasanKiadeh",
  linkedin: "https://www.linkedin.com/in/hossein-jalili/",
  github: "https://github.com/hosseinjalili",
  email: "hossein.jalili@outlook.com",
};
// ISO values stay unchanged for <time>, sorting and feeds. For partial
// résumé dates, the middle of the source period represents that month or year.
export function formatDate(value, lang = "fa") {
  const fa = lang === "fa";
  const hasDay = value.length === 10;
  const hasMonth = hasDay || value.length === 7;
  const iso = hasDay ? value : value + (hasMonth ? "-15" : "-07-01");
  const date = new Date(iso + "T12:00:00Z");
  const formatter = new Intl.DateTimeFormat(fa ? "fa-IR" : "en-US", {
    calendar: fa ? "persian" : "gregory",
    numberingSystem: fa ? "arabext" : "latn",
    year: "numeric",
    month: hasMonth ? "long" : undefined,
    day: hasDay ? "numeric" : undefined,
    timeZone: "UTC",
  });
  if (fa && hasMonth && !hasDay) {
    const parts = formatter.formatToParts(date);
    const month = parts.find((part) => part.type === "month").value;
    const year = parts.find((part) => part.type === "year").value;
    return month + " " + year;
  }
  return formatter.format(date);
}

const pages = {
  "/": profile.name,
  "/projects/": "پروژه‌ها",
  "/resume/": "رزومه",
  "/posts/": "روزمرگی‌ها",
  "/about/": "دربارهٔ من",
  "/categories/": "دسته‌بندی نوشته‌ها",
  "/tags/": "برچسب نوشته‌ها",
};
export const studies = portfolio.projects.filter(
  (p) => p.slug && p.summary && p.story?.length,
);
export const resumeProjects = studies.filter(
  (p) => p.featured || p.isGame || p.slug === "assessment",
);
export const projectPath = (project) => "/projects/" + project.slug + "/";
const studyRoutes = new Map(
  studies.map((project) => [projectPath(project), project]),
);
export const studyAt = (path) => studyRoutes.get(path);
export const routes = [
  ...studyRoutes.keys(),
  ...Object.keys(pages),
  ...["Yonus88", "Swallow", "Hope"].map((slug) => "/life/" + slug + "/"),
  "/404.html",
];
export function metadata(path, posts, lang = "fa") {
  const project = studyAt(path);
  if (project)
    return lang === "en"
      ? {
          title: project.titleEn + " | " + profile.englishName,
          description: project.summaryEn,
        }
      : {
          title: project.title + " | " + profile.name,
          description: project.summary,
        };
  const post = posts.find((p) => p.url === path);
  const excerpt = post?.html
    .replace(/<[^>]*>/g, " ")
    .replace(
      /&(?:amp|quot|lt|gt|#39);/g,
      (entity) =>
        ({
          "&amp;": "&",
          "&quot;": '"',
          "&lt;": "<",
          "&gt;": ">",
          "&#39;": "'",
        })[entity],
    )
    .replace(/\s+/g, " ")
    .trim();
  const t = (fa, en) => (lang === "fa" ? fa : en);
  const summaries = {
    "/": t(portfolio.intro, portfolio.introEn),
    "/about/": t(
      "حسین جلیلی، برنامه‌نویس و گیمر، از خودش و نگاهش به زندگی می‌نویسد.",
      "A personal introduction from Hossein Jalili, a programmer and gamer born in the Persian autumn.",
    ),
    "/resume/": t(
      "رزومهٔ سید حسین جلیلی حسن کیاده، مهندس ارشد نرم‌افزار و مدیر فنی پروژه. سوابق کاری، مهارت‌ها و پروژه‌ها همراه با نسخهٔ PDF.",
      "Explore Hossein Jalili’s experience in software engineering and technical project management, skills and selected projects. Download the résumé as a PDF.",
    ),
    "/projects/": t(
      "از BPMS پرگار و قفسهٔ هوشمند تا بازی واژه‌باز، با نقش حسین جلیلی در هر پروژه، تصمیم‌های فنی و تصاویر محصول آشنا شوید.",
      "Explore Hossein Jalili’s work on Pargar BPMS, Smart Shelf and Vajehbaz, with product screenshots, technical decisions and his role on each team.",
    ),
    "/posts/": t(
      "روزمرگی‌های حسین جلیلی، مجموعه‌ای از نوشته‌های شخصی، خاطره‌ها و روایت‌های زندگی روزمره.",
      "Hossein Jalili’s personal journal, a collection of memories, reflections and stories from everyday life.",
    ),
    "/categories/": t(
      "نوشته‌های حسین جلیلی را بر اساس دسته‌بندی مرور کنید.",
      "Explore Hossein Jalili’s journal entries by category.",
    ),
    "/tags/": t(
      "نوشته‌های حسین جلیلی را با انتخاب برچسب دلخواه پیدا کنید.",
      "Browse Hossein Jalili’s journal by tag and find entries on related topics.",
    ),
  };
  const description = post
    ? (excerpt || post.title.trim()).slice(0, 220)
    : summaries[path];
  if (lang === "en") {
    const labels = {
      "/": portfolio.titleEn,
      "/projects/": "Projects",
      "/resume/": "Résumé",
      "/posts/": "Journal",
      "/about/": "About",
      "/categories/": "Categories",
      "/tags/": "Tags",
    };
    return {
      title:
        path === "/"
          ? profile.englishName + " | " + portfolio.titleEn
          : (post?.title.trim() || labels[path] || "Page not found") +
            " | " +
            profile.englishName,
      description:
        description ||
        "The work, résumé and personal journal of " + profile.englishName + ".",
    };
  }
  const title = post?.title.trim() || pages[path] || "صفحه پیدا نشد";
  return {
    title:
      path === "/"
        ? profile.name + " | " + portfolio.title
        : title + " | " + profile.name,
    description:
      description ||
      "پروفایل، رزومه و یادداشت‌های شخصی " +
        profile.name +
        "، توسعه‌دهندهٔ ارشد فول‌استک.",
  };
}
