import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@/components/ui/Text';
import { arcs } from '@/features/dashboard/scale';
import { money } from '@/lib/format';
import { radius as radii, Tone, useTheme } from '@/theme';

const SIZE = 264;
const MID = SIZE / 2;
const R = 90;
const STROKE = 20;
const AROUND = 2 * Math.PI * R;
const GAP = STROKE + 6; // round caps stick out by half the stroke on each side

export type Slice = { name: string; amount: number; percent: number; tone: Tone };

export function SpendingRing({ slices, caption, total }: { slices: Slice[]; caption: string; total: number }) {
  const { c } = useTheme();
  const parts = arcs(slices.map((s) => s.amount));
  const single = parts.length === 1;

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
      <View style={{ alignItems: 'center', width: (R - STROKE) * 2 }}>
        <Text variant="caption" color={c.secondary}>{caption}</Text>
        <Text variant="title" adjustsFontSizeToFit numberOfLines={1}>{money(total)}</Text>
      </View>
    </View>
  );
}
