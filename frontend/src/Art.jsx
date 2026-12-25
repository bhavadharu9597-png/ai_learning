import React from "react";
export function Art() {
  const pt = (i, j) => [
    i * 10 + 3 * j - 35,
    130 +
      j * 5 +
      Math.sin(i * 0.14 + j * 0.09) * 43 +
      Math.cos(j * 0.15 + i * 0.04) * 25 -
      i * 1.45,
  ];
  return (
    <svg
      className="art"
      viewBox="0 0 500 278"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="glow">
          <stop stopColor="#7862ed" />
          <stop offset=".52" stopColor="#beabff" />
          <stop offset="1" stopColor="#60e2eb" />
        </linearGradient>
      </defs>
      {Array.from({ length: 35 }, (_, j) => (
        <polyline
          key={j}
          points={Array.from({ length: 62 }, (_, i) => pt(i, j).join(",")).join(
            " ",
          )}
          fill="none"
          stroke="url(#glow)"
          strokeWidth=".9"
          opacity={0.85 - j * 0.015}
        />
      ))}
      {Array.from({ length: 72 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 113) % 500}
          cy={(i * i * 17) % 278}
          fill="#cec6ff"
          opacity=".65"
          r={i % 3 === 0 ? 1.5 : 0.7}
        />
      ))}
    </svg>
  );
}
