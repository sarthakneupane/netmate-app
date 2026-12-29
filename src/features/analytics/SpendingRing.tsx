import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@/components/ui/Text';
import { arcs, sliceAt } from '@/features/dashboard/scale';
import { money } from '@/lib/format';
import { pressPoint } from '@/lib/press';
import { radius as radii, Tone, useTheme } from '@/theme';

const SIZE = 264;
const MID = SIZE / 2;
const R = 90;
const STROKE = 20;
const AROUND = 2 * Math.PI * R;
const GAP = STROKE + 6; // round caps stick out by half the stroke on each side
const HOLE = 148; // text width that stays clear of the ring

/** The largest title size that shows the whole amount; shrinking to fit is not available on every platform. */
const amountSize = (text: string) => Math.min(24, Math.floor(HOLE / (text.length * 0.56)));

export type Slice = { name: string; amount: number; percent: number; tone: Tone };

export function SpendingRing({ slices, caption, total }: { slices: Slice[]; caption: string; total: number }) {
  const { c } = useTheme();
  const parts = arcs(slices.map((s) => s.amount));
  const single = parts.length === 1;
  // By name, so a different period never shows the figures of whatever took the slice's place.
  const [pickedName, setPickedName] = useState<string | null>(null);
  const picked = slices.find((s) => s.name === pickedName);
  const amount = money(picked ? picked.amount : total);

  return (
    <View style={{ width: SIZE, height: SIZE, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
        {parts.length === 0 ? <Circle cx={MID} cy={MID} r={R} fill="none" stroke={c.track} strokeWidth={STROKE} /> : null}
        {parts.map((a, i) => (
          <Circle
            key={slices[i].name}
            cx={MID}
            cy={MID}
            r={R}
            fill="none"
            stroke={c.tones[slices[i].tone].solid}
            strokeOpacity={picked && picked.name !== slices[i].name ? 0.35 : 1}
            strokeWidth={STROKE}
            strokeLinecap={single ? 'butt' : 'round'}
            strokeDasharray={single ? undefined : `${Math.max(0.1, a.length * AROUND - GAP)} ${AROUND}`}
            strokeDashoffset={single ? undefined : -(a.start * AROUND + GAP / 2)}
            transform={`rotate(-90 ${MID} ${MID})`}
          />
        ))}
      </Svg>
      {parts.map((a, i) => {
        // Small slices get no badge: they would pile on top of each other.
        if (slices[i].percent < 7) return null;
        const angle = (a.start + a.length / 2) * 2 * Math.PI - Math.PI / 2;
        const tone = c.tones[slices[i].tone];
        return (
          <View
            key={slices[i].name}
            style={{ position: 'absolute', left: MID + Math.cos(angle) * (R + 24) - 23, top: MID + Math.sin(angle) * (R + 24) - 12, width: 46, height: 24, borderRadius: radii.full, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="caption" color={tone.fg}>{slices[i].percent}%</Text>
          </View>
        );
      })}
      <View style={{ alignItems: 'center', width: HOLE }}>
        <Text variant="caption" color={c.secondary} numberOfLines={1}>{picked ? `${picked.name} · ${picked.percent}%` : caption}</Text>
        <Text variant="title" numberOfLines={1} style={{ fontSize: amountSize(amount) }}>{amount}</Text>
      </View>
      {/* A slice (or its badge) shows that topic; the middle brings the total back. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Show a topic's spending"
        style={StyleSheet.absoluteFill}
        onPress={(e) => {
          const { x, y } = pressPoint(e);
          const i = Math.hypot(x - MID, y - MID) < R - STROKE ? null : sliceAt(x - MID, y - MID, parts);
          const name = i === null ? null : slices[i].name;
          setPickedName(name === pickedName ? null : name);
        }}
      />
    </View>
  );
}
