import { useMemo } from "react";

/**
 * Guilloche linework, the engraved pattern on banknotes, passports and degree
 * certificates. Generated once per parameter set and cached at module level.
 * Purely decorative: always aria-hidden and pointer-events-none.
 */

const cache = new Map<string, string[]>();

function rosettePaths(
  curves: number,
  lobes: number,
  inner: number,
  amp: number,
  steps: number
): string[] {
  const key = `r:${curves}:${lobes}:${inner}:${amp}:${steps}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const out: string[] = [];
  for (let i = 0; i < curves; i++) {
    const phase = (i / curves) * Math.PI * 2;
    let d = "";
    for (let s = 0; s <= steps; s++) {
      const th = (s / steps) * Math.PI * 2;
      // Two harmonics give the woven, moiré look of real guilloche.
      const r =
        inner +
        amp * Math.sin(lobes * th + phase) +
        amp * 0.35 * Math.sin((lobes * 2 + 1) * th - phase * 2);
      const x = 100 + r * Math.cos(th);
      const y = 100 + r * Math.sin(th);
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    out.push(d + "Z");
  }
  cache.set(key, out);
  return out;
}

function wavePaths(lines: number, waves: number, width: number, height: number): string[] {
  const key = `w:${lines}:${waves}:${width}:${height}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const out: string[] = [];
  const steps = 120;
  const amp = height * 0.32;
  for (let i = 0; i < lines; i++) {
    const phase = (i / lines) * Math.PI * 2;
    let d = "";
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * width;
      const t = (s / steps) * Math.PI * 2 * waves;
      const y =
        height / 2 +
        amp * Math.sin(t + phase) * Math.cos(t * 0.25 - phase * 0.5);
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    out.push(d);
  }
  cache.set(key, out);
  return out;
}

/** Circular rosette, drawn in a 200×200 box. */
export function Rosette({
  className = "",
  curves = 18,
  lobes = 9,
  inner = 62,
  amp = 22,
  stroke = "currentColor",
  strokeWidth = 0.5,
}: {
  className?: string;
  curves?: number;
  lobes?: number;
  inner?: number;
  amp?: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  const paths = useMemo(
    () => rosettePaths(curves, lobes, inner, amp, 260),
    [curves, lobes, inner, amp]
  );
  return (
    <svg
      viewBox="0 0 200 200"
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
      fill="none"
    >
      <g stroke={stroke} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke">
        {paths.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}

/** Horizontal engraved band, stretches to its container. */
export function WaveBand({
  className = "",
  lines = 10,
  waves = 5,
  stroke = "currentColor",
  strokeWidth = 0.75,
}: {
  className?: string;
  lines?: number;
  waves?: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  const paths = useMemo(() => wavePaths(lines, waves, 400, 60), [lines, waves]);
  return (
    <svg
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
      fill="none"
    >
      <g stroke={stroke} strokeWidth={strokeWidth}>
        {paths.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
