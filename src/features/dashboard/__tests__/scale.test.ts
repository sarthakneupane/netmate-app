import { arcs, points, smoothPath } from '../scale';

it('maps values between the lowest and highest, bottom to top', () => {
  expect(points([0, 10], 100, 50, 0, 10)).toEqual([[0, 50], [100, 0]]);
  expect(points([-10, 10], 100, 50, -10, 10)).toEqual([[0, 50], [100, 0]]);
});
it('centres a single value and survives a flat series', () => {
  expect(points([0], 100, 50, 0, 0)).toEqual([[50, 50]]);
});
it('curves between points without overshooting them', () => {
  expect(smoothPath([[0, 50], [100, 0]])).toBe('M0 50 C50 50 50 0 100 0');
  expect(smoothPath([])).toBe('');
});
it('splits a circle in proportion', () => {
  expect(arcs([1, 3])).toEqual([{ start: 0, length: 0.25 }, { start: 0.25, length: 0.75 }]);
  expect(arcs([])).toEqual([]);
});
