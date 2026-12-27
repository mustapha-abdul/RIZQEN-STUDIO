import React from "react";

export function Logo({ size = 32 }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" style={{ flex: "0 0 auto" }}>
    <rect width="40" height="40" rx="11" fill="#10231c" stroke="#ffffff22" />
    <path d="M13 30V11h8a6.25 6.25 0 0 1 0 12.5H13M21 23.5L28 30" fill="none" stroke="#f6f5f1" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="31" cy="10" r="3.5" fill="#c8f169" />
  </svg>;
}

// Small layout sketches for the starting directions.
const SKETCH = {
  "SaaS & Tech": ["#e4ecff", "#3451c7", <><rect x="10" y="16" width="44" height="6" rx="3" /><rect x="10" y="27" width="30" height="4" rx="2" opacity=".35" /><rect x="70" y="14" width="40" height="42" rx="5" opacity=".18" /><path d="M76 46l9-10 8 5 11-17" fill="none" stroke="currentColor" strokeWidth="3" /></>],
  "Agency & Creative": ["#ffe8df", "#c4481f", <><circle cx="82" cy="32" r="22" opacity=".25" /><circle cx="96" cy="42" r="12" /><rect x="10" y="18" width="46" height="9" rx="2" /><rect x="10" y="31" width="34" height="9" rx="2" /></>],
  "E-Commerce": ["#e3f3e9", "#12704c", <>{[10, 46, 82].map((x) => <g key={x}><rect x={x} y="12" width="28" height="30" rx="4" opacity=".22" /><rect x={x} y="47" width="20" height="4" rx="2" /><rect x={x} y="55" width="12" height="3" rx="1.5" opacity=".4" /></g>)}</>],
  "Portfolio": ["#efe9fb", "#5b3da8", <><rect x="10" y="10" width="42" height="50" rx="4" opacity=".25" /><rect x="58" y="10" width="52" height="23" rx="4" /><rect x="58" y="38" width="24" height="22" rx="4" opacity=".45" /><rect x="87" y="38" width="23" height="22" rx="4" opacity=".25" /></>],
  "Local Business": ["#fdf1cf", "#8a6200", <><path d="M14 28l8-15h76l8 15z" /><rect x="20" y="31" width="80" height="29" opacity=".2" /><rect x="52" y="38" width="16" height="22" rx="2" /></>]
};

export function Sketch({ name }) {
  const [bg, color, shapes] = SKETCH[name];
  return <svg viewBox="0 0 120 70" aria-hidden="true" style={{ background: bg, color }} fill="currentColor">{shapes}</svg>;
}
