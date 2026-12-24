import type { Debt } from '@/lib/types';
import { groupByParty } from '../parties';

const debt = (over: Partial<Debt>): Debt => ({
  id: 1, party: 'Ram', type: 'receivable', status: 'pending', amount: 100, remaining: 100, dueDate: '2026-12-31', notes: null, ...over,
});

test('nets what is owed both ways and lists the largest first', () => {
  const parties = groupByParty([
    debt({ id: 1, party: 'Ram', amount: 500, remaining: 300, status: 'partial' }),
    debt({ id: 2, party: 'Ram', type: 'payable', remaining: 100 }),
    debt({ id: 3, party: 'Sita', type: 'payable', remaining: 900 }),
  ], 'open');
  expect(parties.map((p) => [p.name, p.value])).toEqual([['Sita', -900], ['Ram', 200]]);
});

test('open leaves out settled and bad debts, which have their own views', () => {
  const debts = [
    debt({ id: 1, party: 'Bad', type: 'bad_debt', amount: 300, remaining: 250 }),
    debt({ id: 2, party: 'Done', type: 'settled', status: 'received', amount: 80, remaining: 0 }),
  ];
  expect(groupByParty(debts, 'open')).toEqual([]);
  expect(groupByParty(debts, 'bad').map((p) => p.value)).toEqual([250]);
  expect(groupByParty(debts, 'settled').map((p) => p.value)).toEqual([80]);
});

test('one side can be shown on its own', () => {
  const debts = [debt({ id: 1 }), debt({ id: 2, party: 'Sita', type: 'payable' })];
  expect(groupByParty(debts, 'payable').map((p) => p.name)).toEqual(['Sita']);
});
