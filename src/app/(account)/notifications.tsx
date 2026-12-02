import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Chip } from '@/components/chip';
import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import type { Notification } from '@/data/db';
import { markAllRead, markRead, useSession } from '@/hooks/use-session';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'booking', label: 'Bookings' },
  { id: 'offer', label: 'Offers' },
  { id: 'provider', label: 'Providers' },
] as const;

// Figma "V3 · Notifications". Read state lives on the notification rows (persisted).
export default function NotificationsScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const { notifications } = useSession();
  const read = notifications.filter((n) => n.read).map((n) => n.id);

  const list = notifications.filter((n) => filter === 'all' || n.kind === filter);
  const today = list.filter((n) => n.today);
  const earlier = list.filter((n) => !n.today);

  return (
    <Screen>
      <Header
        title="Notifications"
        right={
          <Pressable
            onPress={markAllRead}
            hitSlop={8}
            accessibilityRole="button"
            className="active:opacity-70">
            {/* Wider than the Header's 44pt slot: overflows into the page padding on purpose. */}
            <Text numberOfLines={1} className="w-16 text-right font-outfit-medium text-label text-caramel">
              Read all
            </Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-4 px-5 pb-8 pt-1" showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2">
          {FILTERS.map((f) => (
            <Chip key={f.id} label={f.label} active={filter === f.id} onPress={() => setFilter(f.id)} />
          ))}
        </ScrollView>

        {today.length > 0 && <Section title="Today" items={today} read={read} onPress={markRead} />}
        {earlier.length > 0 && <Section title="Earlier" items={earlier} read={read} onPress={markRead} />}
        {list.length === 0 && <Text className="font-outfit text-body text-cocoa-soft">Nothing here yet.</Text>}
      </ScrollView>
    </Screen>
  );
}

function Section({
  title,
  items,
  read,
  onPress,
}: {
  title: string;
  items: Notification[];
  read: string[];
  onPress: (id: string) => void;
}) {
  return (
    <View className="gap-3">
      <Text className="font-outfit-medium text-label text-cocoa-soft">{title}</Text>
      {items.map((n) => {
        const unread = !read.includes(n.id);
        return (
          <Pressable
            key={n.id}
            onPress={() => onPress(n.id)}
            accessibilityRole="button"
            className={`flex-row items-start gap-3 rounded-[28px] px-4 py-4 active:opacity-70 ${unread ? 'bg-nude' : ''}`}>
            <View className={`h-11 w-11 items-center justify-center rounded-full ${unread ? 'bg-caramel' : 'bg-nude'}`}>
              <Icon name={n.icon as IconName} color={unread ? Colors.white : Colors.caramel} />
            </View>
            <View className="flex-1 gap-[2px]">
              <Text className="font-outfit-semibold text-label-l text-cocoa">{n.title}</Text>
              <Text className="font-outfit text-body text-cocoa-soft">{n.body}</Text>
              <Text className="font-outfit text-body-s text-caramel">{n.when}</Text>
            </View>
            {unread && <View className="mt-2 h-[10px] w-[10px] rounded-full bg-caramel" />}
          </Pressable>
        );
      })}
    </View>
  );
}
