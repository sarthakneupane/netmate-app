import { isoDate, money, prettyDate, signedMoney } from '../format';

it('formats rupees with grouping and two decimals', () => {
  expect(money(1234567.5)).toBe('Rs. 1,234,567.50');
  expect(money(-20)).toBe('-Rs. 20.00');
});
it('signs by transaction type', () => {
  expect(signedMoney('income', 5)).toBe('+Rs. 5.00');
  expect(signedMoney('expense', 5)).toBe('-Rs. 5.00');
});
it('uses local calendar dates', () => {
  expect(isoDate(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  expect(prettyDate('2026-12-23')).toBe('Dec 23, 2026');
});
