export type Bar = { name: string; amount: number; width: number; percent: number };

/** Rows for a bar list, in the order given; past the limit the rest become "Other". */
export function bars(items: { name: string; y: number }[], limit = Infinity): Bar[] {
  const rest = items.slice(limit).reduce((sum, x) => sum + x.y, 0);
  const shown = items.slice(0, limit);
  // A category may already be called "Other": it takes the rest rather than appearing twice.
  const rows = rest <= 0 ? shown
    : shown.some((x) => x.name === 'Other') ? shown.map((x) => (x.name === 'Other' ? { ...x, y: x.y + rest } : x))
    : [...shown, { name: 'Other', y: rest }];
  const total = rows.reduce((sum, x) => sum + Math.max(0, x.y), 0);
  const largest = Math.max(0, ...rows.map((x) => x.y));
  return rows.map((x) => ({
    name: x.name,
    amount: x.y,
    width: largest ? Math.round((Math.max(0, x.y) / largest) * 100) : 0,
    percent: total ? Math.round((Math.max(0, x.y) / total) * 100) : 0,
  }));
}

/** The savings rate only exists for periods that had income. */
export function ratePoints(labels: string[], rates: (number | null)[]) {
  const kept = rates.flatMap((value, i) => (value === null ? [] : [{ label: labels[i], value }]));
  return { labels: kept.map((p) => p.label), values: kept.map((p) => p.value) };
}

export const recent = (timeline: { received: number[]; paid: number[] }) => [...timeline.received, ...timeline.paid].some((v) => v > 0);
