import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { db, egp, provider } from '@/data/db';
import { rescheduleBooking } from '@/hooks/use-booking';
import { addActivity, addWallet, notify, updateBooking, useSession } from '@/hooks/use-session';

const REASONS = ['My plans changed', 'Found another provider', 'Price too high', 'Something else'];

// Figma "V3 · Cancel booking" sheet (from screenshot). transparentModal over the booking screen.
export default function CancelSheet() {
  const { bottom } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { bookings } = useSession();
  const [reason, setReason] = useState(REASONS[0]);
  const bk = bookings.find((b) => b.id === id) ?? bookings[0];
  // Root-level modal: no session (deep link / reload) → onboarding.
  if (!bk) return <Redirect href="/welcome" />;
  const PROVIDER = provider(bk.providerId);
  const payLabel = db.payMethods.find((m) => m.id === bk.pay)?.label ?? bk.pay;

  const cancel = () => {
    updateBooking(bk.id, { status: 'cancelled', cancelReason: reason });
    // Deposit comes back to the wallet (ponytail: card refunds have no gateway, so wallet it is).
    addWallet(bk.deposit);
    addActivity({ icon: 'card-20', title: `Refund · ${PROVIDER.shortName}`, amount: `+ ${egp(bk.deposit)}`, positive: true });
    notify({ kind: 'booking', icon: 'card-20', title: 'Booking cancelled', body: `${egp(bk.deposit)} refunded to your wallet.` });
    router.back();
  };
  const reschedule = () => {
    rescheduleBooking(bk);
    router.replace('/book');
  };

  return (
    <View className="flex-1 justify-end">
      <Pressable onPress={() => router.back()} accessibilityLabel="Close" className="absolute inset-0 bg-cocoa/90" />
      <Animated.View entering={SlideInDown.duration(280)}>
        <View className="gap-4 rounded-t-[36px] bg-white px-6 pt-[10px]" style={{ paddingBottom: Math.max(bottom, 16) }}>
          <View className="mb-[6px] h-[5px] w-11 self-center rounded-full bg-sand" />
          <View className="gap-1">
            <Text className="font-outfit-semibold text-display text-cocoa">Cancel booking?</Text>
            <Text className="font-outfit text-label-l text-cocoa-soft">
              {PROVIDER.name} · {bk.date}, {bk.time}
            </Text>
          </View>

          <View className="flex-row items-center gap-4 rounded-3xl bg-nude px-5 py-4">
            <Icon name="shield-20" />
            <View className="flex-1">
              <Text className="font-outfit-medium text-heading text-cocoa">Free cancellation</Text>
              <Text className="font-outfit text-body text-cocoa-soft">
                {egp(bk.deposit)} refunded to {payLabel} in 3–5 days
              </Text>
            </View>
          </View>

          <Text className="font-outfit-semibold text-title text-cocoa">Tell us why</Text>
          <View className="gap-[10px]">
            {REASONS.map((r) => {
              const on = reason === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setReason(r)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  className={`flex-row items-center gap-3 rounded-full border-[1.4px] px-4 py-[14px] active:opacity-70 ${
                    on ? 'border-caramel bg-nude' : 'border-cream bg-cream'
                  }`}>
                  <View className={`h-6 w-6 items-center justify-center rounded-full ${on ? 'bg-caramel' : 'border-[1.6px] border-sand'}`}>
                    {on && <View className="h-[10px] w-[10px] rounded-full bg-white" />}
                  </View>
                  <Text className="font-outfit-medium text-label-l text-cocoa">{r}</Text>
                </Pressable>
              );
            })}
          </View>

          <View className="flex-row items-center gap-3 rounded-3xl bg-cream px-4 py-[14px]">
            <Icon name="calendar-15" color={Colors.caramel} />
            <Text className="flex-1 font-outfit text-label-l text-cocoa">Rescheduling is free</Text>
            <Pressable onPress={reschedule} hitSlop={8} className="active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel">Reschedule</Text>
            </Pressable>
          </View>

          <View className="flex-row gap-3">
            <Button variant="outline" label="Keep it" className="flex-1" onPress={() => router.back()} />
            <Button variant="dark" label="Cancel" className="flex-1" onPress={cancel} />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
