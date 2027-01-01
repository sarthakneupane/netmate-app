export type TabName = 'index' | 'analytics' | 'wallets';
export type Slot = TabName | 'assistant' | 'more';

/** The bottom bar, left to right. The assistant sits in the middle for those who may use it. */
export const dockSlots = (assistant: boolean): Slot[] => ['index', 'analytics', ...(assistant ? ['assistant' as const] : []), 'wallets', 'more'];

/** Screens without a tab of their own are reached from More. */
export const activeSlot = (route: string, moreOpen: boolean): Slot =>
  !moreOpen && (route === 'index' || route === 'analytics' || route === 'wallets') ? route : 'more';
