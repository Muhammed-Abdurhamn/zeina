import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Icon } from '@/components/icon';
import { InitialsAvatar } from '@/components/initials-avatar';
import { Screen } from '@/components/screen';
import { StatusPill } from '@/components/status-pill';
import { Colors } from '@/constants/theme';
import { db, egpK, set, useDb } from '@/data/db';
import { providerCard, STATUS } from '@/data/experiences';
import { photo } from '@/data/photos';

const HERO = 330;

// Figma "V3 · Wedding planner" (from screenshot). Hero runs under the status bar.
export default function WeddingScreen() {
  const { top } = useSafeAreaInsets();
  useDb();
  const W = db.wedding;
  const done = W.milestones.filter((m) => m.done).length;
  // Tapping a milestone ticks it off (persisted) and bumps the checklist.
  const toggleMilestone = (id: string) =>
    set('wedding', { milestones: W.milestones.map((m) => (m.id === id ? { ...m, done: !m.done } : m)) });
  const budgetPct = Math.round((W.budget.spent / W.budget.total) * 100);
  const checkPct = Math.round(((W.checklist.done + done) / W.checklist.total) * 100);

  return (
    <Screen>
      <ScrollView contentContainerClassName="gap-5 pb-8" showsVerticalScrollIndicator={false}>
        <View className="overflow-hidden rounded-b-[40px]" style={{ height: HERO + top, marginTop: -top }}>
          <Image source={photo(W.photo)} contentFit="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />
          <View
            className="flex-1 justify-end gap-[6px] px-6 pb-7"
            style={{ backgroundImage: 'linear-gradient(180deg, rgba(59, 42, 31, 0) 35%, rgba(59, 42, 31, 0.6) 100%)' }}>
            <Text className="font-outfit-medium text-label-l text-cream">{W.couple}</Text>
            <Text className="font-outfit-semibold text-display text-white">{W.daysToGo} days to go</Text>
            <View className="flex-row items-center gap-4">
              <View className="flex-row items-center gap-[6px]">
                <Icon name="calendar-15" color={Colors.white} />
                <Text className="font-outfit-medium text-label-s text-white">{W.date}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Icon name="pin-20" color={Colors.white} />
                <Text className="font-outfit-medium text-label-s text-white">{W.venue}</Text>
              </View>
            </View>
          </View>
          <View className="absolute left-5 right-5 flex-row justify-between" style={{ top: top + 8 }}>
            <BackButton />
            {/* ponytail: share sheet lands with the backend (nothing to link yet). */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share"
              className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-70">
              <Icon name="share-24" color={Colors.cocoa} />
            </Pressable>
          </View>
        </View>

        <View className="flex-row gap-3 px-5">
          <StatCard label="Budget" value={egpK(W.budget.spent)} pct={budgetPct} sub={`of ${egpK(W.budget.total).replace('EGP ', '')} · ${budgetPct}%`} />
          <StatCard label="Checklist" value={`${W.checklist.done + done} / ${W.checklist.total}`} pct={checkPct} sub={`${Math.max(0, W.checklist.dueThisWeek - done)} due this week`} />
        </View>

        <SectionTitle title="Your vendors" link="Compare" />
        <View className="gap-3 px-5">
          {W.vendors.map((v) => {
            const p = providerCard(v.providerId);
            const s = STATUS[v.status as keyof typeof STATUS];
            return (
              <Pressable
                key={v.title}
                onPress={() => router.push({ pathname: '/provider', params: { id: p.id } })}
                className="flex-row items-center gap-3 rounded-full bg-cream p-3 pr-4 active:opacity-70">
                <Image source={photo(p.photo)} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 28 }} />
                <View className="flex-1">
                  <Text className="font-outfit-medium text-heading text-cocoa">{v.title}</Text>
                  <Text className="font-outfit text-body-s text-cocoa-soft">
                    {p.shortName} · {v.note}
                  </Text>
                </View>
                <StatusPill label={s.label} tone={s.tone} />
              </Pressable>
            );
          })}
          <View className="flex-row items-center gap-3 rounded-full bg-cream p-3 pr-4">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-white">
              <Icon name="plus-16" />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-medium text-heading text-cocoa">{W.missing.title}</Text>
              <Text className="font-outfit text-body-s text-cocoa-soft">{W.missing.sub}</Text>
            </View>
            <Pressable
              onPress={() => router.navigate({ pathname: '/explore', params: { category: W.missing.category } })}
              accessibilityRole="button"
              className="rounded-full bg-caramel px-5 py-[10px] active:opacity-70">
              <Text className="font-outfit-medium text-label text-white">Find</Text>
            </Pressable>
          </View>
        </View>

        <SectionTitle title="Milestones" link="Timeline" />
        <View className="gap-3 px-5">
          {W.milestones.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => toggleMilestone(m.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: m.done }}
              className="flex-row items-center gap-4 active:opacity-70">
              <View className={`h-[72px] w-[72px] items-center justify-center rounded-full ${m.done ? 'bg-nude' : m.next ? 'bg-caramel' : 'bg-cream'}`}>
                {m.done ? (
                  <Icon name="check-16" color={Colors.caramel} />
                ) : (
                  <>
                    <Text className={`font-outfit-semibold text-title ${m.next ? 'text-white' : 'text-cocoa'}`}>{m.day}</Text>
                    <Text className={`font-outfit-medium text-label-s ${m.next ? 'text-white' : 'text-cocoa-soft'}`}>{m.month}</Text>
                  </>
                )}
              </View>
              <View className="flex-1">
                <Text className={`font-outfit-medium text-heading ${m.done ? 'text-cocoa-soft line-through' : 'text-cocoa'}`}>{m.title}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{m.done ? 'Done' : m.sub}</Text>
              </View>
              <Icon name="chevron-right" color={Colors.cocoaSoft} />
            </Pressable>
          ))}
        </View>

        <Text className="px-5 font-outfit-semibold text-title text-cocoa">Inspiration board</Text>
        <View className="flex-row gap-3 px-5">
          {W.board.map((k, i) => (
            <Image
              key={`${k}-${i}`}
              source={photo(k)}
              contentFit="cover"
              style={{ flex: 1, height: 200, borderTopLeftRadius: 55, borderTopRightRadius: 55, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 }}
            />
          ))}
        </View>

        <View className="mx-5 flex-row items-center gap-3 rounded-full bg-nude p-3 pr-3">
          <View className="flex-row">
            {W.shared.initials.map((s, i) => (
              <InitialsAvatar key={s} initials={s} size={44} className={i ? '-ml-3' : ''} />
            ))}
          </View>
          <View className="flex-1">
            <Text className="font-outfit-medium text-label-l text-cocoa">Shared with {W.shared.initials.length}</Text>
            <Text className="font-outfit text-body-s text-cocoa-soft">{W.shared.names}</Text>
          </View>
          {/* ponytail: invite flow needs contacts + a backend. */}
          <Pressable accessibilityRole="button" className="rounded-full bg-caramel px-5 py-[10px] active:opacity-70">
            <Text className="font-outfit-medium text-label text-white">Invite</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatCard({ label, value, pct, sub }: { label: string; value: string; pct: number; sub: string }) {
  return (
    <View className="flex-1 gap-2 rounded-[28px] bg-cream p-4">
      <Text className="font-outfit text-body-s text-cocoa-soft">{label}</Text>
      <Text className="font-outfit-semibold text-display text-cocoa">{value}</Text>
      <View className="h-[6px] overflow-hidden rounded-full bg-sand">
        <View className="h-full rounded-full bg-caramel" style={{ width: `${pct}%` }} />
      </View>
      <Text className="font-outfit text-body-s text-cocoa-soft">{sub}</Text>
    </View>
  );
}

// ponytail: Compare / Timeline screens are not designed yet; the links are placeholders.
function SectionTitle({ title, link }: { title: string; link: string }) {
  return (
    <View className="flex-row items-center justify-between px-5">
      <Text className="font-outfit-semibold text-title text-cocoa">{title}</Text>
      <Pressable hitSlop={8} className="active:opacity-70">
        <Text className="font-outfit-medium text-label text-caramel">{link}</Text>
      </Pressable>
    </View>
  );
}
