// DateField.tsx (native)
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { isoDate, prettyDate } from '@/lib/format';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';

export type DateFieldProps = { label: string; value: string; onChange: (iso: string) => void; error?: string };

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const [y, m, d] = (value || isoDate(new Date())).split('-').map(Number);
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setOpen(true)} style={{ justifyContent: 'center', minHeight: 48, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, borderColor: error ? c.negative : c.border, backgroundColor: c.input }}>
        <Text color={value ? c.text : c.muted}>{value ? prettyDate(value) : 'Select date'}</Text>
      </Pressable>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
      {open ? (
        <DateTimePicker
          mode="date"
          value={new Date(y, m - 1, d)}
          onValueChange={(_: unknown, date?: Date) => { setOpen(false); if (date) onChange(isoDate(date)); }}
          onDismiss={() => setOpen(false)}
        />
      ) : null}
    </View>
  );
}
