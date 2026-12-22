import React, { useEffect, useState } from "react";
import {
  studyAt,
  profile,
  portfolio,
  formatDate,
  metadata,
  projectPath,
  resumeProjects,
} from "./content";
import {
  employers,
  resumePath,
  focusAreas,
  languages,
  education,
  recommendations,
  topSkills,
  workDuration,
} from "./resume";
import CaseStudy from "./CaseStudy";
import ResumePrintButton from "./ResumePrintButton";
import { Statistics, Projects, Contact } from "./Portfolio";
import about from "../_pages/about.md";
import portraitPreview from "./assets/hossein-preview.webp?inline";
import { Media, MediaImage, useArticleHtml } from "./media";
import githubMark from "/media/github-mark.png?inline";
import { useCurrentMonth } from "./useCurrentMonth";
import { usePortraitMotion } from "./usePortraitMotion";
import { Language, useLanguage, localPath, Link } from "./locale";

const arrow = <i className="arrow" aria-hidden="true" />;

const nav = [
  ["/", "خانه", "Home"],
  ["/projects/", "پروژه‌ها", "Projects"],
  ["/resume/", "رزومه", "Résumé"],
  ["/posts/", "نوشته‌ها", "Journal"],
  ["/about/", "درباره من", "About"],
];

function Theme() {
  const { lang, t } = useLanguage();
  const [dark, setDark] = useState(false);
  useEffect(
    () => setDark(document.documentElement.dataset.theme === "dark"),
    [],
  );
  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  }
  return (
    <button
      className="theme"
      onClick={toggle}
      aria-label={t("حالت تیره", "Dark mode")}
      aria-pressed={dark}
    >
      <span aria-hidden="true" />
    </button>
  );
}
function Header({ path, posts }) {
  const { lang, t } = useLanguage();
  const active = studyAt(path)
    ? "/projects/"
    : posts.some((p) => p.url === path) ||
        ["/categories/", "/tags/"].includes(path)
      ? "/posts/"
      : path;
  return (
    <header id="top" className="header wrap" tabIndex={-1}>
      <Link
        className="brand"
        href="/"
        aria-label={t(profile.name + "، خانه", profile.englishName + ", home")}
      >
        <b dir="ltr">
          hj<span>.</span>
        </b>
      </Link>
      <nav aria-label={t("منوی اصلی", "Main navigation")}>
        {nav.map(([url, fa, en]) => (
          <Link
            key={url}
            aria-current={active === url ? "page" : undefined}
            href={url}
          >
            {t(fa, en)}
          </Link>
        ))}
      </nav>
      <div className="header-tools">
        <a
          lang={lang === "en" ? "fa" : "en"}
          href={localPath(path, lang === "en" ? "fa" : "en")}
        >
          {t("English", "فارسی")}
        </a>
        <Theme />
      </div>
    </header>
  );
}
function Art({ slug, cover, featured = false, priority = featured }) {
  if (cover) {
    return (
      <div className="art art-cover">
        <MediaImage
          src={cover}
          alt=""
          thumbnail={!featured}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "low"}
          decoding="async"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className={
        "art " +
        ({ Yonus88: "waves", Swallow: "flight", Hope: "kite" }[slug] || "waves")
      }
    >
      <i />
      <b />
      <em />
    </div>
  );
}
function Cards({ items, aboveFold = false }) {
  const { lang, t } = useLanguage();
  return (
    <div className="cards">
      {items.map((p, index) => (
        <Link className="card" key={p.url} href={p.url}>
          <Art slug={p.slug} cover={p.cover} priority={aboveFold && index === 0} />
          <time dateTime={p.date}>{formatDate(p.date, lang)}</time>
          <div className="card-title">
            <h3 lang={p.language} dir="auto">
              {p.title}
            </h3>
            {arrow}
          </div>
        </Link>
      ))}
    </div>
  );
}
function Portrait() {
  const { lang, t } = useLanguage();
  return (
    <figure className="poster">
      <div className="poster-grid" aria-hidden="true" />
      <div className="portrait-arch" aria-hidden="true" />
      <div
        className="photo"
        role="img"
        aria-label={t(
          profile.name + " در طبیعت",
          profile.englishName + " outdoors",
        )}
        style={{ "--portrait-preview": `url(${portraitPreview})` }}
      />
      <figcaption dir="ltr" lang="en">
        {profile.englishName}
      </figcaption>
    </figure>
  );
}
function HomeCareer() {
  const { lang, t } = useLanguage();
  const today = useCurrentMonth();
  const [selected, setSelected] = useState(0);
  const company = employers[selected];
  const role =
    company.positions.find((position) => position.note) ?? company.positions[0];

  return (
    <section id="career" className="home-career" aria-labelledby="career-title">
      <div className="section-head">
        <h2 id="career-title">{t("مسیر کاری", "Career")}</h2>
        <Link className="textlink" href="/resume/">
          {t("رزومهٔ کامل", "Full résumé")} {arrow}
        </Link>
      </div>
      <div
        className="career-companies"
        role="group"
        aria-label={t("شرکت‌ها", "Employers")}
      >
        {employers.map((item, index) => (
          <button
            key={item.website}
            type="button"
            aria-controls="career-position"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {t(item.shortName, item.name[1])}
          </button>
        ))}
      </div>
      <div id="career-position" className="career-position" aria-live="polite">
        <div className="career-detail" key={company.website}>
          <h3>{t(...(company.overviewTitle ?? role.title))}</h3>
          <p className="career-tenure">
            {company.focus ? (
              t(...company.focus)
            ) : (
              <>
                {t("مدت همکاری", "Time at company")} ·{" "}
                {workDuration(company.positions, lang, today)}
              </>
            )}
          </p>
          {company.overview ? (
            <p>{t(...company.overview)}</p>
          ) : (
            role.note && <p>{t(...role.note)}</p>
          )}
        </div>
      </div>
    </section>
  );
}

function Home({ posts }) {
  const { t } = useLanguage();
  const portraitRef = usePortraitMotion();
  return (
    <div className="home-page">
      <section className="cinematic-hero" aria-labelledby="home-title">
        <div className="wrap cinema-layout">
          <div className="cinema-copy">
            <p className="eyebrow">
              <b aria-hidden="true" />
              {t(portfolio.title, portfolio.titleEn)}
            </p>
            <h1 id="home-title">
              {t(profile.givenName, "Hossein")}{" "}
              <span>{t(profile.familyName, "Jalili HasanKiadeh")}</span>
            </h1>
            <p className="cinema-intro">
              {t(portfolio.intro, portfolio.introEn)}
            </p>
            <div className="actions">
              <Link
                className="button career-jump"
                href={
                  portfolio.projects.some((p) => p.featured)
                    ? "#projects"
                    : "/projects/"
                }
              >
                {t("مشاهدهٔ پروژه‌ها", "View projects")}
                <span className="down-arrow" aria-hidden="true">
                  ↓
                </span>
              </Link>
              <Link className="textlink" href="#career">
                {t("مسیر کاری", "Career")}
              </Link>
              <Link className="textlink" href="#contact">
                {t("ارتباط با من", "Contact")}
              </Link>
            </div>
          </div>
          <figure className="cinema-portrait" ref={portraitRef}>
            <div className="cinema-media">
              <div className="cinema-linework" aria-hidden="true" />
              <div
                className="cinema-photo"
                role="img"
                aria-label={t(profile.name, profile.englishName)}
                style={{ "--portrait-preview": `url(${portraitPreview})` }}
              />
            </div>
          </figure>
        </div>
      </section>
      <div className="home-scroll-progress" aria-hidden="true" />
      <Statistics />
      <Projects />
      <div className="wrap home-chapters">
        <HomeCareer />
        <section className="home-journal" aria-labelledby="home-journal-title">
          <div className="section-head">
            <h2 id="home-journal-title">{t("روزمرگی‌ها", "Journal")}</h2>
            <Link className="textlink" href="/posts/">
              {t("همهٔ نوشته‌ها", "All entries")} {arrow}
            </Link>
          </div>
          <Cards items={posts.slice(0, 3)} />
        </section>
      </div>
    </div>
  );
}
function Archive({ path, posts }) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState("");
  const grouping =
    path === "/tags/" ? "tags" : path === "/categories/" ? "categories" : null;
  const normalize = (s) =>
    s
      .normalize("NFKD")
      .replace(/[\u064b-\u065f\u200c]/g, "")
      .replace(/ي/g, "ی")
      .replace(/ك/g, "ک")
      .trim()
      .toLowerCase();
  const items = posts.filter((p) =>
    normalize(p.title + " " + p.excerpt).includes(normalize(query)),
  );
  const groups = grouping
    ? [...new Set(items.flatMap((p) => p[grouping]))]
    : [];
  return (
    <section className="wrap inner">
      <p className="eyebrow">
        <b />
        {t("بلاگ شخصی", "Personal journal")}
      </p>
      <h1>
        {grouping
          ? grouping === "tags"
            ? t("برچسب نوشته‌ها", "Journal tags")
            : t("دسته‌بندی نوشته‌ها", "Journal categories")
          : t("روزمرگی‌ها", "Journal")}
        <em>.</em>
      </h1>
      <div className="archive-tools">
        <input
          aria-label={t("جست‌وجوی نوشته‌ها", "Search entries")}
          placeholder={t("جست‌وجوی نوشته‌ها…", "Search entries…")}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Link href="/posts/">{t("همه", "All")}</Link>
        <Link href="/categories/">{t("دسته‌بندی", "Categories")}</Link>
        <Link href="/tags/">{t("برچسب", "Tags")}</Link>
      </div>
      {!items.length && (
        <p role="status">
          {t("نوشته‌ای با این عبارت پیدا نشد.", "No matching entries.")}
        </p>
      )}
      {grouping ? (
        groups.map((g) => (
          <section key={g} id={g}>
            <h2>
              {{ life: t("زندگی", "Life"), hope: t("امید", "Hope") }[g] || g}
            </h2>
            <Cards items={items.filter((p) => p[grouping].includes(g))} />
          </section>
        ))
      ) : (
        <Cards items={items} aboveFold />
      )}
    </section>
  );
}
function Article({ post }) {
  const { lang, t } = useLanguage();
  const html = useArticleHtml(post.html);
  return (
    <article className="wrap inner reading">
      <Link className="textlink" href="/posts/">
        {t("روزمرگی‌ها", "Journal")} {arrow}
      </Link>
      <h1>
        {post.title}
        <em>.</em>
      </h1>
      <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
      {!post.coverInBody && (
        <Art slug={post.slug} cover={post.cover} featured />
      )}
      <div
        className="prose"
        lang={post.language}
        dir={post.language === "fa" ? "rtl" : "ltr"}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <Link className="textlink" href="/posts/">
        {t("همهٔ نوشته‌ها", "All entries")} {arrow}
      </Link>
    </article>
  );
}
function ResumeDates({ start, end, duration }) {
  const { lang, t } = useLanguage();
  return (
    <p className="resume-dates">
      <time dateTime={start}>{formatDate(start, lang)}</time> {t("تا", "–")}{" "}
      {end ? (
        <time dateTime={end}>{formatDate(end, lang)}</time>
      ) : (
        t("اکنون", "Present")
      )}
      {duration && (
        <span className="role-duration">
          {" · "}
          {duration}
        </span>
      )}
    </p>
  );
}
function Resume() {
  const { lang, t } = useLanguage();
  const today = useCurrentMonth();
  const totalExperience = workDuration(
    employers.flatMap((company) => company.positions),
    lang,
    today,
  );
  return (
    <section className="wrap inner">
      <p className="eyebrow">
        <b />
        {t("رزومه", "Résumé")}
      </p>
      <h1>
        {t("کار و تجربه", "Experience")}
        <em>.</em>
      </h1>
      <p className="lead">{t(profile.name, profile.englishName)}</p>
      <p>
        {t(portfolio.title, portfolio.titleEn)} · {t("ایران", "Iran")}
      </p>
      <p className="resume-focus">
        <bdi dir="ltr">{focusAreas.join(" · ")}</bdi>
      </p>
      <div className="actions resume-actions">
        <a className="button" href={resumePath(lang)} download>
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
          </svg>
          {t("دانلود رزومهٔ فارسی", "Download English résumé")} <span>PDF</span>
        </a>
        <a
          className="textlink"
          href={resumePath(t("en", "fa"))}
          download
          lang={t("en", "fa")}
          dir={t("ltr", "rtl")}
        >
          {t("English PDF", "دانلود نسخهٔ فارسی")}
        </a>
        <Link className="textlink" href={profile.linkedin}>
          {t("پروفایل لینکدین", "LinkedIn profile")}
        </Link>
        <ResumePrintButton>
          <svg
            width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
            strokeLinecap="round" aria-hidden="true"
          >
            <path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1" />
          </svg>
          {t("چاپ", "Print")}
        </ResumePrintButton>
      </div>
      <dl className="resume-list">
        <dt>
          {t("تجربهٔ کاری", "Work experience")}
          <p className="resume-total">
            {t("کل سابقه", "Total experience")} · {totalExperience}
          </p>
        </dt>
        <dd className="resume-entries">
          {employers.map((company) => (
            <section key={company.name[1]} className="employer">
              <header className="employer-header">
                <div>
                  <h2>
                    {t(...company.name)}
                    {lang === "fa" && (
                      <>
                        {" "}
                        <bdi className="employer-alias" lang="en" dir="ltr">
                          ({company.name[1]})
                        </bdi>
                      </>
                    )}
                  </h2>
                  {!company.currentAssignment && (
                    <p className="resume-dates">
                      {workDuration(company.positions, lang, today)}
                    </p>
                  )}
                </div>
                <a href={company.website} className="textlink employer-site">
                  {t("وب‌سایت شرکت", "Company website")} {arrow}
                </a>
              </header>
              <ul className="positions">
                {company.currentAssignment && (
                  <li>
                    <h3>{t(...company.overviewTitle)}</h3>
                    <p className="resume-dates">
                      {t(...company.currentAssignment.startYear)}{" "}
                      {t("تا اکنون", "– Present")}
                    </p>
                    <p>{t(...company.overview)}</p>
                  </li>
                )}
                {company.positions.map((role) => (
                  <li key={role.title[1]}>
                    <h3>{t(...role.title)}</h3>
                    <ResumeDates
                      start={role.start}
                      end={role.end}
                      duration={workDuration([role], lang, today)}
                    />
                    {role.note && <p>{t(...role.note)}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </dd>
        <dt>{t("مهارت‌های برتر", "Top skills")}</dt>
        <dd className="skills">
          {topSkills.map((skill) => (
            <span key={skill[1]} dir="auto">
              {t(...skill)}
            </span>
          ))}
        </dd>
        <dt>{t("تحصیلات", "Education")}</dt>
        <dd className="resume-entries">
          {education.map((entry) => (
            <section key={entry.start}>
              <h3>{t(...entry.degree)}</h3>
              <p>{t(...entry.school)}</p>
              <ResumeDates start={entry.start} end={entry.end} />
            </section>
          ))}
        </dd>
        <dt>{t("پروژه‌های منتخب", "Selected projects")}</dt>
        <dd className="resume-entries">
          {resumeProjects.map((project) => (
            <section key={project.id}>
              <h3>{t(project.title, project.titleEn)}</h3>
              <p>{t(project.description, project.descriptionEn)}</p>
              <Link
                href={projectPath(project)}
                className="textlink"
                aria-label={t(
                  "مشاهدهٔ " + project.title,
                  "View " + project.titleEn,
                )}
              >
                {t("مشاهدهٔ پروژه", "View project")} {arrow}
              </Link>
            </section>
          ))}
        </dd>
        <dt>{t("زبان‌ها", "Languages")}</dt>
        <dd>
          {languages.map((entry) => (
            <p key={entry[1]}>{t(...entry)}</p>
          ))}
        </dd>
        <dt>{t("نوشته‌های فنی", "Technical writing")}</dt>
        <dd>
          <p>
            {t(
              "چه زمانی GraphRAG به کارمان می‌آید؟",
              "When is GraphRAG useful?",
            )}
          </p>
          <p>
            {t(
              "آیا هر دستیار هوش مصنوعی باید Agent باشد؟",
              "Does every AI assistant need to be an agent?",
            )}
          </p>
          <Link
            className="textlink"
            href="https://www.linkedin.com/company/fusoft/posts/"
          >
            {t("مطالعه در صفحهٔ فیوسافت", "Read on FuSoft’s LinkedIn page")}{" "}
            {arrow}
          </Link>
        </dd>
        <dt>{t("توصیه‌نامه‌ها", "Recommendations")}</dt>
        <dd className="recommendations">
          {recommendations.map((rec) => (
            <figure key={rec.url} className="recommendation">
              <figcaption>
                <MediaImage
                  className="recommendation-photo"
                  src={rec.photo}
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  decoding="async"
                />
                <div className="recommendation-profile">
                  <a
                    href={rec.url}
                    aria-label={t(
                      rec.persianName + " در لینکدین",
                      rec.name + " on LinkedIn",
                    )}
                  >
                    <span
                      className="linkedin-mark"
                      aria-hidden="true"
                      dir="ltr"
                    >
                      in
                    </span>
                    {t(rec.persianName, rec.name)}
                  </a>
                  <p>{t(...rec.role)}</p>
                </div>
                {lang === "fa" && rec.translated && (
                  <small>ترجمه از انگلیسی</small>
                )}
              </figcaption>
              <blockquote lang={lang}>
                {rec[lang].map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </blockquote>
            </figure>
          ))}
          <Link
            className="textlink"
            href={profile.linkedin + "details/recommendations/"}
          >
            {t(
              "توصیه‌نامه‌های دریافتی در لینکدین",
              "View received recommendations on LinkedIn",
            )}{" "}
            {arrow}
          </Link>
        </dd>
        <dt>{t("تماس", "Contact")}</dt>
        <dd>
          <a dir="ltr" href={"mailto:" + profile.email}>
            {profile.email}
          </a>
        </dd>
      </dl>
    </section>
  );
}
function About() {
  const { lang, t } = useLanguage();
  return (
    <section className="wrap inner about">
      <div>
        <p className="eyebrow">
          <b />
          {t("دربارهٔ من", "About me")}
        </p>
        <h1>
          {t(profile.name, profile.englishName)}
          <em>.</em>
        </h1>
        <p className="lead">
          {t("یک برنامه‌نویس، یک گیمر خسته", "A programmer and a tired gamer")}
        </p>
        <div
          className="prose"
          dangerouslySetInnerHTML={{
            __html: t(
              about.html,
              "<p>I was born one day in Aban, in the Persian autumn.</p><p>To find my way across the ocean of life, I must board a lifeboat and reach the shore, where I may meet God.</p>",
            ),
          }}
        />
        <Link className="textlink" href="/resume/">
          {t("رزومهٔ من", "My résumé")} {arrow}
        </Link>
      </div>
      <Portrait />
    </section>
  );
}
export default function App({ path, posts, lang = "fa", media = null }) {
  return (
    <Language.Provider value={lang}>
      <Media.Provider value={media}>
        <Page path={path} posts={posts} />
      </Media.Provider>
    </Language.Provider>
  );
}
function Page({ path, posts }) {
  const { lang, t } = useLanguage();
  const post = posts.find((p) => p.url === path);
  useEffect(() => {
    const { title, description } = metadata(path, posts, lang);
    document.title = title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
  }, [path, posts, lang]);
  let page;
  if (post) page = <Article post={post} />;
  else if (path === "/") page = <Home posts={posts} />;
  else if (studyAt(path))
    page = <CaseStudy key={path} project={studyAt(path)} />;
  else if (path === "/projects/") page = <Projects all />;
  else if (path === "/resume/") page = <Resume />;
  else if (path === "/about/") page = <About />;
  else if (["/posts/", "/categories/", "/tags/"].includes(path))
    page = <Archive path={path} posts={posts} />;
  else
    page = (
      <section className="wrap inner">
        <h1>{t("صفحه پیدا نشد", "Page not found")}</h1>
        <Link className="button" href="/">
          {t("بازگشت به خانه", "Back to home")} {arrow}
        </Link>
      </section>
    );
  return (
    <>
      <Link href="#main" className="skip">
        {t("رفتن به محتوا", "Skip to content")}
      </Link>
      <Header path={path} posts={posts} />
      <main id="main" tabIndex={-1}>
        {page}
      </main>
      <footer id="site-footer" className="wrap">
        <Contact />
        <div className="footer-socials">
          <a href={profile.github} lang="en" dir="ltr">
            <img
              className="github-mark"
              src={githubMark}
              width="19"
              height="19"
              alt=""
            />
            GitHub
          </a>
          <a href={profile.linkedin} lang="en" dir="ltr">
            <span className="linkedin-mark" aria-hidden="true">
              in
            </span>
            LinkedIn
          </a>
        </div>
        {path === "/posts/" && (
          <a
            className="editor-link"
            href="/write/"
            aria-label={t("ویرایشگر بلاگ", "Blog editor")}
            title={t("ویرایشگر بلاگ", "Blog editor")}
          >
            <span className="editor-pencil" aria-hidden="true" />
          </a>
        )}
        <a href="#top" className="to-top">
          {t("بازگشت به بالا", "Back to top")} <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </>
  );
}
