import { useId, type ReactNode } from "react";
import type { Coat } from "@/lib/types";

const HEAD =
  "M9 7c0-3 3-4 5-2l11 9c5-1 9-1 14 0l11-9c2-2 5-1 5 2v24c0 15-10 25-23 25S9 46 9 31z";

// Rayas de atigrado, con la "M" que estos gatos llevan en la frente.
const stripes = (color: string) => (
  <g fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 24v-8l8 7 8-7v8" />
    <path d="M8 32l8 2M8 41l9-1M56 32l-8 2M56 41l-9-1" />
  </g>
);

const LOOKS: Record<Coat, { base: string; line: string; eyes: string; marks?: ReactNode }> = {
  atigrado: { base: "#b79f82", line: "#2f2620", eyes: "#d8e07a", marks: stripes("#5f4b38") },
  naranja: { base: "#f0a04b", line: "#4a2708", eyes: "#fbe9a6", marks: stripes("#cb6f20") },
  negro: { base: "#2a2c37", line: "#e6e8f0", eyes: "#f0c53a" },
  blanco: { base: "#ffffff", line: "#22252b", eyes: "#8cc3ea" },
  gris: { base: "#8f9bad", line: "#1f2734", eyes: "#f3cf5b" },
  esmoquin: {
    base: "#2a2c37",
    line: "#e6e8f0",
    eyes: "#cfe06a",
    marks: <path d="M32 24c3 8 6 10 14 16v20H18V40c8-6 11-8 14-16z" fill="#fff" />,
  },
  calico: {
    base: "#ffffff",
    line: "#22252b",
    eyes: "#d8e07a",
    marks: (
      <>
        <path d="M4 0h24c2 10 0 18-5 24-6 5-13 4-19 2z" fill="#ee9a45" />
        <path d="M38 0h24v36c-8 2-16-1-19-9-3-7-4-17-5-27z" fill="#34333c" />
      </>
    ),
  },
  siames: {
    base: "#f1e6d6",
    line: "#33241f",
    eyes: "#7cc0f0",
    marks: (
      <>
        <path d="M4 0h18l4 14-14 12-8-2zM60 0H42l-4 14 14 12 8-2z" fill="#66503f" />
        <ellipse cx="32" cy="44" rx="13" ry="13" fill="#8a6f5b" />
      </>
    ),
  },
};

const LIGHT_COATS: Coat[] = ["blanco", "calico", "siames"];

/** Cara de gato decorativa; el nombre siempre va en texto al lado. */
export function CatFace({ coat, awake = false, className }: { coat: Coat; awake?: boolean; className?: string }) {
  const clip = useId();
  const look = LOOKS[coat];
  // En el calicó, el ojo derecho cae sobre la mancha negra.
  const rightLine = coat === "calico" ? "#e6e8f0" : look.line;
  const muzzle = coat === "esmoquin" ? "#22252b" : look.line;
  return (
    <svg viewBox="4 2 56 56" className={`michi ${className ?? ""}`} data-despierto={awake} aria-hidden="true">
      <clipPath id={clip}>
        <path d={HEAD} />
      </clipPath>
      <path d={HEAD} fill={look.base} />
      <g clipPath={`url(#${clip})`}>{look.marks}</g>
      {/* Sobre la página blanca, un pelaje claro necesita contorno para verse. */}
      {LIGHT_COATS.includes(coat) && <path d={HEAD} fill="none" stroke="#a9b0ba" strokeWidth="1.8" />}
      <g className="ojos-cerrados" fill="none" strokeWidth="2.6" strokeLinecap="round">
        <path d="M17 34q4.5 4 9 0" stroke={look.line} />
        <path d="M38 34q4.5 4 9 0" stroke={rightLine} />
      </g>
      <g className="ojos-abiertos">
        <circle cx="21.5" cy="34" r="5" fill={look.eyes} stroke={look.line} strokeWidth="1.5" />
        <circle cx="42.5" cy="34" r="5" fill={look.eyes} stroke={rightLine} strokeWidth="1.5" />
        <ellipse cx="21.5" cy="34" rx="1.7" ry="3.7" fill="#14161f" />
        <ellipse cx="42.5" cy="34" rx="1.7" ry="3.7" fill="#14161f" />
      </g>
      <path d="M29 42h6l-3 3.5z" fill="#f08fa0" />
      <path d="M32 45.5v2q-3 3.5-6 1M32 47.5q3 3.5 6 1" fill="none" stroke={muzzle} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
