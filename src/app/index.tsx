import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { db, hydrate } from '@/data/db';
import { setLocale } from '@/i18n';

// Figma "V3 · Splash".
export default function SplashRoute() {
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    // Load the persisted database while the splash shows, then route by the saved session.
    let cancelled = false;
    Promise.all([hydrate(), new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (cancelled) return;
      setLocale(db.session.locale as 'en' | 'ar');
      router.replace(db.session.userId ? '/home' : '/welcome');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View
      className="flex-1 items-center"
      style={{
        backgroundImage: 'linear-gradient(180deg, #d1a680, #996b42)',
        paddingBottom: bottom + 22,
      }}>
      <StatusBar style="light" />
      <View className="flex-1 items-center justify-center gap-[18px]">
        <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-white/20">
          <View className="h-[92px] w-[92px] items-center justify-center rounded-full bg-cream">
            <Icon name="logo-mark" />
          </View>
        </View>
        <Text className="font-outfit-semibold text-display text-white">ziena</Text>
        <Text className="font-outfit text-body text-cream">made for her moments</Text>
      </View>
      <View className="items-center gap-1">
        <Text className="font-outfit-medium text-label-s text-cream">
          Beauty · Wellness · Fashion · Events
        </Text>
        <Text className="font-outfit text-body-s text-cream opacity-70">Cairo, Egypt</Text>
      </View>
    </View>
  );
}
