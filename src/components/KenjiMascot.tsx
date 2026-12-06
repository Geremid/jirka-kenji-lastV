"use client";

import { useId } from "react";

export type KenjiState = "idle" | "greet" | "think" | "reco";

/**
 * Kenji V1.0 según la lámina conceptual: cuerpo blanco cálido, capucha y aletas rojas, acabado mate.
 * Estados (KEN-04): reposo y recomendando con ojos felices; saludo con ojos abiertos; pensando con mirada curiosa.
 */
export function KenjiMascot({ state = "idle", className = "" }: { state?: KenjiState; className?: string }) {
  const u = useId().replace(/:/g, "");
  return (
    <span className={`st-${state} ${className}`} style={{ display: "contents" }}>
      <svg className="kenji" viewBox="0 0 140 112" aria-hidden>
        <defs>
          <radialGradient id={`${u}b`} cx="64%" cy="36%" r="72%">
            <stop offset="0" stopColor="#FFFAF3" /><stop offset=".62" stopColor="#F5EADC" /><stop offset="1" stopColor="#DFCAB5" />
          </radialGradient>
          <linearGradient id={`${u}r`} x1="0" y1="0" x2=".3" y2="1">
            <stop offset="0" stopColor="#DE2C3D" /><stop offset="1" stopColor="#AE1828" />
          </linearGradient>
          <clipPath id={`${u}c`}><ellipse cx="84" cy="58" rx="44" ry="38" /></clipPath>
          <clipPath id={`${u}m`}><path d="M100 64 Q109 77 118 64 Z" /></clipPath>
        </defs>
        <ellipse className="k-shadow" cx="84" cy="108" rx="30" ry="3.2" fill="#000" opacity=".12" />
        <g className="k-all">
          <g className="k-tail">
            <path d="M44 55 C34 40 20 31 4 30 C11 42 15 51 19 58 C15 65 11 75 4 87 C20 86 34 76 44 62 Z" fill={`url(#${u}b)`} />
            <path d="M44 56 C36 50 28 50 19 58 C28 66 36 66 44 61 Z" fill={`url(#${u}r)`} />
            <path d="M4 30 C9 36 12 41 14 46 C10 41 7 37 4 30Z M4 87 C9 81 12 76 14 71 C10 76 7 80 4 87Z" fill="#C11F31" opacity=".85" />
          </g>
          <path d="M64 25 C68 11 84 4 100 8 C90 12 86 18 85 23 Z" fill={`url(#${u}r)`} />
          <ellipse cx="84" cy="58" rx="44" ry="38" fill={`url(#${u}b)`} />
          <g clipPath={`url(#${u}c)`}>
            <path d="M36 14 L122 14 C106 22 95 33 91 47 C76 43 58 50 40 68 L36 68 Z" fill={`url(#${u}r)`} />
          </g>
          <path className="k-fin" d="M82 70 C71 78 69 92 75 101 C86 97 94 87 93 76 Z" fill={`url(#${u}b)`} stroke="#E2CDB7" strokeWidth="1" />
          <path d="M97 91 C95 101 99 107 106 107 C108 100 106 95 103 89 Z" fill={`url(#${u}r)`} />
          <g className="k-happy" fill="none" stroke="#141414" strokeLinecap="round">
            <path d="M95 51 q6 -7.5 12 0" strokeWidth="3.6" /><path d="M116 48 q4 -5.5 8 0" strokeWidth="3" />
          </g>
          <g className="k-open">
            <circle cx="101" cy="48" r="5.2" fill="#141414" /><circle cx="102.9" cy="46.1" r="1.7" fill="#fff" />
            <circle cx="120" cy="46" r="3.9" fill="#141414" /><circle cx="121.3" cy="44.6" r="1.3" fill="#fff" />
          </g>
          <g className="k-smile">
            <path d="M100 64 Q109 77 118 64 Z" fill="#7A1220" />
            <g clipPath={`url(#${u}m)`}><ellipse cx="110" cy="74" rx="7" ry="4.6" fill="#E65A6B" /></g>
          </g>
          <ellipse className="k-o" cx="111" cy="66" rx="2.4" ry="3" fill="#7A1220" />
        </g>
      </svg>
    </span>
  );
}
