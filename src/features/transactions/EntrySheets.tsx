import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { Sheet } from '@/components/ui/Sheet';
import { DetailFields } from './DetailFields';
import { MethodFields } from './MethodFields';
import { TransactionFields } from './TransactionFields';
import { TransferFields } from './TransferFields';

type Kind = 'entry' | 'transfer' | 'method' | 'details';

const SHEETS = {
  entry: { title: 'Add New Transaction', subtitle: 'Record income or expense', Fields: TransactionFields },
  transfer: { title: 'Transfer Funds', subtitle: 'Move balance between your accounts', Fields: TransferFields },
  method: { title: 'Add Payment Method', subtitle: 'Link a bank account, wallet, or cash', Fields: MethodFields },
  details: { title: 'Transaction', subtitle: undefined, Fields: DetailFields },
};

const Context = createContext<{ addEntry: () => void; transfer: () => void; addMethod: () => void; details: (id: number) => void } | null>(null);

export const useEntrySheets = () => {
  const value = useContext(Context);
  if (!value) throw new Error('useEntrySheets needs EntrySheetsProvider');
  return value;
};

export function EntrySheetsProvider({ children }: { children: ReactNode }) {
  // `kind` and the form stay after closing so they are still there while the sheet slides away.
  // `run` changes on each opening, which starts the form empty again.
  const [state, setState] = useState<{ kind: Kind; open: boolean; run: number; id?: string }>({ kind: 'entry', open: false, run: 0 });
  const open = useCallback((kind: Kind, id?: string) => setState((s) => ({ kind, id, open: true, run: s.run + 1 })), []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const actions = useMemo(() => ({ addEntry: () => open('entry'), transfer: () => open('transfer'), addMethod: () => open('method'), details: (id: number) => open('details', String(id)) }), [open]);
  const { title, subtitle, Fields } = SHEETS[state.kind];
  return (
    <Context.Provider value={actions}>
      {children}
      <Sheet visible={state.open} onClose={close} closable
        title={title}
        subtitle={subtitle}>
        {state.run === 0 ? null : <Fields key={state.run} id={state.id} onDone={close} />}
      </Sheet>
    </Context.Provider>
  );
}
