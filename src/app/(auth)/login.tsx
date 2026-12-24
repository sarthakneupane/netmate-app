import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { ActionButton } from '@/components/ui/ActionButton';
import { Icon } from '@/components/ui/Icon';
import { PasswordField } from '@/components/ui/PasswordField';
import { Sheet } from '@/components/ui/Sheet';
import { SheetScreen } from '@/components/ui/SheetScreen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { useSheet } from '@/components/ui/useSheet';
import { useAuth } from '@/features/auth/AuthContext';
import { ForgotForm } from '@/features/auth/ForgotForm';
import { RegisterForm } from '@/features/auth/RegisterForm';
import { ApiError } from '@/lib/api';
import { toast } from '@/lib/toast';
import { radius, space, useTheme } from '@/theme';

/** Also the lock screen: with a saved sign-in, the fingerprint button opens it. */
export default function Login() {
  const { login, fingerprint } = useAuth();
  const { c } = useTheme();
  const sheet = useSheet<'forgot' | 'register'>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const { locked, unlock, available } = fingerprint;

  // A locked app asks straight away; the button is for trying again after cancelling.
  useEffect(() => { if (locked) unlock(); }, [locked, unlock]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await login(email.trim().toLowerCase(), password, remember);
    } catch (e) {
      setError(e as ApiError);
      setBusy(false);
    }
  };

  const pressFingerprint = () => {
    if (locked) unlock();
    else toast(available ? 'Sign in with your password once, then turn on App Lock in Profile' : 'Set up a fingerprint on your phone to use this');
  };

  const link = (label: string, onPress: () => void) => (
    <Text accessibilityRole="button" variant="label" color={c.accent} onPress={onPress}>{label}</Text>
  );
  const line = <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />;

  return (
    <>
      <SheetScreen
        hero={
          <View style={{ gap: space.lg, paddingTop: space.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.text, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="attach_money" color={c.background} />
              </View>
              <Text variant="subheading">NetMate</Text>
            </View>
            <View style={{ gap: space.xs }}>
              <Text variant="display">{locked ? 'App locked' : 'Welcome back'}</Text>
              <Text color={c.secondary}>{locked ? 'Use your fingerprint, or sign in again.' : 'Sign in to track your net worth, expenses, and goals.'}</Text>
            </View>
          </View>
        }>
        <View style={{ gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.card }}>
          <TextField label="Email Address" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" error={error?.errors.email} />
          <PasswordField label="Password" value={password} onChangeText={setPassword} placeholder="Enter your password" autoComplete="current-password" error={error?.errors.password} onSubmitEditing={submit} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
            <Pressable accessibilityRole="checkbox" aria-checked={remember} onPress={() => setRemember(!remember)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
              <Icon name={remember ? 'check_box' : 'check_box_outline_blank'} color={remember ? c.text : c.muted} size={20} />
              <Text variant="caption" color={c.secondary}>Keep me signed in</Text>
            </Pressable>
            {link('Forgot password?', () => sheet.show('forgot'))}
          </View>
          {error && !Object.keys(error.errors).length ? <Text color={c.negative}>{error.message}</Text> : null}
          <ActionButton title="Sign In" icon="arrow_forward" loading={busy} onPress={submit} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            {line}<Text variant="caption" color={c.secondary}>or</Text>{line}
          </View>
          <Pressable accessibilityRole="button" onPress={pressFingerprint} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, opacity: pressed ? 0.7 : 1 })}>
            <Icon name="fingerprint" color={c.accent} size={20} />
            <Text variant="label">Sign in with Fingerprint</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: space.xs }}>
          <Text variant="caption" color={c.secondary}>New to NetMate?</Text>
          {link('Create an account', () => sheet.show('register'))}
        </View>
      </SheetScreen>

      <Sheet visible={sheet.open} onClose={sheet.hide} closable
        title={sheet.data === 'register' ? 'Create Account' : 'Reset Password'}
        subtitle={sheet.data === 'register' ? 'Start tracking your personal finances' : 'We will send a recovery link to your email'}>
        {!sheet.run ? null
          : sheet.data === 'register' ? <RegisterForm key={sheet.run} remember={remember} />
          : <ForgotForm key={sheet.run} initial={email} />}
      </Sheet>
    </>
  );
}
