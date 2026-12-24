import { View } from 'react-native';
import { space } from '@/theme';
import { Button } from './Button';

/** A row of buttons where exactly one is picked. */
export function Choice<V extends string>({ value, options, onChange }: { value: V; options: [V, string][]; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.sm }}>
      {options.map(([key, label]) => (
        <View key={key} style={{ flex: 1, minWidth: 0 }}>
          <Button title={label} variant={value === key ? 'primary' : 'secondary'} onPress={() => onChange(key)} />
        </View>
      ))}
    </View>
  );
}
