import type { Debt } from '@/lib/types';

export type PartyFilter = 'open' | 'receivable' | 'payable' | 'bad' | 'settled';
export type Party = { name: string; /** Positive when they owe you. */ value: number };

/** A debt money can still be recorded against. */
export const isOpen = (d: Debt) =>
  (d.type === 'receivable' || d.type === 'payable') && d.status !== 'paid' && d.status !== 'received' && d.remaining > 0;

export function groupByParty(debts: Debt[], filter: PartyFilter): Party[] {
  const shown = debts.filter((d) => {
    if (filter === 'bad') return d.type === 'bad_debt';
    if (filter === 'settled') return d.type === 'settled';
    return isOpen(d) && (filter === 'open' || d.type === filter);
  });
  const totals = new Map<string, number>();
  for (const d of shown) {
    const value = filter === 'settled' ? d.amount : d.type === 'payable' ? -d.remaining : d.remaining;
    totals.set(d.party, (totals.get(d.party) ?? 0) + value);
  }
  return [...totals]
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}
