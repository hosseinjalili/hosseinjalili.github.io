import React, { useId } from "react";
import { MediaImage } from "./media";

// Diagrams share a drawing grid. No product screenshots or client data.
function Workflow() {
  return (
    <g stroke="#ffe5ba" strokeWidth="2" fill="none" strokeLinejoin="round">
      <circle cx="240" cy="138" r="107" opacity=".28" strokeDasharray="4 5" />
      <circle cx="240" cy="138" r="119" opacity=".2" strokeWidth="1" />
      <path d="M0 138H79M133 138H199M281 138H348M400 138H480M240 97V62H372V110M240 179V216H372V166" />
      <path
        fill="#ffcd91"
        stroke="none"
        d="M185 132l12 6-12 6zM333 132l12 6-12 6zM366 95h12l-6 12zM366 181h12l-6-12z"
      />
      <circle cx="105" cy="138" r="27" fill="#762e2b" />
      <circle cx="105" cy="138" r="16" fill="#ffcb98" stroke="none" />
      <path d="M240 97l41 41-41 41-41-41Z" fill="#fcc999" />
      <path d="M230 128l20 20m0-20-20 20" stroke="#802f27" strokeWidth="5" />
      <rect x="346" y="111" width="53" height="54" rx="10" fill="#752e2b" />
      <path d="M362 138l8 8 14-18" strokeWidth="4" />
      <rect x="281" y="43" width="52" height="38" rx="5" fill="#f8e1bc" />
      <path d="M292 56h30m-30 7h21m-21 7h25" stroke="#893831" />
      <circle cx="307" cy="216" r="11" fill="#752e2b" />
      <circle cx="307" cy="216" r="4" fill="#ffcb98" />
    </g>
  );
}

function Shelf() {
  return (
    <g stroke="#163d3c" strokeWidth="2" strokeLinejoin="round">
      <path fill="#0f302e" opacity=".5" d="M42 223l142-67 235 27-136 78z" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${i * -47})`}>
          <path d="M112 189l171-57 85 32-170 61z" fill="#bcd1b8" />
          <path d="M112 189l86 36 170-61v10l-170 61-86-36z" fill="#78a398" />
          <path d="M198 225v10" />
          {[0, 1, 2].map((j) => (
            <g key={j} transform={`translate(${j * 52} ${-j * 18.5})`}>
              <path d="M144 155l42-14 47 18-42 15z" fill="#fff0cf" />
              <path d="M144 155l47 19v34l-47-20z" fill="#cfab7e" />
              <path
                d="M191 174l42-15v34l-42 15z"
                fill={i === 1 && j === 1 ? "#ec844e" : "#eccf99"}
              />
              <path d="M202 181l19-7m-19 12l12-4" opacity=".7" />
            </g>
          ))}
        </g>
      ))}
      <path
        d="M100 96v-34h43M100 185v32h38M343 27h43v34M386 165v30h-36"
        stroke="#f5dfb5"
        fill="none"
      />
      <path d="M75 186L400 70" stroke="#fff4bb" strokeWidth="3" />
      <circle cx="269" cy="117" r="6" fill="#fff4bb" stroke="none" />
    </g>
  );
}

function Story() {
  return (
    <g>
      <circle cx="242" cy="135" r="103" fill="#f5b35e" />
      <circle
        cx="240"
        cy="135"
        r="116"
        fill="none"
        stroke="#fbe2aa"
        strokeDasharray="2 5"
      />
      <path d="M195 46a44 44 0 1 0 57 48 48 48 0 0 1-57-48" fill="#fff3cd" />
      <path
        d="M62 183Q124 159 170 174T286 159T419 172L480 206V270H0v-63Z"
        fill="#9a4332"
      />
      <path
        d="M0 234Q104 200 169 211T341 197Q426 174 480 216V270H0Z"
        fill="#69302e"
      />
      <g fill="#8d3e34">
        <path d="M214 186v-56h15v-17l18-15 16 15v17h24V87l12-18 12 18v54h17v42z" />
        <path d="M266 170v-57q0-24 13-30 13 8 13 30v57z" />
      </g>
      <path
        d="M243 165v-22q6-11 12 0v22M297 115V99q3-8 6 0v16"
        fill="#fdcf7d"
      />
      <path
        d="M87 177q93-6 153 29 47-30 153-29l-21 43q-77-6-132 14-54-19-132-14z"
        fill="#421f26"
        stroke="#f3b778"
        strokeWidth="3"
      />
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(480 0) scale(-1 1)" : ""}
        >
          <path d="M103 168q81-6 137 32v29q-62-25-125-18z" fill="#e9ae71" />
          <path d="M100 156q76-11 140 44v24q-50-37-132-29z" fill="#fff0ce" />
          <path d="M132 134q67 9 108 66v24q-29-39-91-59z" fill="#ffdb95" />
          <path
            d="M114 200q72-6 126 26m-124-21q65-4 124 23"
            stroke="#a05134"
            fill="none"
          />
        </g>
      ))}
      <path
        fill="#fff1bb"
        d="M120 63l4 13 13 4-13 4-4 13-4-13-13-4 13-4zm240 18 4 13 13 4-13 4-4 13-4-13-13-4 13-4zM259 34l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"
      />
    </g>
  );
}

export default function ProjectDiagram({ project }) {
  const pattern = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (project.cover)
    return <MediaImage src={project.cover} alt="" decoding="async" />;
  return (
    <svg
      className={"plate plate-" + (project.illustration || "default")}
      aria-hidden="true"
      viewBox="0 0 480 270"
    >
      <defs>
        <pattern
          id={pattern}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="12" cy="12" r="1" fill="#fff0c6" opacity=".35" />
        </pattern>
      </defs>
      <rect width="480" height="270" fill={`url(#${pattern})`} />
      {project.illustration === "shelf" ? (
        <Shelf />
      ) : project.illustration === "rana" ? (
        <Story />
      ) : (
        <Workflow />
      )}
    </svg>
  );
}
