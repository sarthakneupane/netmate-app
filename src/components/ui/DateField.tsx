import { DatePickerDialog } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { isoDate, prettyDate } from '@/lib/format';
import { radius, space, useTheme } from '@/theme';
import { Text } from './Text';
import { UiHost } from './UiHost';

export type DateFieldProps = { label: string; value: string; onChange: (iso: string) => void; error?: string };

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setOpen(true)} style={{ justifyContent: 'center', minHeight: 48, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, borderColor: error ? c.negative : c.border, backgroundColor: c.input }}>
        <Text color={value ? c.text : c.muted}>{value ? prettyDate(value) : 'Select date'}</Text>
      </Pressable>
      {error ? <Text variant="caption" color={c.negative}>{error}</Text> : null}
      {open ? (
        <UiHost>
          {/* The dialog works in UTC midnight, so the ISO day is the day that was picked. */}
          <DatePickerDialog
            initialDate={value || isoDate(new Date())}
            onDateSelected={(date) => { setOpen(false); onChange(date.toISOString().slice(0, 10)); }}
            onDismissRequest={() => setOpen(false)}
          />
        </UiHost>
      ) : null}
    </View>
  );
}
