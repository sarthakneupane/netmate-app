// scale.ts
export function linePath(values: number[], width: number, height: number, max: number): string {
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values
    .map((v, i) => `${i ? 'L' : 'M'}${Math.round(i * step)} ${Math.round(height - (max ? v / max : 0) * height)}`)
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
