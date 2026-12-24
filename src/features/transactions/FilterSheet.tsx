// FilterSheet.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DateRangeField } from '@/components/ui/DateRangeField';
import { SelectField } from '@/components/ui/SelectField';
import { Sheet } from '@/components/ui/Sheet';
import type { Topic, TxType } from '@/lib/types';

export type Filters = { type?: TxType; topic?: number; from_date?: string; to_date?: string };

/** Give it a new key on each opening, so the draft starts from the applied filters. */
export function FilterSheet({ visible, initial, topics, onClose, onApply }: { visible: boolean; initial: Filters; topics: Topic[]; onClose: () => void; onApply: (f: Filters) => void }) {
  const [draft, setDraft] = useState<Filters>(initial);
  const apply = (f: Filters) => { onApply(f); onClose(); };
  return (
    <Sheet visible={visible} onClose={onClose} title="Filters">
      <SelectField label="Type" value={draft.type ?? null} placeholder="All types"
        options={[{ value: 'income', label: 'Income' }, { value: 'expense', label: 'Expense' }]}
        onChange={(type) => setDraft({ ...draft, type: type as TxType })} />
      <SelectField label="Category" value={draft.topic ?? null} placeholder="All categories"
        options={topics.map((t) => ({ value: t.id, label: t.name }))}
        onChange={(topic) => setDraft({ ...draft, topic })} />
      <DateRangeField start={draft.from_date ?? ''} end={draft.to_date ?? ''} onChange={(from_date, to_date) => setDraft({ ...draft, from_date, to_date })} />
      <Button title="Apply filters" onPress={() => apply(draft)} />
      <Button title="Clear filters" variant="ghost" onPress={() => apply({})} />
    </Sheet>
  );
}
