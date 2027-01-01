import { bars, ratePoints, recent } from '../sections';

describe('bars', () => {
  const items = [{ name: 'Food', y: 600 }, { name: 'Fuel', y: 300 }, { name: 'Rent', y: 60 }, { name: 'Fun', y: 40 }];

  it('sizes each bar against the largest and gives its share of the total', () => {
    expect(bars(items).map((b) => [b.name, b.width, b.percent])).toEqual([['Food', 100, 60], ['Fuel', 50, 30], ['Rent', 10, 6], ['Fun', 7, 4]]);
  });

  it('folds what does not fit into Other', () => {
    expect(bars(items, 2).map((b) => [b.name, b.amount])).toEqual([['Food', 600], ['Fuel', 300], ['Other', 100]]);
  });

  it('adds the rest to a category that is already called Other', () => {
    expect(bars([{ name: 'Food', y: 50 }, { name: 'Other', y: 30 }, { name: 'Fuel', y: 20 }], 2).map((b) => [b.name, b.amount])).toEqual([['Food', 50], ['Other', 50]]);
  });

  it('copes with nothing, and with all zeros', () => {
    expect(bars([])).toEqual([]);
    expect(bars([{ name: 'Cash', y: 0 }])[0]).toMatchObject({ width: 0, percent: 0 });
  });

  it('draws no bar for an overdrawn account', () => {
    expect(bars([{ name: 'Bank', y: 100 }, { name: 'Card', y: -50 }])[1]).toMatchObject({ amount: -50, width: 0, percent: 0 });
  });
});

it('leaves out the periods without income from the savings rate', () => {
  expect(ratePoints(['a', 'b', 'c'], [10, null, -5])).toEqual({ labels: ['a', 'c'], values: [10, -5] });
});

it('lines payments over time up only when something was paid', () => {
  expect(recent({ received: [0, 0], paid: [0, 0] })).toBe(false);
  expect(recent({ received: [0, 5], paid: [0, 0] })).toBe(true);
});
