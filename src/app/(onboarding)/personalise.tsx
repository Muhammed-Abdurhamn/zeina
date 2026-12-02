import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { updateUser, useSession } from '@/hooks/use-session';

const INTERESTS: { label: string; icon: IconName }[] = [
  { label: 'Hair & Beauty', icon: 'scissors-18' },
  { label: 'Spa & Wellness', icon: 'sparkle-18' },
  { label: 'Weddings', icon: 'ring-18' },
  { label: 'Fashion', icon: 'tag-18' },
  { label: 'Clinics', icon: 'shield-18' },
  { label: 'Photography', icon: 'camera-18' },
  { label: 'Kids', icon: 'kid-18' },
  { label: 'At-home', icon: 'home-18' },
];

// Figma "V3 · Personalise".
export default function PersonaliseRoute() {
  const user = useSession().user;
  const [selected, setSelected] = useState<string[]>(user?.interests ?? []);

  const toggle = (label: string) =>
    setSelected((s) => (s.includes(label) ? s.filter((x) => x !== label) : [...s, label]));

  const finish = () => {
    updateUser({ interests: selected });
    router.replace('/home');
  };

  return (
    <Screen>
      <View className="flex-row items-center justify-between px-6 py-2">
        <Text className="font-outfit-medium text-label-s text-cocoa-soft">Step 2 of 2</Text>
        <Pressable onPress={finish} accessibilityRole="button" className="active:opacity-70">
          <Text className="font-outfit-medium text-label text-caramel">Skip</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="grow gap-[18px] px-6 pb-[6px]">
        <Text className="font-outfit-semibold text-display text-cocoa">
          {'What are you\n'}
          <Text className="text-caramel">looking for</Text>?
        </Text>
        <Text className="font-outfit text-body text-cocoa-soft">
          {"Pick everything you love — we'll tailor your home."}
        </Text>

        <View className="flex-row flex-wrap gap-[10px]">
          {INTERESTS.map(({ label, icon }) => {
            const on = selected.includes(label);
            return (
              <Pressable
                key={label}
                onPress={() => toggle(label)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                className={`grow basis-[40%] flex-row items-center gap-[10px] rounded-full border-[1.4px] px-3 py-[10px] active:opacity-70 ${
                  on ? 'border-caramel bg-nude' : 'border-cream bg-cream'
                }`}>
                <View
                  className={`h-9 w-9 items-center justify-center rounded-full ${on ? 'bg-caramel' : 'bg-white'}`}>
                  <Icon name={icon} color={on ? Colors.white : Colors.caramel} />
                </View>
                <Text className="flex-1 font-outfit-medium text-label-s text-cocoa">{label}</Text>
                {on && <Icon name="check-16" />}
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center gap-3 rounded-full bg-cream px-4 py-3">
          <Icon name="pin-20" />
          <View className="flex-1">
            <Text className="font-outfit text-body-s text-cocoa-soft">Your area</Text>
            <Text className="font-outfit-medium text-label text-cocoa">{user?.area ?? 'Cairo'}</Text>
          </View>
          <Pressable onPress={() => router.push('/area')} hitSlop={8} accessibilityRole="button" className="active:opacity-70">
            <Text className="font-outfit-medium text-label-s text-caramel">Change</Text>
          </Pressable>
        </View>

        <View className="flex-1" />
        <Button
          label={selected.length ? `Continue · ${selected.length} selected` : 'Continue'}
          rightIcon="arrow-right-18"
          onPress={finish}
        />
      </ScrollView>
    </Screen>
  );
}
