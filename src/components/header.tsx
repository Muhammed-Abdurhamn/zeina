import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';

// Back · centered title · optional right slot (44pt). Used by every stack screen in the booking flow.
export function Header({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between px-5 pb-[10px] pt-[6px]">
      <BackButton />
      <Text className="font-outfit-semibold text-title text-cocoa">{title}</Text>
      <View className="h-11 w-11 items-center justify-center">{right}</View>
    </View>
  );
}
