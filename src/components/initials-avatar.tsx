import { Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

const GRADIENT = { backgroundImage: `linear-gradient(135deg, ${Colors.nude}, ${Colors.gold})` };

// Figma nude→gold gradient circle with initials (stylists, family profiles, shared-with).
export function InitialsAvatar({ initials, size = 56, className = '' }: { initials: string; size?: number; className?: string }) {
  return (
    <View
      className={`items-center justify-center rounded-full ${className}`}
      style={[GRADIENT, { width: size, height: size }]}>
      <Text className="font-outfit-semibold text-cocoa" style={{ fontSize: size * 0.34 }}>
        {initials}
      </Text>
    </View>
  );
}
