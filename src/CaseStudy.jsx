import React, { useRef, useState } from "react";
import { useLanguage, Link } from "./locale";
import { studies, projectPath } from "./content";
import { ProjectLink, httpsUrl } from "./Portfolio";
import "./cases.css";
import WorkflowCompare from "./WorkflowCompare";

function GalleryArrow({ right }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={right ? "M3 10h14m-5-5 5 5-5 5" : "M17 10H3m5-5-5 5 5 5"} />
    </svg>
  );
}

function Gallery({ project }) {
  const { lang, t } = useLanguage();
  const pictures = project.gallery;
  const [position, setPosition] = useState(0);
  const overlay = useRef(null);
  const touch = useRef(null);
  const many = pictures.length > 1;
  const triptych = project.isGame && pictures.length === 3;
  const selected = pictures[position];
  const caption = (p) => t(p.caption, p.captionEn);
  const step = (amount) =>
    setPosition((n) => (n + amount + pictures.length) % pictures.length);
  const enlarge = (i) => {
    setPosition(i);
    overlay.current.showModal();
  };
  const previous = t("تصویر قبلی", "Previous image"),
    next = t("تصویر بعدی", "Next image");
  const preview = (pic, index) => (
    <button
      type="button"
      key={triptych ? index : "single"}
      className="case-shot"
      aria-haspopup="dialog"
      aria-label={t("بزرگ‌نمایی ", "Enlarge ") + caption(pic)}
      onClick={() => enlarge(index)}
    >
      <img fetchPriority={index === 0 ? "high" : "auto"} src={pic.image} alt={caption(pic)} />
    </button>
  );
  const count = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en");
  const controls = many && (
    <div className="case-pager">
      <button onClick={() => step(-1)} aria-label={previous}>
        <GalleryArrow right={lang === "fa"} />
      </button>
      <span>
        {count.format(position + 1)} / {count.format(pictures.length)}
      </span>
      <button onClick={() => step(1)} aria-label={next}>
        <GalleryArrow right={lang === "en"} />
      </button>
    </div>
  );
  return (
    <figure className="case-gallery">
      <div className={"case-stage" + (triptych ? " game-triptych" : "")}>
        {triptych
          ? [1, 0, 2].map((i) => preview(pictures[i], i))
          : preview(selected, position)}
        <span className="expand-mark" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6" />
          </svg>
        </span>
      </div>
      <figcaption>
        {triptych ? (
          <span>
            {t(
              "تنظیمات، رقابت و نتیجهٔ یک بازی آزمایشی",
              "Setup, gameplay and results from a test match",
            )}
          </span>
        ) : (
          <>
            <span aria-live="polite">{caption(selected)}</span>
            {controls}
          </>
        )}
      </figcaption>
      <dialog
        className="case-view"
        ref={overlay}
        aria-label={t("تصاویر پروژه", "Project gallery")}
        onClick={(e) => {
          if (e.target === overlay.current) overlay.current.close();
        }}
        onKeyDown={(e) => {
          if (many && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            step(e.key === t("ArrowLeft", "ArrowRight") ? 1 : -1);
          }
        }}
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchEnd={(e) => {
          if (!touch.current || !many) return;
          const dx = e.changedTouches[0].clientX - touch.current.clientX;
          const dy = e.changedTouches[0].clientY - touch.current.clientY;
          touch.current = null;
          if (Math.abs(dx) > Math.max(60, Math.abs(dy) * 1.5))
            step((dx > 0 ? 1 : -1) * t(1, -1));
        }}
      >
        <button
          className="dismiss"
          aria-label={t("بستن", "Close")}
          onClick={() => overlay.current.close()}
        >
          ×
        </button>
        <img loading="lazy" src={selected.image} alt={caption(selected)} />
        <div className="case-caption">
          <span aria-live="polite">{caption(selected)}</span>
          {controls}
        </div>
      </dialog>
    </figure>
  );
}

export default function CaseStudy({ project: p }) {
  const { t } = useLanguage();
  const source = httpsUrl(p.source);
  const next = studies[(studies.indexOf(p) + 1) % studies.length];
  return (
    <article className="wrap case" data-project={p.slug}>
      <Link className="case-back" href="/projects/">
        <span aria-hidden="true">{t("→", "←")}</span>
        {t("همهٔ پروژه‌ها", "All projects")}
      </Link>
      <header className="case-lead">
        <div className="case-intro">
          <p className="case-kicker">{t(p.role, p.roleEn)}</p>
          <h1>
            {t(p.title, p.titleEn)}
            <em>.</em>
          </h1>
          <p>{t(p.summary, p.summaryEn)}</p>
          {p.stack?.length > 0 && (
            <ul
              className="case-tech"
              aria-label={t("فناوری‌ها", "Technologies")}
            >
              {p.stack.map((x) => (
                <li dir="ltr" key={x}>
                  {x}
                </li>
              ))}
            </ul>
          )}
          <ProjectLink project={p} detail />
          {p.slug === "pargar-bpms" && (
            <button
              className="case-jump"
              onClick={() => {
                const target = document.querySelector(".pair-header h2");
                target.focus({ preventScroll: true });
                target
                  .closest("section")
                  .scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "instant"
                      : "smooth",
                  });
              }}
            >
              {t("مقایسهٔ دو نسخه", "Compare versions")}{" "}
              <span aria-hidden="true">↓</span>
            </button>
          )}
        </div>
        {p.gallery?.length > 0 && <Gallery project={p} />}
      </header>
      {p.slug === "pargar-bpms" && <WorkflowCompare />}
      <div className="case-main">
        <aside>
          <h2>{t("نقش من", "My role")}</h2>
          <p>{t(p.description, p.descriptionEn)}</p>
          {source && (
            <a
              className="case-source"
              href={source}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("معرفی و تصاویر در فیوسافت", "Project and images at FuSoft")} ↗
            </a>
          )}
          {p.slug === "rana-story" && (
            <a
              className="case-source"
              href={httpsUrl(p.website)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("نمای کتاب از رعنا استوری", "Reader image from Rana Story")} ↗
            </a>
          )}
        </aside>
        <div className="case-story">
          {p.story.map((section, i) => (
            <section key={i}>
              <h2>{t(section.title, section.titleEn)}</h2>
              <p>{t(section.body, section.bodyEn)}</p>
            </section>
          ))}
        </div>
      </div>
      {next && next !== p && (
        <Link href={projectPath(next)} className="case-next">
          <span>{t("پروژهٔ بعدی", "Next project")}</span>
          <strong>
            {t(next.title, next.titleEn)}
            <span aria-hidden="true">{t("←", "→")}</span>
          </strong>
        </Link>
      )}
    </article>
  );
}
