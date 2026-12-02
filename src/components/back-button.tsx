import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { Icon } from '@/components/icon';

// Figma "V3 / Icon Button" with chevron, 44pt cream circle.
export function BackButton() {
  return (
    <Pressable
      // Tab roots (e.g. Explore) can be opened with no history: fall back to Home.
      onPress={() => (router.canGoBack() ? router.back() : router.navigate('/home'))}
      accessibilityRole="button"
      accessibilityLabel="Back"
      className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
      <Icon name="chevron-left" />
    </Pressable>
  );
}
