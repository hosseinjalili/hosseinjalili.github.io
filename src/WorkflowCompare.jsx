import React, { useRef, useState } from "react";
import { useLanguage } from "./locale";
import pairs from "./pargar.json";
import "./compare.css";

export default function WorkflowCompare() {
  const { lang, t } = useLanguage();
  const [idx, choose] = useState(0),
    [split, set] = useState(34),
    [version, show] = useState("after"),
    [zoom, magnify] = useState(false);
  const dialog = useRef(null),
    scroller = useRef(null);
  const pair = pairs[idx],
    title = (item) => t(item.title, item.titleEn),
    name = title(pair);
  const number = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en");
  const select = (i) => {
    choose(i);
    set(i === 0 || i === 2 ? 34 : 50);
  };
  function expand(which) {
    show(which);
    magnify(false);
    dialog.current.showModal();
  }
  function resize() {
    const box = scroller.current;
    magnify(!zoom);
    requestAnimationFrame(() => {
      box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
      box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
    });
  }
  const label = t("مقایسهٔ دو نسخه", "Compare the two versions");
  return (
    <section className="compare" aria-label={label}>
      <div className="pair-header">
        <h2 tabIndex={-1}>{t("از OFM به BPMS", "From OFM to BPMS")}</h2>
        <p>
          {t(
            "خط جداکننده را جابه‌جا کنید یا برای دیدن جزئیات، یکی از دو نسخه را باز کنید.",
            "Drag the divider or open either version to see the details.",
          )}
        </p>
      </div>
      <div className="pair-layout">
        <div
          className="pair-index"
          role="group"
          aria-label={t("بخش‌های مقایسه", "Comparison views")}
        >
          {pairs.map((item, i) => (
            <button
              type="button"
              key={item.before}
              aria-pressed={i === idx}
              onClick={() => select(i)}
            >
              <small>{number.format(i + 1).padStart(2, t("۰", "0"))}</small>
              {title(item)}
            </button>
          ))}
        </div>
        <figure>
          <div className="pair-mobile">
            <button
              onClick={() => select((idx + pairs.length - 1) % pairs.length)}
              aria-label={t("مقایسهٔ قبلی", "Previous comparison")}
            >
              {t("→", "←")}
            </button>
            <select
              value={idx}
              onChange={(e) => select(+e.target.value)}
              aria-label={t("نمای انتخابی", "Selected view")}
            >
              {pairs.map((item, i) => (
                <option value={i} key={item.before}>
                  {number.format(i + 1)} · {title(item)}
                </option>
              ))}
            </select>
            <button
              onClick={() => select((idx + 1) % pairs.length)}
              aria-label={t("مقایسهٔ بعدی", "Next comparison")}
            >
              {t("←", "→")}
            </button>
          </div>
          <div
            className="pair-canvas"
            dir="ltr"
            style={{ "--split": split + "%" }}
          >
            <img decoding="async" fetchPriority="low" loading="lazy" src={pair.after} alt={"BPMS · " + name} draggable="false" />
            <img decoding="async" fetchPriority="low" loading="lazy" src={pair.before} alt={"OFM · " + name} draggable="false" />
            <div className="pair-line" aria-hidden="true">
              <span>‹ ›</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={split}
              onChange={(e) => set(+e.target.value)}
              aria-label={label}
              aria-valuetext={
                "OFM " +
                number.format(split) +
                "% · BPMS " +
                number.format(100 - split) +
                "%"
              }
            />
          </div>
          <div className="pair-tools" dir="ltr">
            {["before", "after"].map((v) => (
              <button
                type="button"
                key={v}
                onClick={() => expand(v)}
                aria-haspopup="dialog"
                dir={lang === "fa" ? "rtl" : "ltr"}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6" />
                </svg>
                {v === "before"
                  ? t("نسخهٔ قبلی · OFM", "OFM · Before")
                  : t("نسخهٔ جدید · BPMS", "BPMS · After")}
              </button>
            ))}
          </div>
          <figcaption aria-live="polite">
            {t(pair.note, pair.noteEn)}
          </figcaption>
        </figure>
      </div>
      <dialog ref={dialog} className="pair-modal" aria-label={name}>
        <div className="pair-toolbar">
          <div dir="ltr">
            {["before", "after"].map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={version === v}
                onClick={() => show(v)}
              >
                {v === "before" ? "OFM" : "BPMS"}
              </button>
            ))}
          </div>
          <span>{name}</span>
          <button onClick={resize} aria-pressed={zoom}>
            {zoom ? t("اندازهٔ صفحه", "Fit") : t("بزرگ‌نمایی", "Zoom in")}
          </button>
          <button
            onClick={() => dialog.current.close()}
            aria-label={t("بستن", "Close")}
          >
            ×
          </button>
        </div>
        <div
          ref={scroller}
          tabIndex="0"
          className={"pair-zoom" + (zoom ? " magnified" : "")}
          dir="ltr"
        >
          <img
            loading="lazy"
            src={pair[version]}
            alt={(version === "before" ? "OFM" : "BPMS") + " · " + name}
            onClick={resize}
          />
        </div>
      </dialog>
    </section>
  );
}
