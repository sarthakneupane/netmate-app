import * as LocalAuthentication from 'expo-local-authentication';

/** A fingerprint (or face) is set up on this phone. */
export const biometricsAvailable = async () =>
  (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());

/** The phone's own PIN or pattern is accepted if the fingerprint fails. */
export const authenticate = async (promptMessage: string) =>
  (await LocalAuthentication.authenticateAsync({ promptMessage })).success;
