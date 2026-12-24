import { Picker } from '@expo/ui';
import { View } from 'react-native';
import { space, useTheme } from '@/theme';
import { Text } from './Text';
import { UiHost } from './UiHost';

type Props<V> = { label: string; value: V | null; options: { value: V; label: string }[]; onChange: (v: V) => void; error?: string; placeholder?: string };

export function SelectField<V extends string | number>({ label, value, options, onChange, error, placeholder = 'Select' }: Props<V>) {
  const { c } = useTheme();
  // The picker has no empty state of its own, so the placeholder is a first entry that cannot be chosen.
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <UiHost>
        <Picker<string | number>
          accessibilityLabel={label}
          selectedValue={value ?? ''}
          onValueChange={(next) => { if (next !== '') onChange(next as V); }}>
          <Picker.Item label={placeholder} value="" />
          {options.map((o) => <Picker.Item key={String(o.value)} label={o.label} value={o.value} />)}
        </Picker>
      </UiHost>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
    </View>
  );
}
