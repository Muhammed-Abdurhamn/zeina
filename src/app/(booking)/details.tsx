import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { BookingSteps } from '@/components/booking-steps';
import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, egp } from '@/data/db';
import { photo } from '@/data/photos';
import { booking, totals, useBooking } from '@/hooks/use-booking';
import { toggle } from '@/hooks/use-filters';

const { addons: ADDONS, promo: PROMO } = db;

const WHO: { id: 'me' | 'other' | 'child'; label: string; icon: IconName }[] = [
  { id: 'me', label: 'Me', icon: 'user-20' },
  { id: 'other', label: 'Someone else', icon: 'users-20' },
  { id: 'child', label: 'My child', icon: 'kid-18' },
];

const PHOTOS = [photo('bridal'), photo('salon')];
const ARCH = { width: 150, height: 180, borderTopLeftRadius: 75, borderTopRightRadius: 75, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 };

// Figma "V3 · Booking details" (from screenshot).
export default function DetailsScreen() {
  const b = useBooking();
  const { total } = totals(b);

  return (
    <Screen tab>
      <Header title="Booking details" />
      <BookingSteps current={2} />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text className="font-outfit-semibold text-title text-cocoa">Who is this for?</Text>
        <View className="flex-row gap-[10px]">
          {WHO.map((w) => {
            const on = b.who === w.id;
            return (
              <Pressable
                key={w.id}
                onPress={() => booking.set({ who: w.id })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                className={`flex-1 items-center gap-3 rounded-[28px] border-[1.4px] py-5 active:opacity-70 ${on ? 'border-caramel bg-nude' : 'border-cream bg-cream'}`}>
                <View className={`h-[52px] w-[52px] items-center justify-center rounded-full ${on ? 'bg-caramel' : 'bg-white'}`}>
                  <Icon name={w.icon} color={on ? Colors.white : Colors.caramel} />
                </View>
                <Text className="font-outfit-medium text-label-l text-cocoa">{w.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Add-ons</Text>
        <View className="gap-5 rounded-3xl bg-nude p-5">
          {ADDONS.map((a) => {
            const on = b.addons.includes(a.id);
            return (
              <Pressable
                key={a.id}
                onPress={() => booking.set({ addons: toggle(b.addons, a.id) })}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                className="flex-row items-center gap-4 active:opacity-70">
                <View className={`h-7 w-7 items-center justify-center rounded-[9px] ${on ? 'bg-caramel' : 'border-[1.6px] border-sand'}`}>
                  {on && <Icon name="check-14" />}
                </View>
                <Text className="flex-1 font-outfit text-label-l text-cocoa">{a.name}</Text>
                <Text className="font-outfit-medium text-label-l text-caramel">+ {egp(a.price)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Notes for your stylist</Text>
        <TextInput
          value={b.notes}
          onChangeText={(notes) => booking.set({ notes })}
          multiline
          placeholder="Anything your stylist should know?"
          placeholderTextColor={Colors.cocoaSoft}
          className="min-h-[120px] rounded-3xl bg-cream px-6 py-5 font-outfit text-label-l text-cocoa"
          style={{ textAlignVertical: 'top', lineHeight: 22 }}
        />

        <Text className="font-outfit-semibold text-title text-cocoa">Reference photos</Text>
        <View className="flex-row gap-3">
          {PHOTOS.map((p, i) => (
            <Image key={i} source={p} contentFit="cover" style={ARCH} />
          ))}
          {/* ponytail: image picker lands with the backend upload. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add reference photo"
            className="items-center justify-center gap-2 rounded-full border-[1.6px] border-sand bg-cream active:opacity-70"
            style={{ width: 150, height: 180 }}>
            <Icon name="upload-20" />
            <Text className="font-outfit-medium text-label-l text-caramel">Add</Text>
          </Pressable>
        </View>

        {b.promo ? (
          <View className="flex-row items-center gap-4 rounded-3xl bg-nude px-5 py-4">
            <Icon name="tag-18" />
            <View className="flex-1">
              <Text className="font-outfit-medium text-label-l text-cocoa">{PROMO.code} applied</Text>
              <Text className="font-outfit text-body text-cocoa-soft">
                {PROMO.pct}% off · valid till {PROMO.until}
              </Text>
            </View>
            <Pressable onPress={() => booking.set({ promo: false })} hitSlop={8} className="active:opacity-70">
              <Text className="font-outfit text-label-l text-caramel">Remove</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={() => booking.set({ promo: true })} className="flex-row items-center gap-4 rounded-3xl bg-cream px-5 py-4 active:opacity-70">
            <Icon name="tag-18" />
            <Text className="flex-1 font-outfit-medium text-label-l text-cocoa">Add promo code</Text>
            <Text className="font-outfit text-label-l text-caramel">Apply {PROMO.code}</Text>
          </Pressable>
        )}
      </ScrollView>
      <FooterBar title={egp(total)} subtitle="incl. add-on & discount" action="Review" onPress={() => router.push('/review')} />
    </Screen>
  );
}
