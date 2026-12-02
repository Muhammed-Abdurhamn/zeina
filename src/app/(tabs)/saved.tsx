import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { type Board, db, egp, provider, service } from '@/data/db';
import { photo } from '@/data/photos';
import { startBooking } from '@/hooks/use-booking';
import { toggleSavedProvider, toggleSavedService, useSession } from '@/hooks/use-session';

import { ProviderCard } from './explore';

const SEGMENTS = ['Boards', 'Providers', 'Services'] as const;

// Figma "V3 · Saved" (from screenshot): boards / saved providers (hearts) / saved services. All rows live in the DB.
export default function SavedScreen() {
  const [seg, setSeg] = useState<(typeof SEGMENTS)[number]>('Boards');

  return (
    <Screen tab>
      <View className="gap-4 px-5 pb-4 pt-[6px]">
        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-display text-cocoa">Saved</Text>
          <Pressable
            onPress={() => router.push('/board')}
            accessibilityRole="button"
            accessibilityLabel="New board"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="plus-16" />
          </Pressable>
        </View>
        <View className="flex-row rounded-full bg-cream p-1">
          {SEGMENTS.map((s) => (
            <Pressable
              key={s}
              onPress={() => setSeg(s)}
              accessibilityRole="tab"
              accessibilityState={{ selected: seg === s }}
              className={`flex-1 items-center rounded-full py-[10px] ${seg === s ? 'bg-caramel' : ''}`}>
              <Text className={`font-outfit-medium text-label ${seg === s ? 'text-white' : 'text-cocoa'}`}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {seg === 'Boards' && <Boards />}
      {seg === 'Providers' && <Providers />}
      {seg === 'Services' && <Services />}
    </Screen>
  );
}

function Boards() {
  const { boards } = useSession();
  const SPA = db.spaDay;
  const rows = Array.from({ length: Math.ceil(boards.length / 2) }, (_, i) => boards.slice(i * 2, i * 2 + 2));
  return (
    <ScrollView contentContainerClassName="gap-5 px-5 pb-8" showsVerticalScrollIndicator={false}>
      {rows.map((row) => (
        <View key={row[0].id} className="flex-row gap-4">
          {row.map((b) => (
            <BoardCard key={b.id} board={b} />
          ))}
          {row.length === 1 && <View className="flex-1" />}
        </View>
      ))}
      {boards.length === 0 && <Empty text="No boards yet — tap + to start one." />}
      <View className="flex-row items-center gap-3 rounded-[28px] bg-nude p-3 pr-3">
        <Image source={photo(SPA.photo)} contentFit="cover" style={{ width: 72, height: 86, borderRadius: 20 }} />
        <View className="flex-1">
          <Text className="font-outfit-medium text-label-l text-cocoa" numberOfLines={1}>
            {SPA.title}
          </Text>
          <Text className="font-outfit text-body-s text-cocoa-soft">{SPA.sub}</Text>
          <Text className="mt-[2px] font-outfit-semibold text-title text-caramel">{egp(SPA.price)}</Text>
        </View>
        <Pressable
          onPress={() => {
            startBooking(SPA.providerId, SPA.serviceIds);
            router.push('/book');
          }}
          accessibilityRole="button"
          className="rounded-full bg-caramel px-5 py-3 active:opacity-70">
          <Text className="font-outfit-medium text-label text-white">Book</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function BoardCard({ board: b }: { board: Board }) {
  const [big, a, c] = [...b.photos, ...b.photos, ...b.photos].slice(0, 3).map(photo);
  return (
    <Pressable onPress={() => router.push({ pathname: '/board', params: { id: b.id } })} className="flex-1 gap-3 active:opacity-70">
      <View className="h-[190px] flex-row gap-[6px]">
        <Image source={big} contentFit="cover" style={{ flex: 1.55, borderTopLeftRadius: 60, borderBottomLeftRadius: 22, borderTopRightRadius: 6, borderBottomRightRadius: 6 }} />
        <View className="flex-1 gap-[6px]">
          <Image source={a} contentFit="cover" style={{ flex: 1, borderRadius: 6, borderTopRightRadius: 22 }} />
          <Image source={c} contentFit="cover" style={{ flex: 1, borderRadius: 6, borderBottomRightRadius: 22 }} />
        </View>
      </View>
      <View>
        <Text className="font-outfit-medium text-heading text-cocoa">{b.title}</Text>
        <Text className="font-outfit text-body text-cocoa-soft">
          {b.saves} saves{b.shared ? ' · shared' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

// Hearts from Explore / Search / Provider (db.savedProviders).
function Providers() {
  const { saved } = useSession();
  const list = db.providers.filter((p) => saved.includes(p.id));
  const rows = Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));
  return (
    <ScrollView contentContainerClassName="gap-4 px-5 pb-8" showsVerticalScrollIndicator={false}>
      {rows.map((row) => (
        <View key={row[0].id} className="flex-row gap-3">
          {row.map((p) => (
            <ProviderCard key={p.id} provider={p} saved onSave={() => toggleSavedProvider(p.id)} />
          ))}
          {row.length === 1 && <View className="flex-1" />}
        </View>
      ))}
      {list.length === 0 && <Empty text="Tap the heart on an artist to save her here." />}
    </ScrollView>
  );
}

// Hearts on service rows (Provider screen) → db.savedServices.
function Services() {
  const { savedServices } = useSession();
  return (
    <ScrollView contentContainerClassName="gap-3 px-5 pb-8" showsVerticalScrollIndicator={false}>
      {savedServices.map((id) => {
        const s = service(id);
        const p = provider(s.providerId);
        return (
          <Pressable
            key={s.id}
            onPress={() => router.push({ pathname: '/provider', params: { id: p.id } })}
            className="flex-row items-center gap-3 rounded-3xl bg-cream p-3 pr-4 active:opacity-70">
            <Image source={photo(s.photo)} contentFit="cover" style={{ width: 54, height: 62, borderRadius: 27 }} />
            <View className="flex-1">
              <Text className="font-outfit-medium text-heading text-cocoa">{s.name}</Text>
              <Text className="font-outfit text-body-s text-cocoa-soft">
                {p.shortName} · {s.min} min
              </Text>
            </View>
            <Text className="font-outfit-semibold text-label-l text-caramel">{egp(s.price)}</Text>
            <Pressable onPress={() => toggleSavedService(s.id)} hitSlop={8} accessibilityLabel={`Unsave ${s.name}`}>
              <Icon name="heart-18-filled" />
            </Pressable>
          </Pressable>
        );
      })}
      {savedServices.length === 0 && <Empty text="Save a service from a provider's page to find it here." />}
    </ScrollView>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View className="items-center gap-3 py-16">
      <Text className="text-center font-outfit text-body text-cocoa-soft">{text}</Text>
      <Pressable onPress={() => router.navigate('/explore')} className="rounded-full bg-caramel px-5 py-3 active:opacity-70">
        <Text className="font-outfit-semibold text-label text-white">Explore artists</Text>
      </Pressable>
    </View>
  );
}
