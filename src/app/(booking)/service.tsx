import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { db, egp, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { startBooking } from '@/hooks/use-booking';

const PACKAGE = db.package;
const PROVIDER = provider(PACKAGE.providerId);

// Figma "V3 · Service detail" (from screenshot): full-bleed photo under a caramel gradient.
export default function ServiceScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const [tier, setTier] = useState('Full');
  const [qty, setQty] = useState(PACKAGE.people);
  const total = Math.round((PACKAGE.price / PACKAGE.people) * qty);

  return (
    <View className="flex-1 bg-caramel">
      <Image source={photo(PACKAGE.photo)} contentFit="cover" style={{ position: 'absolute', width: '100%', height: '70%' }} />
      <View
        className="absolute inset-0"
        style={{ backgroundImage: 'linear-gradient(180deg, rgba(185,132,90,0) 30%, rgba(185,132,90,0.85) 55%, #b9845a 70%)' }}
      />
      <View className="flex-row items-center gap-3 px-5 pb-[10px]" style={{ paddingTop: top + 6 }}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-70">
          <Icon name="chevron-left" />
        </Pressable>
        <Text className="flex-1 font-outfit-medium text-label-l text-white">Service detail</Text>
        <Pressable onPress={() => router.push({ pathname: '/provider', params: { id: PROVIDER.id } })} accessibilityLabel={PROVIDER.name}>
          <Image source={photo(PROVIDER.photo)} contentFit="cover" style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: Colors.white }} />
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="grow justify-end gap-4 px-6 pb-4" showsVerticalScrollIndicator={false}>
        <Text className="font-outfit-semibold text-display text-white" style={{ fontSize: 44, lineHeight: 50 }}>
          {PACKAGE.title}
        </Text>
        <View className="flex-row gap-3">
          {PACKAGE.tiers.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTier(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: tier === t }}
              className={`rounded-[18px] border-[1.5px] border-white px-[22px] py-[14px] active:opacity-70 ${tier === t ? 'bg-cream' : ''}`}>
              <Text className={`font-outfit-medium text-label-l ${tier === t ? 'text-cocoa' : 'text-white'}`}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row items-center gap-2">
          <Icon name="star-13" color={Colors.white} />
          <Text className="font-outfit text-body text-white">
            {PACKAGE.rating.toFixed(1)} · {PACKAGE.reviews} reviews · {PROVIDER.name}
          </Text>
        </View>
        <Text className="font-outfit-semibold text-heading text-white">Description</Text>
        <Text className="font-outfit text-body text-cream" style={{ fontSize: 15, lineHeight: 22 }}>
          {PACKAGE.description}
        </Text>
      </ScrollView>

      <View className="flex-row items-center gap-3 rounded-t-[32px] bg-white/10 px-5 pt-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
        <View className="h-[54px] flex-row items-center gap-1 rounded-full bg-white/25 px-1">
          <Stepper icon="minus-16" onPress={() => setQty((q) => Math.max(1, q - 1))} label="Fewer guests" />
          <Text className="w-8 text-center font-outfit-medium text-label-l text-white">{qty}</Text>
          <Stepper icon="plus-16" onPress={() => setQty((q) => Math.min(12, q + 1))} label="More guests" />
        </View>
        <Pressable
          onPress={() => {
            // ponytail: package books its services at list price; tier/guest pricing waits for the API.
            startBooking(PROVIDER.id, PACKAGE.serviceIds);
            router.push('/book');
          }}
          accessibilityRole="button"
          className="h-[54px] flex-1 items-center justify-center rounded-full bg-cream active:opacity-70">
          <Text className="font-outfit-semibold text-heading text-cocoa">Book · {egp(total)}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Stepper({ icon, onPress, label }: { icon: 'minus-16' | 'plus-16'; onPress: () => void; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-[46px] w-[46px] items-center justify-center rounded-full bg-white active:opacity-70">
      <Icon name={icon} />
    </Pressable>
  );
}
