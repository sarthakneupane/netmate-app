// SelectField.tsx
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { radius, space, useTheme } from '@/theme';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Text } from './Text';

type Props<V> = { label: string; value: V | null; options: { value: V; label: string }[]; onChange: (v: V) => void; error?: string; placeholder?: string };

export function SelectField<V extends string | number>({ label, value, options, onChange, error, placeholder = 'Select' }: Props<V>) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => setOpen(true)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, borderColor: error ? c.negative : c.border, backgroundColor: c.input }}>
        <Text color={selected ? c.text : c.muted}>{selected?.label ?? placeholder}</Text>
        <Icon name="expand_more" color={c.muted} />
      </Pressable>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
      <Sheet visible={open} onClose={() => setOpen(false)} title={label}>
        {options.map((o) => (
          <Pressable key={String(o.value)} onPress={() => { onChange(o.value); setOpen(false); }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text>{o.label}</Text>
            {o.value === value ? <Icon name="check" color={c.info} /> : null}
          </Pressable>
        ))}
      </Sheet>
    </View>
  );
}
