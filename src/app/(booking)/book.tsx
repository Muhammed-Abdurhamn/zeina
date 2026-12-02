import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, egp, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { booking, chosenServices, totals, useBooking } from '@/hooks/use-booking';

const { days: DAYS, month: MONTH, slots: SLOTS } = db.calendar;
const STYLISTS = db.stylists;

// Plain style objects: className isn't applied to Reanimated's Animated.View.
const styles = {
  ring: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: 'borderColor, transform',
    transitionDuration: 220,
    transitionTimingFunction: 'ease-out',
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(135deg, ${Colors.nude}, ${Colors.gold})`,
  },
} as const;

// Figma "V3 · Book appointment" (from screenshot).
export default function BookScreen() {
  const b = useBooking();
  const PROVIDER = provider(b.providerId);
  const day = DAYS.find((d) => d.n === b.day)!;
  const { services, transport } = totals(b);

  return (
    <Screen tab>
      <Header
        title="Book appointment"
        right={
          // ponytail: overflow menu has nothing to hold yet.
          <View className="h-11 w-11 items-center justify-center rounded-full bg-cream">
            <Icon name="dots-20" />
          </View>
        }
      />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-3 rounded-3xl bg-cream p-3">
          <Image source={photo(PROVIDER.photo)} contentFit="cover" style={{ width: 54, height: 54, borderRadius: 27 }} />
          <View className="flex-1">
            <Text className="font-outfit-medium text-heading text-cocoa">{PROVIDER.name}</Text>
            <Text className="font-outfit text-body text-cocoa-soft">
              {chosenServices(b).map((s) => s.name.replace('Signature ', '')).join(' + ')}
            </Text>
          </View>
          <Pressable onPress={() => router.back()} hitSlop={8} className="pr-2 active:opacity-70">
            <Text className="font-outfit-medium text-label text-caramel">Edit</Text>
          </Pressable>
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Choose your stylist</Text>
        <View className="flex-row justify-between">
          {STYLISTS.map((s) => {
            const on = b.stylist === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => booking.set({ stylist: s.id })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                className="items-center gap-2 active:opacity-70">
                {/* Ring + avatar use explicit styles (not toggled classes) so the circle stays round on
                    every platform; the ring fades/grows in instead of popping. */}
                <Animated.View style={[styles.ring, { borderColor: on ? Colors.caramel : 'transparent', transform: [{ scale: on ? 1 : 0.92 }] }]}>
                  <View style={styles.avatar}>
                    <Text className="font-outfit-semibold text-cocoa" style={{ fontSize: s.id === 'any' ? 24 : 20 }}>
                      {s.initials}
                    </Text>
                  </View>
                </Animated.View>
                <Text className={`font-outfit-medium text-label ${on ? 'text-caramel' : 'text-cocoa'}`}>{s.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-title text-cocoa">{MONTH}</Text>
          {/* ponytail: one mock week; month paging needs real availability. */}
          <View className="flex-row gap-[6px]">
            <View className="h-11 w-11 items-center justify-center rounded-full bg-cream"><Icon name="chevron-left" /></View>
            <View className="h-11 w-11 items-center justify-center rounded-full bg-cream"><Icon name="chevron-right" /></View>
          </View>
        </View>
        <View className="flex-row gap-2">
          {DAYS.map((d) => {
            const on = b.day === d.n;
            return (
              <Pressable
                key={d.n}
                disabled={d.off}
                onPress={() => booking.set({ day: d.n })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled: d.off }}
                className={`flex-1 items-center gap-1 rounded-full py-4 ${on ? 'bg-caramel' : 'bg-cream'} ${d.off ? 'opacity-50' : 'active:opacity-70'}`}>
                <Text className={`font-outfit text-label ${on ? 'text-cream' : 'text-cocoa-soft'}`}>{d.d}</Text>
                <Text className={`font-outfit-semibold text-title ${on ? 'text-white' : 'text-cocoa'}`}>{d.n}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row gap-[10px]">
          {(['salon', 'home'] as const).filter((p) => p === 'salon' || PROVIDER.homeVisit).map((p) => {
            const on = b.place === p;
            return (
              <Pressable
                key={p}
                onPress={() => booking.set({ place: p })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                className={`h-[54px] flex-1 flex-row items-center justify-center gap-2 rounded-full border-[1.4px] ${on ? 'border-caramel bg-nude' : 'border-sand'} active:opacity-70`}>
                <Icon name={p === 'salon' ? 'home-15' : 'home2-15'} color={Colors.caramel} />
                <Text className="font-outfit-medium text-label-l text-cocoa">{p === 'salon' ? 'Salon' : 'Home visit'}</Text>
              </Pressable>
            );
          })}
        </View>

        {SLOTS.map((g) => (
          <View key={g.label} className="gap-3">
            <Text className="font-outfit text-heading text-cocoa-soft">{g.label}</Text>
            <View className="flex-row flex-wrap gap-[10px]">
              {g.times.map(({ t, off }) => {
                const on = b.time === t;
                return (
                  <Pressable
                    key={t}
                    disabled={off}
                    onPress={() => booking.set({ time: t })}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on, disabled: off }}
                    className={`h-[52px] w-[74px] items-center justify-center rounded-[18px] ${
                      on ? 'bg-caramel' : off ? 'border-[1.4px] border-nude' : 'bg-cream active:opacity-70'
                    }`}>
                    <Text className={`font-outfit-medium text-label-l ${on ? 'text-white' : off ? 'text-sand' : 'text-cocoa'}`}>{t}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
      <FooterBar
        title={`${day.d} ${day.n} Nov · ${b.time ?? '—'}`}
        subtitle={`${b.place === 'home' ? 'Home visit' : 'Salon'} · ${egp(services + transport)}`}
        action="Continue"
        disabled={!b.time}
        onPress={() => router.push('/details')}
      />
    </Screen>
  );
}
