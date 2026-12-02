import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { db, egp, fromPrice, type Provider, whereShort } from '@/data/db';
import { photo } from '@/data/photos';
import { toggleSavedProvider, useSession } from '@/hooks/use-session';

const CHIPS = ['All', 'Home visit', 'Top rated', 'Today'] as const;

// Figma "V3 · Explore". `category` param (from Home) narrows the grid; chips narrow further.
export default function ExploreScreen() {
  const { category } = useLocalSearchParams<{ category?: string }>();
  const [chip, setChip] = useState<(typeof CHIPS)[number]>('All');
  const { saved } = useSession();
  const cat = db.categories.find((c) => c.id === category);

  let list = cat ? db.providers.filter((p) => p.category === cat.id) : db.providers;
  if (chip === 'Home visit') list = list.filter((p) => p.homeVisit);
  if (chip === 'Top rated') list = list.filter((p) => p.rating >= 4.9);
  const rows = Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));

  return (
    <Screen tab>
      <View className="flex-row items-center justify-between px-5 pb-[10px] pt-[6px]">
        <BackButton />
        <Text className="font-outfit-semibold text-heading text-cocoa">{cat ? cat.label : 'Explore'}</Text>
        <Pressable
          onPress={() => router.push('/filters')}
          accessibilityRole="button"
          accessibilityLabel="Filters"
          className="h-11 w-11 items-center justify-center rounded-full bg-caramel active:opacity-70">
          <Icon name="sliders-20" />
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="gap-4 pb-8" showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-5">
          {CHIPS.map((c) => (
            <Chip
              key={c}
              label={c}
              active={chip === c}
              // "Today" = open slots tonight = the Last-minute screen.
              onPress={() => (c === 'Today' ? router.push('/explore/last-minute') : setChip(c))}
            />
          ))}
        </ScrollView>

        <View className="gap-4 px-5">
          {rows.map((row) => (
            <View key={row[0].id} className="flex-row gap-3">
              {row.map((p) => (
                <ProviderCard key={p.id} provider={p} saved={saved.includes(p.id)} onSave={() => toggleSavedProvider(p.id)} />
              ))}
              {row.length === 1 && <View className="flex-1" />}
            </View>
          ))}
          {list.length === 0 && (
            <Text className="py-10 text-center font-outfit text-body text-cocoa-soft">Nothing here yet — try another filter.</Text>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

export function ProviderCard({ provider: p, saved, onSave }: { provider: Provider; saved: boolean; onSave: () => void }) {
  return (
    <Pressable onPress={() => router.push({ pathname: '/provider', params: { id: p.id } })} className="flex-1 gap-2 active:opacity-70">
      <View>
        <Image
          source={photo(p.photo)}
          contentFit="cover"
          style={{ height: 210, borderTopLeftRadius: 84, borderTopRightRadius: 84, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 }}
        />
        <Pressable
          onPress={onSave}
          accessibilityRole="button"
          accessibilityLabel={saved ? `Unsave ${p.name}` : `Save ${p.name}`}
          accessibilityState={{ selected: saved }}
          className="absolute bottom-[10px] right-[10px] h-8 w-8 items-center justify-center rounded-full bg-white active:opacity-70">
          <Icon name={saved ? 'heart-16-filled' : 'heart-16'} />
        </Pressable>
      </View>
      <View>
        <Text className="font-outfit-semibold text-label text-cocoa">{p.shortName}</Text>
        <Text className="font-outfit text-body-s text-cocoa-soft">{whereShort(p)}</Text>
        <View className="mt-1 flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-label text-caramel">{egp(fromPrice(p))}</Text>
          <View className="flex-row items-center gap-1">
            <Icon name="star-13" />
            <Text className="font-outfit-medium text-label-s text-cocoa">{p.rating}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
