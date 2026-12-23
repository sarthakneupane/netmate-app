// TransactionRow.tsx
import { Pressable, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { prettyDate, signedMoney } from '@/lib/format';
import type { TxRow } from '@/lib/types';
import { radius, space, useTheme } from '@/theme';

export function TransactionRow({ row, onOpen, onEdit, onDelete }: { row: TxRow; onOpen: () => void; onEdit: () => void; onDelete: () => void }) {
  const { c } = useTheme();
  const income = row.type === 'income';
  const action = (label: string, icon: 'edit' | 'delete', bg: string, onPress: () => void) => (
    <Pressable accessibilityLabel={label} onPress={onPress} style={{ width: 64, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} color={c.background} />
    </Pressable>
  );
  return (
    <ReanimatedSwipeable
      overshootRight={false}
      // Fills the card's rounded corners so the actions behind don't show through.
      childrenContainerStyle={{ backgroundColor: c.background }}
      renderRightActions={() => (
        <View style={{ flexDirection: 'row' }}>
          {row.editable ? action('Edit', 'edit', c.info, onEdit) : null}
          {action('Delete', 'delete', c.negative, onDelete)}
        </View>
      )}>
      <Pressable onPress={onOpen} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center', padding: space.md, borderWidth: 1, borderRadius: radius.md, borderColor: c.border, backgroundColor: c.card }}>
        <Icon name={income ? 'arrow_downward' : 'arrow_upward'} color={income ? c.positive : c.negative} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1}>{row.description || row.category}</Text>
          <Text variant="caption" color={c.muted} numberOfLines={1}>{row.category} · {row.paymentMethod} · {prettyDate(row.date)}</Text>
        </View>
        <Text variant="heading" color={income ? c.positive : c.negative}>{signedMoney(row.type, row.amount)}</Text>
      </Pressable>
    </ReanimatedSwipeable>
  );
}
