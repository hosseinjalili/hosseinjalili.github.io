import React from "react";
import {
  profile,
  portfolio,
  metadata,
  studyAt,
  formatDate,
} from "../src/content";
import { focusAreas } from "../src/resume";

export function model(path, lang, posts) {
  const t = (fa, en) => (lang === "fa" ? fa : en);
  const project = studyAt(path),
    post = posts.find((p) => p.url === path);
  const author = t(profile.name, profile.englishName);
  const job = t(portfolio.title, portfolio.titleEn);
  const home = path === "/",
    resume = path === "/resume/",
    about = path === "/about/";
  const heading = home
    ? author
    : (
        post?.title ||
        (project && t(project.title, project.titleEn)) ||
        metadata(path, posts, lang).title.split(" | ")[0]
      ).trim();
  const kind =
    project?.slug ||
    post?.slug ||
    (post ? "entry" : path.split("/")[1] || "home");
  const label = project
    ? t("پروژه", "Project")
    : post
      ? t("روزمرگی‌ها", "Journal")
      : t("وب‌سایت شخصی", "Portfolio");
  const info = project
    ? t(project.role, project.roleEn)
    : post
      ? formatDate(post.date, lang)
      : home || about
        ? job
        : resume
          ? focusAreas.join("  ·  ")
          : "";
  const images = project?.gallery?.map((g) => g.image) ?? [];
  let sources = [];
  if (project)
    sources = project.cover
      ? [project.cover, ...images.slice(0, 1)]
      : images.slice(0, 3);
  if (post) sources = [post.cover];
  if (path === "/projects/")
    sources = portfolio.projects
      .filter((x) => x.featured)
      .map((x) => x.cover || x.gallery?.[0]?.image)
      .filter(Boolean)
      .slice(0, 3);
  return {
    kind,
    label,
    heading,
    author,
    info,
    sources,
    textDir: post?.language === "fa" || lang === "fa" ? "rtl" : "ltr",
    custom: !!project?.cover,
    alt: [heading, info, home ? "" : author].filter(Boolean).join(" · "),
  };
}

function Landscape({ kite }) {
  return (
    <svg viewBox="0 0 540 630" className="land">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={kite ? "#326880" : "#ad5347"} />
          <stop offset="1" stopColor={kite ? "#ffdfac" : "#ffd494"} />
        </linearGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0H540V630H0Z" />
      <circle cx="324" cy="236" r="144" fill="#ffdc9d" />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d="M-20 456 Q90 341 225 424 T570 364 V690 H-20Z"
          fill={["#b66145", "#794043", "#462c40", "#251f32"][i]}
          transform={`translate(0 ${55 * i})`}
        />
      ))}
      {kite ? (
        <g>
          <path
            d="M336 173C295 318 112 243 190 344C252 425 80 494 10 465"
            fill="none"
            stroke="#fff0cb"
            strokeWidth="3"
          />
          <g transform="rotate(20 336 174)">
            <path d="M336 54 447 150 336 302 225 150Z" fill="#ae3132" />
            <path d="M336 54V150H225ZM447 150H336V302Z" fill="#e87849" />
            <path
              d="M336 54V302M225 150H447"
              stroke="#ffe1a2"
              strokeWidth="3"
            />
          </g>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={
                [
                  "translate(175 302) rotate(66)",
                  "translate(204 367) rotate(70)",
                  "translate(134 459) rotate(-30)",
                ][i]
              }
              d="M-17-12 17 12V-12L-17 12Z"
              fill="#ffceb0"
            />
          ))}
        </g>
      ) : (
        <g fill="#251d2b">
          {[
            "translate(310 241) rotate(-14)",
            "translate(136 325) rotate(10) scale(.47)",
            "translate(116 154) rotate(-10) scale(.3)",
          ].map((x) => (
            <g key={x} transform={x}>
              <path d="M-162-77Q-62-61-7-12Q9-21 23-15L48-10 25-4Q62-28 137-103Q115-43 53-3Q33 12 12 21L-33 104 -21 41 -70 73 -18 9Q-45-25-162-77Z" />
              <path fill="#ffdb9c" d="M-8 3Q12 6 28-3L4 16Z" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function Graphic({ kind }) {
  if (kind === "Hope" || kind === "Swallow")
    return <Landscape kite={kind === "Hope"} />;
  if (kind === "fundamental-analysis")
    return (
      <svg viewBox="0 0 540 630" className="land">
        <g stroke="#d3e6ca" opacity=".2">
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M0 ${110 + i * 58}H540 M${65 + i * 58} 55V580`} />
          ))}
        </g>
        {[180, 236, 215, 300, 355, 270, 343, 410].map((h, i) => (
          <g
            key={i}
            transform={`translate(${64 + i * 58} ${560 - h})`}
            fill={i % 3 === 2 ? "#f59163" : "#e1eece"}
          >
            <rect x="-15" y="-53" width="30" height={i % 2 ? 105 : 78} rx="3" />
            <rect width="3" x="-1.5" y="-85" height="166" />
          </g>
        ))}
        <path
          d="M33 510Q163 340 235 364T507 176"
          fill="none"
          stroke="#ffb25d"
          strokeWidth="6"
        />
      </svg>
    );
  const color =
    { tags: "#e5ad50", categories: "#e28a67", posts: "#f5c087" }[kind] ||
    "#ffcb80";
  return (
    <svg className="land" viewBox="0 0 540 630">
      <circle cx="285" cy="284" r="201" fill={color} />
      {[0, 1, 2, 3].map((i) => (
        <g
          key={i}
          transform={`translate(0 ${-i * 10})`}
          stroke="#482633"
          strokeWidth="4"
          strokeLinejoin="round"
        >
          <path
            d="M75 252Q151 202 270 273Q384 203 465 252V462Q368 417 270 486Q173 417 75 462Z"
            fill="#fff0cf"
          />
          <path d="M270 274V484" fill="none" />
        </g>
      ))}
      <g fill="none" stroke="#95553f" strokeWidth="5" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d="M112 265Q162 246 231 279M309 279Q372 247 421 265"
            transform={`translate(0 ${29 * i})`}
          />
        ))}
      </g>
      <path d="M378 204L413 205V332L395 317 378 334Z" fill="#ae302b" />
    </svg>
  );
}

function Artwork({ kind, pictures: imgs, portrait, custom }) {
  if (["home", "about", "resume"].includes(kind))
    return (
      <div className="portrait">
        <img src={portrait} />
      </div>
    );
  if (!imgs.length) return <Graphic kind={kind} />;
  if (custom) return <img className="single" src={imgs[0]} />;
  if (kind === "vajehbaz" && imgs.length === 3)
    return (
      <div className="phones">
        {[1, 0, 2].map((i) => (
          <img key={i} src={imgs[i]} />
        ))}
      </div>
    );
  if (
    ["pargar-bpms", "projects", "rana-story"].includes(kind) &&
    imgs.length > 1
  )
    return (
      <div className="decks">
        {[1, 0].map((i) => (
          <img src={imgs[i]} key={i} />
        ))}
      </div>
    );
  if (kind === "assessment" && imgs[1])
    return <img className="single chart" src={imgs[1]} />;
  if (["smart-shelf", "varanegar", "Yonus88"].includes(kind))
    return <img className="single" src={imgs[0]} />;
  return <img className="bleed" src={imgs[0]} />;
}

export default function ShareCover(props) {
  const { kind, label, heading, author, info } = props;
  return (
    <main data-kind={kind}>
      <article>
        <header>
          <b dir="ltr">
            hj<span>.</span>
          </b>
          <div>{label}</div>
        </header>
        <section>
          <h1 data-fit="" dir={props.textDir}>
            {heading}
          </h1>
          {info && (
            <p data-fit="" dir="auto">
              {info}
            </p>
          )}
        </section>
        <footer>
          <i />
          {kind === "home" ? (
            <bdi dir="ltr">{focusAreas.join("  ·  ")}</bdi>
          ) : (
            author
          )}
        </footer>
      </article>
      <aside dir="ltr">
        <Artwork {...props} />
      </aside>
    </main>
  );
}
