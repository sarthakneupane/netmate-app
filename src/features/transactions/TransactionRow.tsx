// TransactionRow.tsx
import { Pressable, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { categoryStyle } from '@/features/categories';
import { money, prettyDate, shortDate } from '@/lib/format';
import type { TxRow } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';

export function TransactionRow({ row, onOpen, onEdit, onDelete }: { row: TxRow; onOpen: () => void; onEdit: () => void; onDelete: () => void }) {
  const { c } = useTheme();
  const income = row.type === 'income';
  const style = categoryStyle(row.editable ? row.category : 'IPO', row.type);
  const tone = c.tones[style.tone];
  // The year only matters for older entries.
  const date = row.date.startsWith(String(new Date().getFullYear())) ? shortDate(row.date) : prettyDate(row.date);
  const action = (label: string, icon: 'edit' | 'delete', bg: string, onPress: () => void) => (
    <Pressable accessibilityLabel={label} onPress={onPress} style={{ width: 64, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} color={c.background} />
    </Pressable>
  );
  return (
    <ReanimatedSwipeable
      overshootRight={false}
      // Fills the card's rounded corners so the actions behind don't show through.
      childrenContainerStyle={{ backgroundColor: c.sheet }}
      renderRightActions={() => (
        <View style={{ flexDirection: 'row' }}>
          {row.editable ? action('Edit', 'edit', c.info, onEdit) : null}
          {action('Delete', 'delete', c.negative, onDelete)}
        </View>
      )}>
      <Pressable onPress={onOpen} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center', paddingHorizontal: space.lg, paddingVertical: space.md, borderWidth: 1, borderRadius: radius.lg, borderColor: c.border, backgroundColor: c.card }}>
        <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={style.icon} color={tone.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="heading" numberOfLines={1}>{row.description || row.category}</Text>
          <Text variant="caption" color={c.secondary} numberOfLines={1}>{row.paymentMethod} · {date}</Text>
        </View>
        <Text variant="heading" color={income ? c.positive : c.text}>{income ? '+ ' : '- '}{money(row.amount)}</Text>
      </Pressable>
    </ReanimatedSwipeable>
  );
}
