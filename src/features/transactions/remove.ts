// remove.ts
import { Alert } from 'react-native';
export function confirmDelete(onYes: () => void) {
  Alert.alert('Delete transaction?', 'The payment method balance will be adjusted.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onYes },
  ]);
}
