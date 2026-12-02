import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { egp, provider, servicesOf } from '@/data/db';
import { photo } from '@/data/photos';
import { booking, duration, startBooking, totals, useBooking } from '@/hooks/use-booking';
import { toggle } from '@/hooks/use-filters';
import { toggleSavedProvider, toggleSavedService, useSession } from '@/hooks/use-session';

const ACTIONS: { label: string; icon: IconName }[] = [
  { label: 'Chat', icon: 'chat-24' },
  { label: 'Call', icon: 'phone-20' },
  { label: 'Map', icon: 'map-24' },
  { label: 'Share', icon: 'share-24' },
];

// Figma "V3 · Provider" (from screenshot).
export default function ProviderScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const PROVIDER = provider(id);
  const SERVICES = servicesOf(PROVIDER.id);
  const b = useBooking();
  const { saved: savedIds, savedServices } = useSession();
  const saved = savedIds.includes(PROVIDER.id);
  const { services } = totals(b);

  // Opening another provider starts a fresh draft (first service preselected).
  useEffect(() => {
    if (b.providerId !== PROVIDER.id) startBooking(PROVIDER.id);
  }, [PROVIDER.id, b.providerId]);

  return (
    <Screen tab>
      <Header
        title="Provider"
        right={
          <Pressable
            onPress={() => toggleSavedProvider(PROVIDER.id)}
            accessibilityRole="button"
            accessibilityLabel="Save provider"
            accessibilityState={{ selected: saved }}
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name={saved ? 'heart-18-filled' : 'heart-18'} />
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6" showsVerticalScrollIndicator={false}>
        <Image
          source={photo(PROVIDER.photo)}
          contentFit="cover"
          style={{ width: 220, height: 260, alignSelf: 'center', borderTopLeftRadius: 110, borderTopRightRadius: 110, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 }}
        />
        <View className="items-center gap-[6px]">
          <Text className="font-outfit-semibold text-display text-cocoa">{PROVIDER.name}</Text>
          <Text className="font-outfit text-body text-cocoa-soft">{PROVIDER.kind} · {PROVIDER.area} · {PROVIDER.km} km</Text>
          <View className="flex-row items-center gap-[6px] rounded-full bg-cream px-[14px] py-[6px]">
            <Icon name="star-13" />
            <Text className="font-outfit-medium text-label-s text-caramel-dark">
              {PROVIDER.rating} · {PROVIDER.reviews} reviews{PROVIDER.verified ? ' · Verified' : ''}
            </Text>
          </View>
        </View>

        {/* ponytail: chat/call/map/share land with Flow 05. */}
        <View className="flex-row gap-[10px]">
          {ACTIONS.map((a) => (
            <Pressable
              key={a.label}
              accessibilityRole="button"
              className="flex-1 items-center gap-2 rounded-3xl bg-cream py-4 active:opacity-70">
              <Icon name={a.icon} />
              <Text className="font-outfit-medium text-label text-cocoa">{a.label}</Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-title text-cocoa">Services</Text>
          {PROVIDER.id === 'layla' && (
            <Pressable onPress={() => router.push('/service')} hitSlop={8} className="active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel">Packages</Text>
            </Pressable>
          )}
        </View>

        <View className="gap-3">
          {SERVICES.map((s) => {
            const on = b.services.includes(s.id);
            return (
              <Pressable
                key={s.id}
                onPress={() => booking.set({ services: toggle(b.services, s.id) })}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                className={`flex-row items-center gap-3 rounded-3xl p-3 ${on ? 'bg-nude' : 'bg-cream'}`}>
                <Image source={photo(s.photo)} contentFit="cover" style={{ width: 54, height: 62, borderRadius: 27 }} />
                <View className="flex-1">
                  <Text className="font-outfit-medium text-heading text-cocoa">{s.name}</Text>
                  <Text className="font-outfit text-body text-cocoa-soft">{s.min} min</Text>
                </View>
                <View className="items-end gap-1">
                  <Text className="font-outfit-semibold text-title text-caramel">{egp(s.price)}</Text>
                  <Pressable onPress={() => toggleSavedService(s.id)} hitSlop={8} accessibilityLabel={`Save ${s.name}`}>
                    <Icon name={savedServices.includes(s.id) ? 'heart-16-filled' : 'heart-16'} />
                  </Pressable>
                </View>
                <View className={`h-10 w-10 items-center justify-center rounded-xl ${on ? 'bg-caramel' : 'bg-white'}`}>
                  <Icon name={on ? 'check-14' : 'plus-16'} />
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <FooterBar
        title={egp(services)}
        subtitle={`${b.services.length} services · ${duration(b)}`}
        action="Choose time"
        disabled={b.services.length === 0}
        onPress={() => router.push('/book')}
      />
    </Screen>
  );
}
