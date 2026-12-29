import type { GestureResponderEvent } from 'react-native';

/** Where a press landed inside the pressed view. A mouse click on the web reports offsetX/Y instead. */
export function pressPoint({ nativeEvent }: GestureResponderEvent): { x: number; y: number } {
  const mouse = nativeEvent as unknown as { offsetX: number; offsetY: number };
  return { x: nativeEvent.locationX ?? mouse.offsetX, y: nativeEvent.locationY ?? mouse.offsetY };
}
