import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** White full-screen page padded by the top/bottom safe area. Tab screens pass `tab`: the tab bar covers the bottom inset. */
export function Screen({ children, tab }: { children: ReactNode; tab?: boolean }) {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: top, paddingBottom: tab ? 0 : bottom }}>
      {children}
    </View>
  );
}
