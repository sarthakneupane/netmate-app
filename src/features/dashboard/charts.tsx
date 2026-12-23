// charts.tsx
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Text } from '@/components/ui/Text';
import { money } from '@/lib/format';
import { space, useTheme } from '@/theme';
import { arcs, linePath } from './scale';

const HEIGHT = 140;

function useWidth() {
  const [width, setWidth] = useState(0);
  return { width, onLayout: (e: { nativeEvent: { layout: { width: number } } }) => setWidth(e.nativeEvent.layout.width) };
}

function Axis({ labels }: { labels: string[] }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Text variant="caption" color={c.muted}>{labels[0]}</Text>
      <Text variant="caption" color={c.muted}>{labels[labels.length - 1]}</Text>
    </View>
  );
}

export function LineChart({ labels, series }: { labels: string[]; series: { values: number[]; color: string }[] }) {
  const { width, onLayout } = useWidth();
  const max = Math.max(0, ...series.flatMap((s) => s.values));
  return (
    <View onLayout={onLayout}>
      <Svg width={width} height={HEIGHT + 4}>
        {series.map((s) => <Path key={s.color} d={linePath(s.values, width, HEIGHT, max)} stroke={s.color} strokeWidth={2} fill="none" />)}
      </Svg>
      <Axis labels={labels} />
    </View>
  );
}

export function BarChart({ labels, values }: { labels: string[]; values: number[] }) {
  const { c } = useTheme();
  const { width, onLayout } = useWidth();
  const max = Math.max(1, ...values.map(Math.abs));
  const hasNegative = values.some((v) => v < 0);
  const zero = hasNegative ? HEIGHT / 2 : HEIGHT;
  const slot = values.length ? width / values.length : 0;
  return (
    <View onLayout={onLayout}>
      <Svg width={width} height={HEIGHT}>
        {values.map((v, i) => {
          const h = (Math.abs(v) / max) * (hasNegative ? HEIGHT / 2 : HEIGHT);
          return <Rect key={i} x={i * slot + slot * 0.2} y={v >= 0 ? zero - h : zero} width={slot * 0.6} height={h} rx={3} fill={v >= 0 ? c.positive : c.negative} />;
        })}
      </Svg>
      <Axis labels={labels} />
    </View>
  );
}

const SLICES = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#14b8a6', '#ec4899', '#84cc16'];

export function DonutChart({ items }: { items: { name: string; y: number }[] }) {
  const { c } = useTheme();
  const r = 56;
  const around = 2 * Math.PI * r;
  return (
    <View style={{ alignItems: 'center', gap: space.md }}>
      <Svg width={140} height={140}>
        {arcs(items.map((i) => i.y)).map((a, i) => (
          <Circle key={i} cx={70} cy={70} r={r} fill="none" stroke={SLICES[i % SLICES.length]} strokeWidth={22}
            strokeDasharray={`${a.length * around} ${around}`} strokeDashoffset={-a.start * around} transform="rotate(-90 70 70)" />
        ))}
      </Svg>
      <View style={{ alignSelf: 'stretch', gap: space.xs }}>
        {items.map((item, i) => (
          <View key={item.name} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: SLICES[i % SLICES.length] }} />
            <Text style={{ flex: 1 }}>{item.name}</Text>
            <Text color={c.secondary}>{money(item.y)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
