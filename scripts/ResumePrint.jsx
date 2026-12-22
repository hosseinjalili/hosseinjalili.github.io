import React from "react";
import {
  profile,
  formatDate,
  portfolio,
  projectPath,
  resumeProjects as projects,
} from "../src/content";
import {
  employers,
  education,
  focusAreas,
  topSkills,
  languages,
} from "../src/resume";

export default function ResumePrint({ lang, origin }) {
  const fa = lang === "fa";
  const t = (faText, enText) => (fa ? faText : enText);
  const name = t(profile.name, profile.englishName);
  const site = (path) => origin + t("", "/en") + path;
  const num = new Intl.NumberFormat(fa ? "fa-IR" : "en");
  const companies = [...employers].sort(
    (a, b) => Number(!!b.currentAssignment) - Number(!!a.currentAssignment),
  );
  const dates = ({ start, end }) => (
    <span className="dates">
      {start && (
        <>
          {formatDate(start, lang)} {t("تا", "–")}{" "}
        </>
      )}
      {end ? formatDate(end, lang) : t("اکنون", "Present")}
    </span>
  );
  const footer = (page) => (
    <footer>
      <a dir="ltr" href={site("/resume/")}>
        {new URL(origin).hostname}
      </a>
      <span>
        {num.format(page)} {t("از", "of")} {num.format(2)}
      </span>
    </footer>
  );
  const title = (label, extra) => (
    <div className="section-title">
      <h2>{label}</h2>
      <i />
      {extra}
    </div>
  );
  const brand = (
    <b dir="ltr" className="monogram">
      hj<span>.</span>
    </b>
  );
  return (
    <>
      <section className="sheet">
        <div className="page-content">
          <header>
            <div>
              <h1>{name}</h1>
              <strong>{t(portfolio.title, portfolio.titleEn)}</strong>
            </div>
            {brand}
          </header>
          <nav dir="ltr">
            <a href={"mailto:" + profile.email}>{profile.email}</a>
            <a href={profile.github}>
              {profile.github.replace("https://", "")}
            </a>
            <a href={profile.linkedin}>
              {profile.linkedin.replace("https://www.", "").replace(/\/$/, "")}
            </a>
          </nav>
          <p className="intro">{t(portfolio.intro, portfolio.introEn)}</p>
          {title(t("سوابق کاری", "Experience"))}
          {companies.map((c) => (
            <article key={c.website}>
              <h3>
                <a href={c.website}>{t(...c.name)}</a>
                {fa && <bdi className="alias">{c.name[1]}</bdi>}
              </h3>
              {c.currentAssignment && (
                <div className="position">
                  <div className="line">
                    <strong>
                      {t(...c.overviewTitle)} · {t(...c.focus)}
                    </strong>
                    <span className="dates">
                      {t(...c.currentAssignment.startYear)}{" "}
                      {t("تا اکنون", "– Present")}
                    </span>
                  </div>
                  <p>{t(...c.overview)}</p>
                </div>
              )}
              {c.positions.map((r) => (
                <div className="position" key={r.title[1]}>
                  <div className="line">
                    <strong>{t(...r.title)}</strong>
                    {dates(r)}
                  </div>
                  {r.note && <p>{t(...r.note)}</p>}
                </div>
              ))}
            </article>
          ))}
          {title(t("مهارت‌ها و فناوری‌ها", "Skills and technologies"))}
          <div className="skills">
            {[
              ...new Set([
                ...focusAreas,
                ...topSkills.map((s) => t(...s)),
                ...projects
                  .flatMap((p) => p.stack || [])
                  .filter((x) => !["Web", "Backend", "IoT"].includes(x)),
              ]),
            ].map((x) => (
              <bdi key={x}>{x}</bdi>
            ))}
          </div>
        </div>
        {footer(1)}
      </section>
      <section className="sheet">
        <div className="page-content">
          <header className="running">
            <strong>{name}</strong>
            {brand}
          </header>
          {title(
            t("پروژه‌های منتخب", "Selected projects"),
            <a href={site("/projects/")}>
              {t("همهٔ پروژه‌ها", "View all projects")}
            </a>,
          )}
          {projects.map((p) => (
            <article className="project" key={p.id}>
              <div className="line">
                <h3>
                  <a href={site(projectPath(p))}>{t(p.title, p.titleEn)}</a>
                </h3>
                <span className="scope">{t(p.role, p.roleEn)}</span>
              </div>
              <p>{t(p.description, p.descriptionEn)}</p>
              {p.stack?.length > 0 && (
                <div className="stack">
                  <bdi dir="ltr">{p.stack.join("  ·  ")}</bdi>
                </div>
              )}
            </article>
          ))}
          {title(t("تحصیلات", "Education"))}
          {education.map((e) => (
            <div className="degree" key={e.start}>
              <div className="line">
                <strong>{t(...e.degree)}</strong>
                {dates(e)}
              </div>
              <p>{t(...e.school)}</p>
            </div>
          ))}
          {title(t("زبان‌ها", "Languages"))}
          <div className="languages">
            {languages.map((entry) => (
              <span key={entry[1]}>{t(...entry)}</span>
            ))}
          </div>
        </div>
        {footer(2)}
      </section>
    </>
  );
}
