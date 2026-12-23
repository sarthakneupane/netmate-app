import { arcs, linePath } from '../scale';

it('maps values onto the box, zero at the bottom', () => {
  expect(linePath([0, 10], 100, 50, 10)).toBe('M0 50 L100 0');
});
it('handles a single value and an all-zero series', () => {
  expect(linePath([0], 100, 50, 0)).toBe('M0 50');
});
it('splits a circle in proportion', () => {
  expect(arcs([1, 3])).toEqual([{ start: 0, length: 0.25 }, { start: 0.25, length: 0.75 }]);
  expect(arcs([])).toEqual([]);
});
