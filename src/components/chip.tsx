import { Pressable, Text } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Colors } from '@/constants/theme';

type Props = {
  label: string;
  active?: boolean;
  icon?: IconName;
  onPress?: () => void;
  /** Inactive fill: cream on white pages, white on the cream map. */
  tone?: 'cream' | 'white';
};

// Figma filter chip: caramel when active, cream otherwise. Icons tint caramel, white when active.
export function Chip({ label, active, icon, onPress, tone = 'cream' }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`flex-row items-center gap-[6px] rounded-full px-4 py-[10px] active:opacity-70 ${
        active ? 'bg-caramel' : tone === 'white' ? 'bg-white' : 'bg-cream'
      }`}>
      {icon && <Icon name={icon} color={active ? Colors.white : Colors.caramel} />}
      <Text className={`font-outfit-medium text-label-s ${active ? 'text-white' : 'text-cocoa'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
