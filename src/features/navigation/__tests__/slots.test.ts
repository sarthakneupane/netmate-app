import { activeSlot, dockSlots } from '../slots';

it('keeps the assistant in the middle, with two tabs on each side', () => {
  expect(dockSlots(true)).toEqual(['index', 'analytics', 'assistant', 'wallets', 'more']);
});

it('closes the gap for someone without the assistant', () => {
  expect(dockSlots(false)).toEqual(['index', 'analytics', 'wallets', 'more']);
});

it('lights More for the screens that are reached from it, Activity included', () => {
  expect(activeSlot('analytics', false)).toBe('analytics');
  expect(activeSlot('transactions', false)).toBe('more');
  expect(activeSlot('goals', false)).toBe('more');
  expect(activeSlot('index', true)).toBe('more');
});
