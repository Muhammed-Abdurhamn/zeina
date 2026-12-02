import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, update } from '@/data/db';
import { useSession } from '@/hooks/use-session';

const TOPICS: [IconName, string][] = [
  ['calendar-20', 'Booking issue'],
  ['card-20', 'Refunds'],
  ['flag-20', 'Report'],
];

// Figma "V3 · Help centre". Tickets are db rows (topic card → new ticket, tap an open one to close it). ponytail: search + chat are stubs.
export default function HelpScreen() {
  const [open, setOpen] = useState<number | null>(null);
  const { tickets } = useSession();
  const { bottom } = useSafeAreaInsets();

  return (
    <Screen>
      <Header title="Help centre" />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-6 pt-1" showsVerticalScrollIndicator={false}>
        <View className="h-[52px] flex-row items-center gap-[10px] rounded-full bg-cream px-[18px]">
          <Icon name="search-20" />
          <Text className="font-outfit text-body text-cocoa-soft">How can we help?</Text>
        </View>

        <View className="flex-row gap-3">
          {TOPICS.map(([icon, label]) => (
            <Pressable key={label} onPress={() => router.push({ pathname: '/ticket', params: { topic: label } })} accessibilityRole="button" className="flex-1 items-center gap-3 rounded-[28px] bg-cream py-5 active:opacity-70">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-white">
                <Icon name={icon} />
              </View>
              <Text className="font-outfit-medium text-label text-cocoa">{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Your tickets</Text>
        <View className="gap-3">
          {tickets.map((tk) => (
            <Pressable
              key={tk.id}
              disabled={!tk.open}
              onPress={() => update('tickets', tk.id, { open: false, status: 'Resolved', sub: `Closed ${db.calendar.today} Nov` })}
              accessibilityRole="button"
              accessibilityHint={tk.open ? 'Marks the ticket resolved' : undefined}
              className="flex-row items-center gap-3 rounded-[28px] bg-cream px-4 py-4 active:opacity-70">
              <View className="flex-1 gap-[2px]">
                <Text className="font-outfit text-body-s text-cocoa-soft">#{tk.id}</Text>
                <Text className="font-outfit-semibold text-label-l text-cocoa">{tk.title}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{tk.sub}</Text>
              </View>
              <View className={`rounded-full px-3 py-[6px] ${tk.open ? 'bg-caramel' : 'bg-white'}`}>
                <Text className={`font-outfit-medium text-label-s ${tk.open ? 'text-white' : 'text-caramel'}`}>{tk.status}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Popular questions</Text>
        <View className="rounded-[28px] bg-cream px-[18px] py-1">
          {db.faq.map((f, i) => (
            <View key={f.q} className={i ? 'border-t border-line' : ''}>
              <Pressable
                onPress={() => setOpen(open === i ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open === i }}
                className="flex-row items-center gap-3 py-4 active:opacity-70">
                <Text className="flex-1 font-outfit-medium text-label-l text-cocoa">{f.q}</Text>
                <View style={{ transform: [{ rotate: open === i ? '180deg' : '0deg' }] }}>
                  <Icon name="chevron-down" color={Colors.caramel} />
                </View>
              </Pressable>
              {open === i && <Text className="pb-4 font-outfit text-body text-cocoa-soft">{f.a}</Text>}
            </View>
          ))}
        </View>
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: Math.max(bottom, 16) }}>
        <Pressable
          accessibilityRole="button"
          className="flex-row items-center gap-3 rounded-full bg-caramel p-4 pr-6 active:opacity-70">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-cream">
            <Icon name="chat-24" />
          </View>
          <View className="flex-1">
            <Text className="font-outfit-semibold text-heading text-white">Chat with us</Text>
            <Text className="font-outfit text-body-s text-cream">Avg. reply 3 min</Text>
          </View>
          <Icon name="chevron-right" color={Colors.white} />
        </Pressable>
      </View>
    </Screen>
  );
}
