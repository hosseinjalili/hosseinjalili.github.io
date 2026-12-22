import React, { useEffect, useRef, useState } from "react";
import { useLanguage, Link } from "./locale";
import { profile, portfolio, studies, projectPath } from "./content";
import { employers, workMonths } from "./resume";
import { useCurrentMonth } from "./useCurrentMonth";
import ProjectDiagram from "./ProjectDiagram";

const featured = portfolio.projects.filter((p) => p.featured).slice(0, 3);
const more = portfolio.projects.filter((p) => !featured.includes(p));
const arrow = <span className="arrow" aria-hidden="true" />;

export function Statistics() {
  const { lang, t } = useLanguage();
  const now = useCurrentMonth();
  const ref = useRef(null);
  const years = Math.floor(
    workMonths(
      employers.flatMap((c) => c.positions),
      now,
    ) / 12,
  );
  const format = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en");
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      ref.current.querySelectorAll("div").forEach((el, i) =>
        el.animate(
          [
            { transform: "translateY(9px)", opacity: 0.4 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          {
            duration: 460,
            delay: i * 80,
            fill: "backwards",
            easing: "ease-out",
          },
        ),
      );
      observer.disconnect();
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <dl className="numbers wrap" ref={ref}>
      {[
        [years, t("سال تجربه", "Years of experience"), true],
        [portfolio.projects.length, t("پروژه", "Projects")],
        [employers.length, t("شرکت همکار", "Companies")],
      ].map(([count, label, plus]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd dir="ltr">
            {format.format(count)}
            {plus && <sup>+</sup>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function httpsUrl(value) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href;
  } catch {
    return;
  }
}

export function ProjectLink({ project, detail = false }) {
  const { t } = useLanguage();
  const primary = httpsUrl(project.website);
  const mirror = httpsUrl(project.websiteIr);
  const onMirror =
    typeof window !== "undefined" &&
    /^(www\.)?hosseinjalili\.ir$/i.test(window.location.hostname);
  const href = onMirror && mirror ? mirror : primary;
  if (!href) return null;
  const label = project.isGame
    ? t("اجرای بازی", "Play game")
    : t("مشاهدهٔ سایت", "Visit website");
  const name = t(project.title, project.titleEn);
  return (
    <a
      href={href}
      data-ir-href={import.meta.env.SSR ? mirror : undefined}
      className={detail ? "project-link button" : "project-link"}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t(
        label + " " + name + " (در زبانهٔ جدید)",
        label + " · " + name + " (opens in a new tab)",
      )}
    >
      {label}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M14 4h6v6M20 4L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5" />
      </svg>
    </a>
  );
}

function ProjectInfo({ project, onClose }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  useEffect(() => {
    const modal = ref.current;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      className="project-modal"
      ref={ref}
      aria-labelledby="project-detail"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close();
      }}
    >
      <div>
        <button
          type="button"
          className="dismiss"
          aria-label={t("بستن", "Close")}
          onClick={() => ref.current.close()}
        >
          ×
        </button>
        {(project.cover ||
          ["bpms", "shelf", "rana"].includes(project.illustration)) && (
          <div className="project-art">
            <ProjectDiagram project={project} />
          </div>
        )}
        <div className="project-body">
          <h2 id="project-detail">{t(project.title, project.titleEn)}</h2>
          <p className="project-role">{t(project.role, project.roleEn)}</p>
          <p>{t(project.description, project.descriptionEn)}</p>
          <ProjectLink project={project} detail />
        </div>
      </div>
    </dialog>
  );
}

function ProjectEntry({ project, select, children, className }) {
  if (studies.includes(project))
    return (
      <Link className={className} href={projectPath(project)}>
        {children}
      </Link>
    );
  return (
    <button
      className={className}
      type="button"
      aria-haspopup="dialog"
      onClick={() => select(project)}
    >
      {children}
    </button>
  );
}

export function Projects({ all = false }) {
  const { t } = useLanguage();
  const [active, select] = useState(null);
  const heading = t("پروژه‌های منتخب", "Selected projects");
  if (!all && !featured.length) return null;
  return (
    <section
      className={all ? "wrap inner project-index" : "wrap highlights"}
      id="projects"
    >
      <div className="section-head">
        {all ? (
          <h1>
            {t("پروژه‌ها", "Projects")}
            <em>.</em>
          </h1>
        ) : (
          <>
            <h2>{heading}</h2>
            <Link href="/projects/" className="textlink">
              {t("همهٔ پروژه‌ها", "All projects")}
              {arrow}
            </Link>
          </>
        )}
      </div>
      <div className="featured-grid">
        {featured.map((p) => (
          <div key={p.id}>
            <ProjectEntry project={p} className="project" select={select}>
              <span className="project-art">
                <ProjectDiagram project={p} />
              </span>
              <span className="project-title">
                {t(p.title, p.titleEn)}
                {arrow}
              </span>
              <span className="project-role">{t(p.role, p.roleEn)}</span>
            </ProjectEntry>
            <ProjectLink project={p} />
          </div>
        ))}
      </div>
      {all && more.length > 0 && (
        <div className="project-list">
          {more.map((p) => (
            <div className="project-row" key={p.id}>
              <ProjectEntry
                className="project-entry"
                project={p}
                select={select}
              >
                <strong>{t(p.title, p.titleEn)}</strong>
                <span className="project-role">{t(p.role, p.roleEn)}</span>
                {arrow}
              </ProjectEntry>
              <ProjectLink project={p} />
            </div>
          ))}
        </div>
      )}
      {active && <ProjectInfo project={active} onClose={() => select(null)} />}
    </section>
  );
}

export function Contact() {
  const { t } = useLanguage();
  const [status, setStatus] = useState("");
  const addr = useRef(null);
  useEffect(() => {
    if (!status) return;
    const id = setTimeout(() => setStatus(""), 3600);
    return () => clearTimeout(id);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(addr.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus("select");
    }
  }
  return (
    <section className="contact" id="contact" tabIndex={-1}>
      <h2>{t("ارتباط با من", "Get in touch")}</h2>
      <div className="mail">
        <a ref={addr} dir="ltr" href={"mailto:" + profile.email}>
          {profile.email}
        </a>
        <button
          onClick={copy}
          title={t("کپی ایمیل", "Copy email")}
          aria-label={t("کپی ایمیل", "Copy email")}
        >
          <svg
            viewBox="0 0 24 24"
            width="19"
            height="19"
            stroke="currentColor"
            strokeWidth="1.7"
            fill="none"
            aria-hidden="true"
          >
            {status === "copied" ? (
              <path d="m4 13 5 5 11-12" />
            ) : (
              <>
                <rect x="8" y="8" width="12" height="13" rx="2" />
                <path d="M15 5V3H3v12h2" />
              </>
            )}
          </svg>
        </button>
        <span role="status">
          {status === "copied"
            ? t("ایمیل کپی شد", "Email copied")
            : status === "select"
              ? t(
                  "متن انتخاب شد. آن را کپی کنید.",
                  "Address selected. Copy it manually.",
                )
              : ""}
        </span>
      </div>
    </section>
  );
}
