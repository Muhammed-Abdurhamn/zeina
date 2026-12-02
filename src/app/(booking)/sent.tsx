import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Timeline, type TimelineStep } from '@/components/timeline';
import { db, egp, provider } from '@/data/db';
import { useSession } from '@/hooks/use-session';

// Figma "V3 · Request sent" (from screenshot). Shows the booking `id` placed by Review.
export default function SentScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useSession();
  const bk = bookings.find((b) => b.id === id) ?? bookings[0];
  const PROVIDER = provider(bk.providerId);
  const paid = `${egp(bk.deposit)} · ${db.payMethods.find((m) => m.id === bk.pay)?.label ?? bk.pay}`;
  const steps: TimelineStep[] = [
    { title: 'Deposit paid', sub: paid, state: 'done' },
    { title: 'Awaiting confirmation', sub: 'Usually under 15 min', state: 'now' },
    { title: 'Confirmed', sub: 'Reminders 24h & 2h before', state: 'todo' },
    { title: 'Service & review', sub: 'Rate your experience', state: 'todo' },
  ];

  return (
    <Screen>
      <ScrollView contentContainerClassName="grow items-center gap-5 px-6 pb-6 pt-12" showsVerticalScrollIndicator={false}>
        <View className="h-[120px] w-[120px] items-center justify-center rounded-full bg-nude">
          <View className="h-[92px] w-[92px] items-center justify-center rounded-full bg-caramel">
            <Icon name="check-40" />
          </View>
        </View>
        <Text className="font-outfit-semibold text-display text-cocoa">Request sent!</Text>
        <Text className="text-center font-outfit text-label-l text-cocoa-soft">
          {PROVIDER.name} usually confirms within 15 minutes.{'\n'}We&apos;ll notify you right away.
        </Text>
        <View className="flex-row items-center gap-2 rounded-full bg-nude px-5 py-3">
          <View className="h-2 w-2 rounded-full bg-caramel-dark" />
          <Text className="font-outfit-medium text-label-l text-caramel-dark">Pending confirmation</Text>
        </View>

        <Timeline steps={steps} />

        <View className="w-full flex-row items-center gap-4 rounded-[28px] bg-caramel p-6">
          <View className="h-[88px] w-[88px] items-center justify-center rounded-[22px] bg-white">
            <Icon name="qr-40" />
          </View>
          <View className="flex-1">
            <Text className="font-outfit-medium text-heading text-white">Booking {bk.id}</Text>
            <Text className="font-outfit text-label-l text-cream">Show this QR at check-in to redeem {db.promo.code}.</Text>
          </View>
        </View>

        <View className="flex-1" />
        <Button label="View my booking" className="w-full" onPress={() => router.replace('/bookings')} />
        <Pressable onPress={() => router.replace('/home')} hitSlop={8} className="active:opacity-70">
          <Text className="font-outfit-medium text-label-l text-caramel">Back to home</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
