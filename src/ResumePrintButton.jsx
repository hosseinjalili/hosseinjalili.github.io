import React, { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import ResumePrint from "../scripts/ResumePrint";
import printCss from "../scripts/resume-print.css?raw";
import { useLanguage } from "./locale";

// The regular page stays mounted when the print dialog opens or is cancelled.
// Use the PDF layout alone for both the print button and the browser's Ctrl+P.
const paperCss = `
  ${printCss}
  :root { --scale: 1.11; }
  body { font-family: Vazirmatn, "Vazirmatn Variable", sans-serif; }
  #root { display: none; }
`;

export default function ResumePrintButton({ children }) {
  const { lang } = useLanguage();
  const [ready, setReady] = useState(false);
  const [origin, setOrigin] = useState(null);

  useLayoutEffect(() => {
    const layout = document.querySelector("style[data-site-layout]");
    if (layout) layout.media = "not print";
    setOrigin(location.origin);
    return () => {
      if (layout) layout.removeAttribute("media");
    };
  }, []);

  // Hidden sheets do not cause a font request. Decode the embedded faces
  // before the first print, so the dialog never races the font loader.
  async function prepareFonts() {
    const faces = Array.from(document.fonts).filter(f => f.family === "Vazirmatn");
    await Promise.allSettled(faces.map(face => face.load()));
    setReady(true);
  }

  return (
    <>
      <button
        type="button"
        className="textlink"
        disabled={!ready}
        aria-busy={!ready}
        onClick={() => window.print()}
      >
        {children}
      </button>
      {origin && createPortal(
        <div className="resume-paper">
          <style media="not print">{".resume-paper { display: none; }"}</style>
          <style media="print">{paperCss}</style>
          <link
            rel="stylesheet"
            href="/resume/print-fonts.css"
            onLoad={prepareFonts}
            onError={() => setReady(true)}
          />
          <ResumePrint lang={lang} origin={origin} />
        </div>,
        document.body,
      )}
    </>
  );
}
