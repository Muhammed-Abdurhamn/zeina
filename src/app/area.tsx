import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { db } from '@/data/db';
import { updateUser, useSession } from '@/hooks/use-session';

// "Your area" picker (Personalise → Change, Edit profile). Writes user.area. transparentModal sheet.
// ponytail: a fixed list of Cairo areas; GPS + reverse geocoding (expo-location) can replace it later.
export default function AreaSheet() {
  const { bottom } = useSafeAreaInsets();
  const { user } = useSession();

  const pick = (area: string) => {
    updateUser({ area });
    router.back();
  };

  return (
    <View className="flex-1 justify-end">
      <Pressable onPress={() => router.back()} accessibilityLabel="Close" className="absolute inset-0 bg-cocoa/50" />
      <Animated.View entering={SlideInDown.duration(280)} style={{ maxHeight: '80%' }}>
        <View className="rounded-t-[36px] bg-white px-6 pt-[10px]" style={{ paddingBottom: Math.max(bottom, 16) }}>
          <View className="mb-[14px] h-[5px] w-11 self-center rounded-full bg-sand" />
          <Text className="mb-4 font-outfit-semibold text-title text-cocoa">Your area</Text>
          <ScrollView className="grow-0" contentContainerClassName="gap-2" showsVerticalScrollIndicator={false}>
            {db.areas.map((a) => {
              const on = user?.area === a;
              return (
                <Pressable
                  key={a}
                  onPress={() => pick(a)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  className={`flex-row items-center gap-3 rounded-full border-[1.4px] px-4 py-[14px] active:opacity-70 ${on ? 'border-caramel bg-nude' : 'border-cream bg-cream'}`}>
                  <Icon name="pin-20" color={Colors.caramel} />
                  <Text className="flex-1 font-outfit-medium text-label-l text-cocoa">{a}</Text>
                  {on && <Icon name="check-16" color={Colors.caramel} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}
