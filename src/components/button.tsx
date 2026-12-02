import { Pressable, Text } from 'react-native';

import { Icon, type IconName } from '@/components/icon';

type Props = {
  label: string;
  onPress?: () => void;
  /** primary = caramel fill (Send code); outline = sand border (Google / Apple); dark = cocoa fill (destructive confirm). */
  variant?: 'primary' | 'outline' | 'dark';
  leftIcon?: IconName;
  rightIcon?: IconName;
  disabled?: boolean;
  className?: string;
};

// Figma 54pt pill button.
export function Button({
  label,
  onPress,
  variant = 'primary',
  leftIcon,
  rightIcon,
  disabled,
  className = '',
}: Props) {
  const filled = variant !== 'outline';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`h-[54px] flex-row items-center justify-center gap-2 rounded-full px-6 active:opacity-70 ${
        variant === 'primary' ? 'bg-caramel' : variant === 'dark' ? 'bg-cocoa' : 'border-[1.4px] border-sand'
      } ${disabled ? 'opacity-50' : ''} ${className}`}>
      {leftIcon && <Icon name={leftIcon} />}
      <Text
        className={`font-outfit-semibold text-heading ${filled ? 'text-white' : 'text-cocoa'}`}>
        {label}
      </Text>
      {rightIcon && <Icon name={rightIcon} />}
    </Pressable>
  );
}
