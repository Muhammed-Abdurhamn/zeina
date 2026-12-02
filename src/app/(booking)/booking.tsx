import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Timeline, type TimelineStep } from '@/components/timeline';
import { Colors } from '@/constants/theme';
import { type Booking, bookingTitle, daysAway, db, egp, isUpcoming, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { rescheduleBooking, startBooking } from '@/hooks/use-booking';
import { useSession } from '@/hooks/use-session';

const PILL: Record<Booking['status'], [string, string]> = {
  pending: ['Pending confirmation', 'bg-nude text-caramel-dark'],
  confirmed: ['Confirmed', 'bg-caramel text-white'],
  paid: ['Paid in full', 'bg-cocoa text-white'],
  completed: ['Completed', 'bg-cream text-cocoa-soft'],
  cancelled: ['Cancelled', 'bg-cream text-cocoa-soft'],
};

// How far along the Sent-screen timeline each status is.
const PROGRESS: Record<Booking['status'], number> = { pending: 1, confirmed: 2, paid: 3, completed: 4, cancelled: 0 };

// Booking detail: status timeline (same as Request sent), receipt and the Flow 04 actions.
export default function BookingScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useSession();
  const bk = bookings.find((b) => b.id === id) ?? bookings[0];
  const PROVIDER = provider(bk.providerId);
  const [pillLabel, pillCls] = PILL[bk.status];
  const payLabel = db.payMethods.find((m) => m.id === bk.pay)?.label ?? bk.pay;
  const done = PROGRESS[bk.status];
  const state = (i: number): TimelineStep['state'] => (i < done ? 'done' : i === done ? 'now' : 'todo');
  const steps: TimelineStep[] =
    bk.status === 'cancelled'
      ? [
          { title: 'Deposit paid', sub: `${egp(bk.deposit)} · ${payLabel}`, state: 'done' },
          { title: 'Cancelled', sub: `${egp(bk.deposit)} refunded to ${payLabel} in 3–5 days`, state: 'now' },
        ]
      : [
          { title: 'Deposit paid', sub: `${egp(bk.deposit)} · ${payLabel}`, state: state(0) },
          { title: 'Confirmed', sub: done > 1 ? 'Reminders 24h & 2h before' : 'Usually under 15 min', state: state(1) },
          { title: 'Paid in full', sub: `${egp(bk.total)} · ${payLabel}`, state: state(2) },
          { title: 'Service & review', sub: bk.reviewed ? 'Thanks for your review' : 'Rate your experience', state: state(3) },
        ];
  const reschedule = () => {
    rescheduleBooking(bk);
    router.push('/book');
  };
  const bookAgain = () => {
    startBooking(bk.providerId, bk.serviceIds);
    router.push('/book');
  };

  return (
    <Screen>
      <Header title="Booking" />
      <ScrollView contentContainerClassName="gap-4 px-5 pb-6" showsVerticalScrollIndicator={false}>
        <View className="gap-4 rounded-3xl bg-cream p-4">
          <View className="flex-row items-center gap-3">
            <Image source={photo(PROVIDER.photo)} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 28 }} />
            <View className="flex-1">
              <Text className="font-outfit-semibold text-heading text-cocoa">{bookingTitle(bk)}</Text>
              <Text className="font-outfit text-body text-cocoa-soft">{PROVIDER.name}</Text>
            </View>
          </View>
          <View className="h-px bg-line" />
          <View className="flex-row items-center gap-3">
            <Icon name="calendar-15" />
            <Text className="flex-1 font-outfit text-label-l text-cocoa">
              {bk.date} · {bk.time}
            </Text>
            {isUpcoming(bk) && <Text className="font-outfit-medium text-label-s text-caramel-dark">{daysAway(bk)}</Text>}
          </View>
          <View className="flex-row items-center gap-3">
            <Icon name="pin-20" color={Colors.caramel} />
            <Text className="flex-1 font-outfit text-label-l text-cocoa">
              {bk.place === 'home' ? 'Home visit · your address' : PROVIDER.address}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-outfit text-body-s text-cocoa-soft">Booking {bk.id}</Text>
            <View className={`rounded-full px-3 py-[6px] ${pillCls.split(' ')[0]}`}>
              <Text className={`font-outfit-medium text-label-s ${pillCls.split(' ')[1]}`}>{pillLabel}</Text>
            </View>
          </View>
        </View>

        <Timeline steps={steps} />

        <View className="gap-3 rounded-3xl bg-cream p-5">
          <Row name="Total" value={egp(bk.total)} />
          <Row name={`Deposit · ${payLabel}`} value={egp(bk.deposit)} caramel />
          <View className="my-1 h-px bg-line" />
          {bk.status === 'cancelled' ? (
            <Row name="Refund" value={egp(bk.deposit)} />
          ) : (
            <Row name={bk.status === 'paid' || bk.status === 'completed' ? 'Paid' : 'Due after service'} value={egp(bk.total - bk.deposit)} />
          )}
        </View>

        {isUpcoming(bk) && (
          <View className="gap-3">
            <Button variant="outline" label="Reschedule" leftIcon="calendar-15" onPress={reschedule} />
            <Pressable
              onPress={() => router.push({ pathname: '/cancel', params: { id: bk.id } })}
              accessibilityRole="button"
              className="h-[54px] items-center justify-center rounded-full active:opacity-70">
              <Text className="font-outfit-medium text-label-l text-cocoa-soft">Cancel booking</Text>
            </Pressable>
          </View>
        )}
        {bk.status === 'completed' && !bk.reviewed && (
          <Button label="Rate your visit" rightIcon="arrow-right-18" onPress={() => router.push({ pathname: '/rate', params: { id: bk.id } })} />
        )}
        {(bk.status === 'completed' || bk.status === 'cancelled') && (
          <Button variant={bk.reviewed || bk.status === 'cancelled' ? 'primary' : 'outline'} label="Book again" onPress={bookAgain} />
        )}
      </ScrollView>
    </Screen>
  );
}

function Row({ name, value, caramel }: { name: string; value: string; caramel?: boolean }) {
  return (
    <View className="flex-row justify-between">
      <Text className="font-outfit text-label-l text-cocoa-soft">{name}</Text>
      <Text className={`font-outfit-medium text-label-l ${caramel ? 'text-caramel' : 'text-cocoa'}`}>{value}</Text>
    </View>
  );
}
