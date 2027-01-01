import { SnackbarHost, SnackbarHostRef } from '@expo/ui/jetpack-compose';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onToast } from '@/lib/toast';
import { UiHost } from './UiHost';

export function ToastHost() {
  const snackbar = useRef<SnackbarHostRef>(null);
  const insets = useSafeAreaInsets();
  useEffect(() => onToast((message) => { snackbar.current?.showSnackbar({ message, duration: 'short' }); }), []);
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: insets.bottom + 104 }}>
      <UiHost><SnackbarHost ref={snackbar} /></UiHost>
    </View>
  );
}
