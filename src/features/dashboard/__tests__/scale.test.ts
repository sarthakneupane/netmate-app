import { arcs, nearestIndex, points, sliceAt, smoothPath } from '../scale';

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

describe('tapping a chart', () => {
  it('picks the point closest to the tap and stays inside the data', () => {
    expect(nearestIndex(0, 100, 5)).toBe(0);
    expect(nearestIndex(60, 100, 5)).toBe(2);
    expect(nearestIndex(64, 100, 5)).toBe(3);
    expect(nearestIndex(-20, 100, 5)).toBe(0);
    expect(nearestIndex(500, 100, 5)).toBe(4);
    expect(nearestIndex(50, 100, 1)).toBe(0);
  });

  it('finds the ring slice by angle, clockwise from the top', () => {
    const parts = [{ start: 0, length: 0.5 }, { start: 0.5, length: 0.25 }, { start: 0.75, length: 0.25 }];
    expect(sliceAt(100, 0, parts)).toBe(0);    // right
    expect(sliceAt(-70, 70, parts)).toBe(1);   // bottom left
    expect(sliceAt(-70, -70, parts)).toBe(2);  // top left
    expect(sliceAt(0, -100, [])).toBeNull();
  });
});

