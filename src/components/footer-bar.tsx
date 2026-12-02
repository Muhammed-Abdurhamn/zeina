import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  subtitle: string;
  action: string;
  onPress: () => void;
  disabled?: boolean;
};

// Figma sticky caramel footer: summary on the left, cream pill CTA with arrow on the right.
export function FooterBar({ title, subtitle, action, onPress, disabled }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      className="flex-row items-center gap-3 rounded-t-[32px] bg-caramel pl-6 pr-5 pt-4"
      style={{ paddingBottom: Math.max(bottom, 16) }}>
      <View className="flex-1">
        <Text className="font-outfit-semibold text-title text-white" numberOfLines={1}>
          {title}
        </Text>
        <Text className="font-outfit text-body-s text-cream">{subtitle}</Text>
      </View>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        className={`h-[54px] flex-row items-center gap-2 rounded-full bg-cream px-6 active:opacity-70 ${disabled ? 'opacity-50' : ''}`}>
        <Text className="font-outfit-semibold text-heading text-cocoa">{action}</Text>
        <Icon name="arrow-right-18" color={Colors.cocoa} />
      </Pressable>
    </View>
  );
}
