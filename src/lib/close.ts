import { router } from 'expo-router';

/** Leaves the current screen; goes Home when it was opened directly and has nothing to go back to. */
export const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
