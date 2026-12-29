export type Point = [number, number];

export function points(values: number[], width: number, height: number, min: number, max: number): Point[] {
  const span = max - min;
  return values.map((v, i) => [
    Math.round(values.length > 1 ? (i * width) / (values.length - 1) : width / 2),
    Math.round(height - (span ? (v - min) / span : 0) * height),
  ]);
}

/** Curves with horizontal handles, so the line never dips below or above the real values. */
export function smoothPath(pts: Point[]): string {
  return pts
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = pts[i - 1];
      const mid = Math.round((px + x) / 2);
      return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
    })
    .join(' ');
}

export function arcs(values: number[]) {
  const total = values.reduce((a, b) => a + b, 0);
  let start = 0;
  return total
    ? values.map((v) => {
        const arc = { start, length: v / total };
        start += arc.length;
        return arc;
      })
    : [];
}

/** Which of `count` evenly spaced points is closest to `x` on a line `width` wide. */
export function nearestIndex(x: number, width: number, count: number): number {
  if (count < 2 || width <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.round((x / width) * (count - 1))));
}

/** The arc under a point given from the ring's centre; arcs run clockwise from the top. */
export function sliceAt(x: number, y: number, parts: { start: number; length: number }[]): number | null {
  const turn = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
  const i = parts.findIndex((a) => turn >= a.start && turn < a.start + a.length);
  return i < 0 ? null : i;
}
