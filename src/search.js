import {
  profile,
  portfolio,
  studyAt,
  studies,
  projectPath,
  metadata,
} from "./content";
import { localPath } from "./locale";
import { resumePath } from "./resume";

// Search identifiers are stable across mirrors. Social cards keep the current host.
export const primary = "https://hosseinjalili.com";
const absolute = (path) => new URL(path, primary).href;
const ref = (id) => ({ "@id": id });
const personId = primary + "/#person";
const siteId = primary + "/#website";

export function searchData({ path, lang, posts, englishPosts, card }) {
  const post = posts.find((p) => p.url === path);
  const hasEnglish =
    !post || englishPosts.some((p) => p.url === path && p.language === "en");
  const pageUrl = (route, language = lang) =>
    absolute(localPath(route, language));
  const canonical = pageUrl(path, hasEnglish ? lang : "fa");
  const indexable = path !== "/404.html" && (lang === "fa" || hasEnglish);
  const alternates =
    indexable && hasEnglish
      ? {
          fa: pageUrl(path, "fa"),
          en: pageUrl(path, "en"),
          "x-default": pageUrl(path, "fa"),
        }
      : {};
  const robots = path === "/404.html" ? "noindex" : "max-image-preview:large";
  if (!indexable) return { canonical, alternates, robots, indexable };
  const t = (fa, en) => (lang === "fa" ? fa : en);
  const { title, description } = metadata(path, posts, lang);
  const project = studyAt(path);
  const name = t(profile.name, profile.englishName);
  const person = {
    "@type": "Person",
    "@id": personId,
    name,
    alternateName: [
      t(profile.englishName, profile.name),
      "حسین جلیلی",
      "Hossein Jalili",
    ],
    url: pageUrl("/"),
    image: absolute("/media/hossein.webp"),
    jobTitle: t(portfolio.title, portfolio.titleEn),
    sameAs: [profile.linkedin, profile.github],
  };
  const website = {
    "@type": "WebSite",
    "@id": siteId,
    url: primary + "/",
    name: profile.name,
    alternateName: profile.englishName,
    inLanguage: ["fa", "en"],
    publisher: ref(personId),
  };
  const image = absolute(card.src);
  const page = {
    "@id": canonical + "#webpage",
    "@type": "WebPage",
    name: title,
    url: canonical,
    description,
    inLanguage: lang,
    isPartOf: ref(siteId),
    image,
  };
  const graph = [website, person, page];
  const articles = "/posts/",
    projects = "/projects/";
  if (["/", "/about/", "/resume/"].includes(path)) {
    page["@type"] = "ProfilePage";
    page.mainEntity = ref(personId);
    if (path === "/resume/")
      page.encoding = {
        "@type": "MediaObject",
        encodingFormat: "application/pdf",
        contentUrl: absolute(resumePath(lang)),
      };
  } else if (post || project) {
    const work = {
      "@type": post ? "BlogPosting" : "CreativeWork",
      "@id": canonical + "#work",
      url: canonical,
      headline: post ? post.title.trim() : t(project.title, project.titleEn),
      description,
      inLanguage: lang,
      image,
      author: ref(personId),
      mainEntityOfPage: ref(page["@id"]),
    };
    work.name = work.headline;
    if (post) work.datePublished = post.date;
    else {
      // The case study is authored by Hossein. The product can be a team effort.
      work.about = {
        "@type": "Thing",
        name: work.name,
        description: t(project.description, project.descriptionEn),
      };
      work.genre = t("مطالعهٔ موردی نرم‌افزار", "Software case study");
      if (project.stack?.length) work.keywords = project.stack;
    }
    page.mainEntity = ref(work["@id"]);
    graph.push(work);
  } else {
    page["@type"] = "CollectionPage";
    if (path === projects || path === articles) {
      const items =
        path === projects
          ? studies.map((p) => [projectPath(p), t(p.title, p.titleEn)])
          : posts
              .filter((p) => !p.url.includes("?"))
              .map((p) => [p.url, p.title.trim()]);
      page.mainEntity = {
        "@type": "ItemList",
        itemListElement: items.map(([url, name], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          url: pageUrl(url),
        })),
      };
    }
  }
  if (path !== "/") {
    const crumbs = [["/", t("خانه", "Home")]];
    if (project) crumbs.push([projects, t("پروژه‌ها", "Projects")]);
    if (post) crumbs.push([articles, t("روزمرگی‌ها", "Journal")]);
    crumbs.push([path, post?.title.trim() || title.split(" | ")[0]]);
    page.breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map(([url, name], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: pageUrl(url),
      })),
    };
  }
  return {
    canonical,
    alternates,
    robots,
    indexable,
    structured: { "@context": "https://schema.org", "@graph": graph },
  };
}

// Never let a title or excerpt close a JSON-LD script in the static HTML.
export function jsonLd(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function updateSearchHead(data) {
  const { canonical, alternates, robots, structured } = data;
  document.querySelector('link[rel="canonical"]').href = canonical;
  document.querySelector('meta[name="robots"]').content = robots;
  for (const node of document.querySelectorAll("link[hreflang]")) node.remove();
  for (const [hreflang, href] of Object.entries(alternates)) {
    const link = document.createElement("link");
    Object.assign(link, { rel: "alternate", hreflang, href });
    document.head.append(link);
  }
  let script = document.getElementById("search-data");
  if (!structured) {
    script?.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = "search-data";
    script.type = "application/ld+json";
    document.head.append(script);
  }
  script.textContent = jsonLd(structured);
}
