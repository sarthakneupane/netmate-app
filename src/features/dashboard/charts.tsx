import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text } from '@/components/ui/Text';
import { money } from '@/lib/format';
import { pressPoint } from '@/lib/press';
import { space, useTheme } from '@/theme';
import { arcs, nearestIndex, points, smoothPath } from './scale';

const PAD = 6;

/** Tap anywhere on the chart to read the figures at that point; tap the same point again to hide them. */
export function AreaChart({ labels, series, height = 110, format = money }: { labels: string[]; series: { name: string; values: number[]; color: string }[]; height?: number; format?: (value: number) => string }) {
  const { c } = useTheme();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const all = series.flatMap((s) => s.values);
  const min = Math.min(0, ...all);
  const max = Math.max(0, ...all);
  const inner = Math.max(0, width - PAD * 2);
  const zero = height - (max - min ? -min / (max - min) : 0) * height + PAD;
  const last = labels.length - 1;
  const at = picked !== null && picked <= last ? picked : null;
  // Where each series sits at the picked point, matching how the lines are drawn.
  const marks = at === null ? [] : series.map((s) => {
    const [x, y] = points(s.values, inner, height, min, max)[at];
    return { x: x + PAD, y: y + PAD, color: s.color, name: s.name, value: s.values[at] };
  });
  const ticks = [...new Set([0, Math.round(last / 3), Math.round((last * 2) / 3), last])].filter((i) => i >= 0);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md, minHeight: 20 }}>
        {at === null ? <Text variant="caption" color={c.muted}>Tap the chart to see figures</Text> : (
          <>
            <Text variant="mono" color={c.secondary}>{labels[at]}</Text>
            {marks.map((m) => <Text key={m.name} variant="caption" color={m.color}>{m.name} {format(m.value)}</Text>)}
          </>
        )}
      </View>
      <View>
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
        {marks.length ? <Line x1={marks[0].x} x2={marks[0].x} y1={PAD} y2={PAD + height} stroke={c.muted} /> : null}
        {marks.map((m) => <Circle key={m.name} cx={m.x} cy={m.y} r={4.5} fill={m.color} stroke={c.card} strokeWidth={2} />)}
      </Svg>
        {/* Lies over the drawing so the press position is always measured from the chart's edge. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show chart figures"
          style={StyleSheet.absoluteFill}
          onPress={(e) => {
            const next = nearestIndex(pressPoint(e).x - PAD, inner, labels.length);
            setPicked(next === at ? null : next);
          }}
        />
      </View>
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
