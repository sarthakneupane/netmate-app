/** Browsers have no fingerprint sensor to offer here. */
export const biometricsAvailable = async () => false;
export const authenticate = async (_promptMessage: string) => false;
