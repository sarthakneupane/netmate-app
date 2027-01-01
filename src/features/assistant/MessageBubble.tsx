import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { radius, space, useTheme } from '@/theme';
import { useLook } from './look';
import type { Message, Row } from './types';

/** A card of figures, see-through so the backdrop carries on behind it. */
function Card({ children }: { children: React.ReactNode }) {
  const look = useLook();
  return <View style={{ backgroundColor: look.surface, borderColor: look.border, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.sm }}>{children}</View>;
}

const STATUS = { pending: 'Waiting for you', executed: 'Done', rejected: 'Cancelled', expired: 'Expired' };

function Rows({ rows }: { rows: Row[] }) {
  const { c } = useTheme();
  return rows.map((row, i) => (
    <View key={`${row.label}-${i}`} style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md }}>
        <Text color={c.secondary}>{row.label}</Text>
        <Text variant="label" color={row.tone ? c[row.tone] : c.text} style={{ marginLeft: 'auto' }}>{row.value}</Text>
      </View>
      {row.detail ? <Text variant="caption" color={c.muted}>{row.detail}</Text> : null}
      {row.percent !== undefined ? (
        <View style={{ height: 6, borderRadius: radius.full, backgroundColor: c.track, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(row.percent, 100)}%`, height: '100%', backgroundColor: row.tone === 'negative' ? c.negative : row.tone === 'warning' ? c.warning : c.info }} />
        </View>
      ) : null}
    </View>
  ));
}

export function MessageBubble({ message, deciding, onDecide }: { message: Message; deciding: boolean; onDecide: (verb: 'confirm' | 'reject') => void }) {
  const { c } = useTheme();
  const look = useLook();
  const mine = message.role === 'user';
  const { card, action } = message;
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '85%', backgroundColor: mine ? look.blue : look.surface, borderRadius: radius.lg, paddingHorizontal: space.lg, paddingVertical: space.md }}>
        <Text color={mine ? '#ffffff' : c.text} selectable>{message.content}</Text>
      </View>
      {card ? (
        <Card>
          <Text variant="caption" color={c.secondary}>{card.title}</Text>
          <Rows rows={card.rows} />
        </Card>
      ) : null}
      {action ? (
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.md }}>
            <Text variant="label">{action.title}</Text>
            <Text variant="caption" color={action.status === 'executed' ? c.positive : action.status === 'pending' ? c.warning : c.muted}>{STATUS[action.status]}</Text>
          </View>
          <Rows rows={action.rows} />
          {action.warnings.map((warning) => <Text key={warning} color={c.warning}>{warning}</Text>)}
          {action.note && action.note !== message.content && (action.status === 'pending' || action.status === 'executed') ? (
            <Text color={action.status === 'pending' ? c.negative : c.positive}>{action.note}</Text>
          ) : null}
          {action.status === 'pending' ? (
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <View style={{ flex: 1 }}><Button title="Cancel" variant="secondary" disabled={deciding} onPress={() => onDecide('reject')} /></View>
              <View style={{ flex: 1 }}><Button title="Confirm" disabled={deciding} onPress={() => onDecide('confirm')} /></View>
            </View>
          ) : null}
        </Card>
      ) : null}
    </View>
  );
}
