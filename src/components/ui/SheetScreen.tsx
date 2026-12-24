import { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space, useTheme } from '@/theme';

type Props = { hero: ReactNode; children: ReactNode; refreshing?: boolean; onRefresh?: () => void; onEndReached?: () => void };

const column = { width: '100%' as const, maxWidth: 560, alignSelf: 'center' as const };

/** A hero area on top and a rounded sheet of content that scrolls up with it. */
export function SheetScreen({ hero, children, refreshing = false, onRefresh, onEndReached }: Props) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={{ flexGrow: 1 }}
      scrollEventThrottle={200}
      onScroll={onEndReached && (({ nativeEvent: n }) => {
        if (n.contentOffset.y + n.layoutMeasurement.height > n.contentSize.height - 200) onEndReached();
      })}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.text} /> : undefined}>
      <View style={[column, { paddingHorizontal: space.page, paddingTop: insets.top + space.lg, paddingBottom: space.xl, gap: space.xl }]}>{hero}</View>
      <View style={{ flexGrow: 1, backgroundColor: c.sheet, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl }}>
        <View style={[column, { paddingHorizontal: space.page, paddingTop: space.md, paddingBottom: space.xl, gap: space.lg }]}>
          <View style={{ width: 40, height: 4, borderRadius: radius.full, backgroundColor: c.border, alignSelf: 'center' }} />
          {children}
        </View>
      </View>
    </ScrollView>
  );
}
