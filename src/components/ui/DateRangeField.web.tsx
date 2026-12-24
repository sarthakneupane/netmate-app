import { View } from 'react-native';
import { space } from '@/theme';
import { DateField } from './DateField';
import type { DateRangeFieldProps } from './DateRangeField.types';

/** The range dialog is Android-only; the browser gets two date inputs. */
export function DateRangeField({ start, end, onChange }: DateRangeFieldProps) {
  return (
    <View style={{ gap: space.md }}>
      <DateField label="From" value={start} onChange={(value) => onChange(value, end)} />
      <DateField label="To" value={end} onChange={(value) => onChange(start, value)} />
    </View>
  );
}
