import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Chip } from '@/components/chip';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { db, egp, provider, service } from '@/data/db';
import { startBooking } from '@/hooks/use-booking';

type DealCategory = (typeof db.deals)[number]['category'];

const DAYS = ['Today · 14', 'Tomorrow · 22'] as const;
const CATS: { label: string; value: DealCategory | null; icon?: IconName }[] = [
  { label: 'All', value: null },
  { label: 'Hair', value: 'hair', icon: 'scissors-18' },
  { label: 'Nails', value: 'nails' },
  { label: 'Spa', value: 'spa', icon: 'sparkle-18' },
];

// Figma "V3 · Last-minute" (built from the screenshot: Figma rate limit hit before its design context).
export default function LastMinuteScreen() {
  const [day, setDay] = useState<(typeof DAYS)[number]>(DAYS[0]);
  const [cat, setCat] = useState<DealCategory | null>(null);
  // ponytail: Tomorrow shows the same mock deals.
  const deals = (cat ? db.deals.filter((d) => d.category === cat) : db.deals).map((d) => {
    const s = service(d.serviceId);
    const p = provider(s.providerId);
    return { ...d, was: s.price, provider: `${p.shortName} · ${p.km} km`, providerId: p.id, serviceId: s.id };
  });

  return (
    <Screen tab>
      <View className="flex-row items-center justify-between px-5 pb-[10px] pt-[6px]">
        <BackButton />
        <Text className="font-outfit-semibold text-heading text-cocoa">Last-minute</Text>
        <Pressable
          onPress={() => router.push('/filters')}
          accessibilityRole="button"
          accessibilityLabel="Filters"
          className="h-11 w-11 items-center justify-center rounded-full bg-caramel active:opacity-70">
          <Icon name="sliders-20" />
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="gap-4 px-5 pb-8" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-3 rounded-3xl bg-caramel p-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-cream">
            <Icon name="bolt-18" />
          </View>
          <View className="flex-1">
            <Text className="font-outfit-semibold text-heading text-white">Up to 30% off tonight</Text>
            <Text className="font-outfit text-body-s text-cream">Open slots published by providers near you</Text>
          </View>
        </View>

        <View className="flex-row rounded-full bg-cream p-1">
          {DAYS.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDay(d)}
              accessibilityRole="tab"
              accessibilityState={{ selected: day === d }}
              className={`flex-1 items-center rounded-full py-[9px] ${day === d ? 'bg-caramel' : ''}`}>
              <Text className={`font-outfit-medium text-label-s ${day === d ? 'text-white' : 'text-cocoa-soft'}`}>
                {d}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row gap-2">
          {CATS.map((c) => (
            <Chip key={c.label} label={c.label} icon={c.icon} active={cat === c.value} onPress={() => setCat(c.value)} />
          ))}
        </View>

        {deals.map((d) => {
          const [clock, ampm] = d.time.split(' ');
          return (
            <View key={d.id} className="flex-row items-center gap-3 rounded-3xl bg-cream p-3">
              <View className="h-14 w-14 items-center justify-center rounded-full bg-white">
                <Text className="font-outfit-semibold text-label text-caramel">{clock}</Text>
                <Text className="font-outfit-medium text-label-s text-caramel">{ampm}</Text>
              </View>
              <View className="flex-1 gap-[2px]">
                <Text className="font-outfit-semibold text-label text-cocoa">{d.title}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{d.provider}</Text>
                <View className="flex-row items-center gap-[6px]">
                  <Text className="font-outfit-semibold text-label text-caramel">{egp(d.price)}</Text>
                  <Text className="font-outfit text-body-s text-cocoa-soft line-through">{d.was.toLocaleString('en-US')}</Text>
                  <View className="rounded-full bg-nude px-[6px] py-[2px]">
                    <Text className="font-outfit-medium text-label-s text-caramel-dark">
                      -{Math.round((1 - d.price / d.was) * 100)}%
                    </Text>
                  </View>
                </View>
              </View>
              <Pressable
                onPress={() => {
                  startBooking(d.providerId, [d.serviceId]);
                  router.push('/book');
                }}
                accessibilityRole="button"
                accessibilityLabel={`Book ${d.title}`}
                className="rounded-full bg-caramel px-4 py-2 active:opacity-70">
                <Text className="font-outfit-semibold text-label-s text-white">Book</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
