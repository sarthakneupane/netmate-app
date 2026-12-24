import { DateRangePickerDialog } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { View } from 'react-native';
import { prettyDate } from '@/lib/format';
import { space, useTheme } from '@/theme';
import { Button } from './Button';
import type { DateRangeFieldProps } from './DateRangeField.types';
import { Text } from './Text';
import { UiHost } from './UiHost';

const iso = (date: Date) => date.toISOString().slice(0, 10);

export function DateRangeField({ start, end, onChange }: DateRangeFieldProps) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="label" color={c.secondary}>Date range</Text>
      <Button variant="secondary" title={start && end ? `${prettyDate(start)} – ${prettyDate(end)}` : 'Select dates'} onPress={() => setOpen(true)} />
      {open ? (
        <UiHost>
          <DateRangePickerDialog
            initialStartDate={start || null}
            initialEndDate={end || null}
            onDateRangeSelected={(range) => {
              setOpen(false);
              // Picking only a start day means that single day.
              if (range.start) onChange(iso(range.start), iso(range.end ?? range.start));
            }}
            onDismissRequest={() => setOpen(false)}
          />
        </UiHost>
      ) : null}
    </View>
  );
}
