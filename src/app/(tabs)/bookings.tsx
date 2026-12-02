import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { type Booking, bookingTitle, daysAway, isUpcoming, provider, whenShort } from '@/data/db';
import { photo } from '@/data/photos';
import { useSession } from '@/hooks/use-session';

const TABS = ['Upcoming', 'Past', 'Cancelled'] as const;
type Tab = (typeof TABS)[number];

const STATUS: Record<Booking['status'], { label: string; pill?: boolean; cls: string }> = {
  pending: { label: 'Pending', pill: true, cls: 'text-caramel-dark' },
  paid: { label: 'Paid', pill: true, cls: 'text-cocoa' },
  confirmed: { label: 'Confirmed', cls: 'text-caramel' },
  completed: { label: 'Completed', cls: 'text-cocoa-soft' },
  cancelled: { label: 'Cancelled', cls: 'text-cocoa-soft' },
};

const open = (b: Booking) => router.push({ pathname: '/booking', params: { id: b.id } });

// Figma "V3 · My bookings" (from screenshot). Hero = the next upcoming booking, then the rest as rows.
export default function BookingsScreen() {
  const [tab, setTab] = useState<Tab>('Upcoming');
  const { bookings } = useSession();
  const list = bookings.filter((b) =>
    tab === 'Upcoming' ? isUpcoming(b) : tab === 'Past' ? b.status === 'completed' : b.status === 'cancelled'
  );
  const [hero, ...rest] = tab === 'Upcoming' ? list : [];
  const rows = tab === 'Upcoming' ? rest : list;

  return (
    <Screen tab>
      <View className="gap-5 px-5 pb-5 pt-[6px]">
        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-display text-cocoa">My bookings</Text>
          {/* ponytail: calendar view lands later; the button is decorative for now. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Calendar"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="calendar-20" color={Colors.cocoa} />
          </Pressable>
        </View>
        <View className="flex-row rounded-full bg-cream p-1">
          {TABS.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              className={`flex-1 items-center rounded-full py-3 ${tab === t ? 'bg-caramel' : ''}`}>
              <Text className={`font-outfit-medium text-label-l ${tab === t ? 'text-white' : 'text-cocoa-soft'}`}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView contentContainerClassName="gap-4 px-5 pb-8" showsVerticalScrollIndicator={false}>
        {hero && <Hero b={hero} />}
        {rows.length > 0 && (
          <Text className="font-outfit-semibold text-title text-cocoa">
            {tab === 'Upcoming' ? 'Coming up' : tab === 'Past' ? 'Past visits' : 'Cancelled'}
          </Text>
        )}
        {rows.map((b) => (
          <Row key={b.id} b={b} />
        ))}
        {list.length === 0 && (
          <View className="items-center gap-3 py-16">
            <Text className="font-outfit text-body text-cocoa-soft">No {tab.toLowerCase()} bookings yet.</Text>
            <Pressable onPress={() => router.navigate('/explore')} className="rounded-full bg-caramel px-5 py-3 active:opacity-70">
              <Text className="font-outfit-semibold text-label text-white">Explore artists</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

// Caramel card: countdown pill, service title, date, cream CTA; the provider photo arches in on the right.
function Hero({ b }: { b: Booking }) {
  const p = provider(b.providerId);
  return (
    <Pressable onPress={() => open(b)} className="flex-row overflow-hidden rounded-[28px] bg-caramel active:opacity-70">
      <View className="flex-1 gap-3 py-[18px] pl-[18px] pr-2">
        <View className="self-start rounded-full bg-white/20 px-3 py-[6px]">
          <Text className="font-outfit-medium text-label-s text-white">
            {daysAway(b)} · {STATUS[b.status].label}
          </Text>
        </View>
        <Text className="font-outfit-semibold text-title text-white">{bookingTitle(b)}</Text>
        <Text className="font-outfit text-body text-cream">
          {b.date} · {b.time}
        </Text>
        <View className="mt-1 self-start rounded-full bg-cream px-4 py-[10px]">
          <Text className="font-outfit-medium text-label text-cocoa">View details</Text>
        </View>
      </View>
      <Image source={photo(p.photo)} contentFit="cover" style={{ width: 128, borderTopLeftRadius: 64 }} />
    </Pressable>
  );
}

function Row({ b }: { b: Booking }) {
  const p = provider(b.providerId);
  const s = STATUS[b.status];
  return (
    <Pressable onPress={() => open(b)} className="flex-row items-center gap-3 rounded-[28px] bg-cream p-3 active:opacity-70">
      <Image source={photo(p.photo)} contentFit="cover" style={{ width: 76, height: 76, borderRadius: 38 }} />
      <View className="flex-1 gap-1">
        <Text className="font-outfit-semibold text-heading text-cocoa" numberOfLines={1}>
          {bookingTitle(b)}
        </Text>
        <Text className="font-outfit text-body text-cocoa-soft">
          {p.shortName} · {whenShort(b)}
        </Text>
        <View className={`flex-row items-center gap-2 self-start ${s.pill ? 'rounded-full bg-nude px-3 py-[6px]' : 'px-1 py-1'}`}>
          <View className={`h-2 w-2 rounded-full ${s.pill ? 'bg-cocoa' : isUpcoming(b) ? 'bg-caramel' : 'bg-cocoa-soft'}`} />
          <Text className={`font-outfit-medium text-label ${s.cls}`}>{s.label}</Text>
        </View>
      </View>
      <View className="pr-1">
        <Icon name="chevron-right" color={Colors.caramel} />
      </View>
    </Pressable>
  );
}
