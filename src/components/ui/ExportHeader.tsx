import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { apiText, ApiError } from '@/lib/api';
import { isoDate } from '@/lib/format';
import { saveCsv } from '@/lib/saveCsv';
import { toast } from '@/lib/toast';
import { radius, space, useTheme } from '@/theme';
import { Icon } from './Icon';
import { Text } from './Text';

/** Screen title with a round button that downloads the CSV at `path`. */
export function ExportHeader({ title, subtitle, path, file }: { title: string; subtitle: string; path: string; file: string }) {
  const { c } = useTheme();
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await saveCsv(`${file}_${isoDate(new Date())}.csv`, await apiText(path));
    } catch (e) {
      toast((e as ApiError).message);
    }
    setBusy(false);
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="title">{title}</Text>
        <Text variant="caption" color={c.secondary}>{subtitle}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Export CSV" disabled={busy} onPress={save} style={{ width: 40, height: 40, borderRadius: radius.full, borderWidth: 1, borderColor: c.border, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
        {busy ? <ActivityIndicator color={c.text} /> : <Icon name="download" color={c.text} size={20} />}
      </Pressable>
    </View>
  );
}
