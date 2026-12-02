import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BookingSteps } from '@/components/booking-steps';
import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, egp, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { booking, chosenAddons, chosenServices, placeBooking, totals, useBooking } from '@/hooks/use-booking';

const { days: DAYS } = db.calendar;
const { payMethods: PAY_METHODS, promo: PROMO, stylists: STYLISTS } = db;

// Figma "V3 · Review & pay" (from screenshot).
export default function ReviewScreen() {
  const b = useBooking();
  const PROVIDER = provider(b.providerId);
  const t = totals(b);
  const day = DAYS.find((d) => d.n === b.day)!;
  const stylist = STYLISTS.find((s) => s.id === b.stylist)!;
  const lines = [
    ...chosenServices(b).map((s) => [s.name, s.price] as const),
    ...chosenAddons(b).map((a) => [a.short, a.price] as const),
    ...(t.transport ? [['Transport', t.transport] as const] : []),
  ];

  return (
    <Screen tab>
      <Header title="Review & pay" />
      <BookingSteps current={3} />
      <ScrollView contentContainerClassName="gap-4 px-5 pb-6" showsVerticalScrollIndicator={false}>
        <View className="gap-4 rounded-3xl bg-cream p-4">
          <View className="flex-row items-center gap-3">
            <Image source={photo(PROVIDER.photo)} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 28 }} />
            <View className="flex-1">
              <Text className="font-outfit-semibold text-title text-cocoa">{PROVIDER.name}</Text>
              <Text className="font-outfit text-body text-cocoa-soft">
                with {stylist.id === 'any' ? 'any stylist' : stylist.name} · {b.place === 'home' ? 'Home visit' : 'Salon'}
              </Text>
            </View>
            <Pressable onPress={() => router.back()} hitSlop={8} className="active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel">Edit</Text>
            </Pressable>
          </View>
          <View className="h-px bg-line" />
          <View className="flex-row items-center gap-3">
            <Icon name="calendar-15" />
            <Text className="font-outfit text-label-l text-cocoa">
              {day.d} {day.n} Nov · {b.time} – 5:00 PM
            </Text>
          </View>
          <View className="flex-row items-center gap-3">
            <Icon name="pin-20" color={Colors.caramel} />
            <Text className="font-outfit text-label-l text-cocoa">{PROVIDER.address}</Text>
          </View>
        </View>

        <View className="gap-3 rounded-3xl bg-cream p-5">
          {lines.map(([name, price]) => (
            <Row key={name} name={name} value={egp(price)} />
          ))}
          {b.promo && <Row name={`Promo ${PROMO.code}`} value={`– ${egp(t.discount)}`} caramel />}
          <View className="my-1 h-px bg-line" />
          <View className="flex-row justify-between">
            <Text className="font-outfit-semibold text-title text-cocoa">Total</Text>
            <Text className="font-outfit-semibold text-title text-cocoa">{egp(t.total)}</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-4 rounded-3xl bg-caramel p-5">
          <View className="h-14 w-14 items-center justify-center rounded-full bg-cream">
            <Icon name="card-20" />
          </View>
          <View className="flex-1">
            <Text className="font-outfit-medium text-heading text-white">Deposit due now · {egp(t.deposit)}</Text>
            <Text className="font-outfit text-body text-cream">Remaining {egp(t.total - t.deposit)} paid after service</Text>
          </View>
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Pay with</Text>
        {/* ponytail: no payment SDK; picking a method only changes the receipt line. */}
        {PAY_METHODS.map((m) => {
          const on = b.pay === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={() => booking.set({ pay: m.id as typeof b.pay })}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              className={`flex-row items-center gap-4 rounded-full border-[1.4px] p-3 active:opacity-70 ${on ? 'border-caramel bg-nude' : 'border-cream bg-cream'}`}>
              <View className="h-12 w-12 items-center justify-center rounded-full bg-white">
                <Icon name={m.icon as IconName} color={Colors.caramel} />
              </View>
              <View className="flex-1">
                <Text className="font-outfit-medium text-label-l text-cocoa">{m.title}</Text>
                <Text className="font-outfit text-body text-cocoa-soft">{m.sub}</Text>
              </View>
              <View className={`mr-2 h-6 w-6 items-center justify-center rounded-full ${on ? 'bg-caramel' : 'border-[1.6px] border-sand'}`}>
                {on && <View className="h-[10px] w-[10px] rounded-full bg-white" />}
              </View>
            </Pressable>
          );
        })}

        <View className="flex-row items-center gap-2">
          <Icon name="info-16" />
          <Text className="font-outfit text-body text-cocoa-soft">
            Free cancellation until {DAYS.find((d) => d.n === b.day - 1)?.d ?? 'Tue'} {b.day - 1} Nov, {b.time} PM.
          </Text>
        </View>
      </ScrollView>
      <FooterBar
        title={egp(t.deposit)}
        subtitle="Deposit · secure payment"
        action="Pay now"
        // ponytail: no payment SDK; "paying" just records the booking.
        onPress={() => router.replace({ pathname: '/sent', params: { id: placeBooking() } })}
      />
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
