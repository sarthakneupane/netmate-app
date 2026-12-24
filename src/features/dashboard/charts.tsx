import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text } from '@/components/ui/Text';
import { money } from '@/lib/format';
import { space, useTheme } from '@/theme';
import { arcs, points, smoothPath } from './scale';

const PAD = 6;

export function AreaChart({ labels, series, height = 110 }: { labels: string[]; series: { values: number[]; color: string }[]; height?: number }) {
  const { c } = useTheme();
  const [width, setWidth] = useState(0);
  const all = series.flatMap((s) => s.values);
  const min = Math.min(0, ...all);
  const max = Math.max(0, ...all);
  const inner = Math.max(0, width - PAD * 2);
  const zero = height - (max - min ? -min / (max - min) : 0) * height + PAD;
  const last = labels.length - 1;
  const ticks = [...new Set([0, Math.round(last / 3), Math.round((last * 2) / 3), last])].filter((i) => i >= 0);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height + PAD * 2}>
        {[0, 0.5].map((f) => <Line key={f} x1={0} x2={width} y1={PAD + height * f} y2={PAD + height * f} stroke={c.border} strokeDasharray="3 3" />)}
        <Line x1={0} x2={width} y1={zero} y2={zero} stroke={c.border} />
        {series.map((s) => {
          const pts = points(s.values, inner, height, min, max).map(([x, y]) => [x + PAD, y + PAD] as [number, number]);
          if (!pts.length) return null;
          const line = smoothPath(pts);
          return pts.length === 1 ? (
            <Circle key={s.color} cx={pts[0][0]} cy={pts[0][1]} r={4} fill={s.color} />
          ) : (
            [
              <Path key={`${s.color}-area`} d={`${line} L${pts[pts.length - 1][0]} ${zero} L${pts[0][0]} ${zero} Z`} fill={s.color} fillOpacity={0.12} />,
              <Path key={s.color} d={line} stroke={s.color} strokeWidth={2.5} strokeLinecap="round" fill="none" />,
            ]
          );
        })}
      </Svg>
      <View style={{ flexDirection: 'row', justifyContent: ticks.length > 1 ? 'space-between' : 'center' }}>
        {ticks.map((i) => <Text key={i} variant="mono" color={c.secondary}>{labels[i]}</Text>)}
      </View>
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
