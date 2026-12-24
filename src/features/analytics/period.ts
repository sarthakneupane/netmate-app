import { isoDate } from '@/lib/format';

export type Period = 'week' | 'month' | 'year';

export function periodRange(period: Period, today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const sunday = today.getDate() - today.getDay();
  const [start, end] = {
    week: [new Date(y, m, sunday), new Date(y, m, sunday + 6)],
    month: [new Date(y, m, 1), new Date(y, m + 1, 0)],
    year: [new Date(y, 0, 1), new Date(y, 11, 31)],
  }[period];
  return { start: isoDate(start), end: isoDate(end) };
}
