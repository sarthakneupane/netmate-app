import { periodRange } from '../period';

const today = new Date(2026, 11, 24); // Thursday

it('covers Sunday to Saturday for a week', () => {
  expect(periodRange('week', today)).toEqual({ start: '2026-12-20', end: '2026-12-26' });
});
it('covers the whole month and year', () => {
  expect(periodRange('month', today)).toEqual({ start: '2026-12-01', end: '2026-12-31' });
  expect(periodRange('year', today)).toEqual({ start: '2026-01-01', end: '2026-12-31' });
});
