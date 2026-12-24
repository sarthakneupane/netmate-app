import type { IconName } from '@/components/ui/Icon';
import type { Tone } from '@/theme';

// Topics are user-defined, so the icon is guessed from words in the name.
const RULES: [RegExp, NonNullable<IconName>, Tone][] = [
  [/fuel|petrol|diesel/i, 'local_gas_station', 'warning'],
  [/bike|scooter|motor/i, 'two_wheeler', 'info'],
  [/transport|travel|bus|taxi|car\b/i, 'directions_car', 'info'],
  [/gift|donat/i, 'redeem', 'purple'],
  [/food|restaurant|lunch|dinner|snack/i, 'restaurant', 'warning'],
  [/grocer|shopping|cloth/i, 'shopping_bag', 'purple'],
  [/\bipo\b|\bshares?\b/i, 'candlestick_chart', 'danger'],
  [/salary|wage|payout|bonus/i, 'account_balance_wallet', 'success'],
  [/bill|utilit|electric|water|internet|phone|recharge/i, 'receipt_long', 'success'],
  [/health|medic|hospital/i, 'medical_services', 'danger'],
  [/rent|house|home/i, 'home', 'info'],
  [/educat|book|course|school/i, 'school', 'purple'],
  [/entertain|movie|game/i, 'movie', 'purple'],
  [/invest|dividend|interest|stock/i, 'trending_up', 'success'],
];

const RING: Tone[] = ['warning', 'info', 'purple', 'success'];

/** Each name keeps its own icon colour where possible, but no two slices of a chart share one. */
export function distinctTones(names: string[]): Tone[] {
  const taken = new Set<Tone>();
  return names.map((name) => {
    const own = categoryStyle(name, 'expense').tone;
    const tone = [own, ...RING].find((t) => t !== 'neutral' && !taken.has(t)) ?? own;
    taken.add(tone);
    return tone;
  });
}

export function categoryStyle(name: string, type?: string): { icon: NonNullable<IconName>; tone: Tone } {
  const rule = RULES.find(([pattern]) => pattern.test(name));
  if (rule) return { icon: rule[1], tone: rule[2] };
  return type === 'income' ? { icon: 'arrow_downward', tone: 'success' } : { icon: 'payments', tone: 'neutral' };
}
