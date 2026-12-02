import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { StatusPill } from '@/components/status-pill';
import { Colors } from '@/constants/theme';
import { db, egp, newBookingId, set, useDb } from '@/data/db';
import { providerCard, STATUS } from '@/data/experiences';
import { addBooking, notify, userId } from '@/hooks/use-session';
import { photo } from '@/data/photos';

const BAR = { cream: 'bg-cream', nude: 'bg-nude', sand: 'bg-sand' } as const;

// Figma "V3 · Beauty team" (from screenshot): several pros booked for one event.
export default function TeamScreen() {
  useDb();
  const T = db.team;
  const sent = T.pros.every((p) => p.status === 'pending');
  // One pending booking per pro, on the event day; the team rows flip to pending.
  const sendRequests = () => {
    T.pros.forEach((p) =>
      addBooking({
        id: newBookingId(),
        userId: userId(),
        providerId: p.providerId,
        serviceIds: db.services.filter((s) => s.providerId === p.providerId).slice(0, 1).map((s) => s.id),
        stylist: 'any',
        date: 'Fri 12 Dec',
        time: `${p.time.split(' – ')[0]} PM`,
        place: 'home',
        status: 'pending',
        total: p.price,
        deposit: Math.ceil((p.price * db.depositPct) / 10) * 10,
        pay: 'visa',
        notes: `${T.event} · ${T.when}`,
      })
    );
    set('team', { pros: T.pros.map((p) => ({ ...p, status: 'pending' })) });
    notify({ kind: 'booking', icon: 'users-20', title: 'Team requests sent', body: `${T.pros.length} pros asked for ${T.when}.` });
    router.navigate('/bookings');
  };
  const removePro = (id: string) => set('team', { pros: T.pros.filter((p) => p.id !== id) });
  const total = T.pros.reduce((n, p) => n + p.price, 0);
  const schedule = [...T.pros].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

  return (
    <Screen>
      <Header
        title="Beauty team"
        right={
          <Pressable
            onPress={() => router.push('/explore')}
            accessibilityRole="button"
            accessibilityLabel="Add pro"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="plus-16" color={Colors.cocoa} />
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6" showsVerticalScrollIndicator={false}>
        <View className="gap-3 rounded-[28px] bg-caramel p-5">
          <Text className="font-outfit-medium text-label-s uppercase tracking-[1px] text-cream">{T.event}</Text>
          <Text className="font-outfit-semibold text-title text-white">{T.when}</Text>
          <View className="flex-row gap-2">
            <View className="flex-row items-center gap-[6px] rounded-full bg-white/20 px-4 py-[9px]">
              <Icon name="pin-20" color={Colors.white} />
              <Text className="font-outfit-medium text-label-s text-white">{T.where}</Text>
            </View>
            <View className="flex-row items-center gap-[6px] rounded-full bg-white/20 px-4 py-[9px]">
              <Icon name="users-20" color={Colors.white} />
              <Text className="font-outfit-medium text-label-s text-white">{T.people}</Text>
            </View>
          </View>
        </View>

        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-title text-cocoa">Your team · {T.pros.length} pros</Text>
          <Pressable onPress={() => router.push('/explore')} hitSlop={8} className="active:opacity-70">
            <Text className="font-outfit-medium text-label text-caramel">Add pro</Text>
          </Pressable>
        </View>

        <View className="gap-3">
          {T.pros.map((row) => {
            const p = providerCard(row.providerId);
            const s = STATUS[row.status as keyof typeof STATUS];
            return (
              <Pressable
                key={row.id}
                onPress={() => router.push({ pathname: '/provider', params: { id: p.id } })}
                onLongPress={() => removePro(row.id)}
                accessibilityHint="Long press to remove from the team"
                className="flex-row items-center gap-3 rounded-[28px] bg-cream p-3 active:opacity-70">
                <Image
                  source={photo(p.photo)}
                  contentFit="cover"
                  style={{ width: 100, height: 120, borderTopLeftRadius: 50, borderTopRightRadius: 50, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}
                />
                <View className="flex-1 gap-[2px]">
                  <Text className="font-outfit-medium text-label-s text-caramel">{row.category}</Text>
                  <Text className="font-outfit-medium text-heading text-cocoa" numberOfLines={1}>
                    {p.shortName}
                  </Text>
                  <Text className="font-outfit text-body text-cocoa-soft">{row.time}</Text>
                </View>
                <View className="items-end gap-2">
                  <StatusPill label={s.label} tone={s.tone} />
                  <Text className="font-outfit-semibold text-label-l text-cocoa">{egp(row.price)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Day schedule</Text>
        <View className="gap-[10px]">
          {schedule.map((row) => (
            <View key={row.id} className="flex-row items-center gap-3">
              <Text className="w-10 font-outfit text-body text-cocoa-soft">{row.start}</Text>
              <View className={`flex-1 rounded-full px-5 py-4 ${BAR[row.tone as keyof typeof BAR]}`}>
                <Text className="font-outfit-medium text-label text-cocoa">{row.bar}</Text>
              </View>
            </View>
          ))}
          <View className="mt-1 flex-row items-center gap-3 rounded-full bg-nude px-5 py-[14px]">
            <Icon name="check-14" color={Colors.caramel} />
            <Text className="flex-1 font-outfit text-body text-cocoa">{T.overlapNote}</Text>
          </View>
        </View>
      </ScrollView>
      <FooterBar
        title={egp(total)}
        subtitle={`Combined · ${T.pros.length} pros`}
        action={sent ? 'Requests sent' : 'Send requests'}
        disabled={sent || T.pros.length === 0}
        onPress={sendRequests}
      />
    </Screen>
  );
}

/** "12:30" → 750, "2:00" → 840 (afternoon hours wrap after noon). */
function toMinutes(t: string) {
  const [h, m] = t.split(':').map(Number);
  return (h < 9 ? h + 12 : h) * 60 + m;
}
