import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { db, egp, fromPrice, type Provider, whereLong } from '@/data/db';
import { photo } from '@/data/photos';
import { activeCount, setFilters, toggle, useFilters } from '@/hooks/use-filters';
import { toggleSavedProvider, useSession } from '@/hooks/use-session';

const MAX_COMPARE = 4;

// Figma "V3 · Search results".
export default function SearchScreen() {
  const { top, bottom } = useSafeAreaInsets();
  const filters = useFilters();
  const [query, setQuery] = useState('Bridal makeup');
  const [compare, setCompare] = useState<string[]>(['mariam', 'nadine']);
  const { saved } = useSession();
  const q = query.trim().toLowerCase();
  // ponytail: name/kind substring match + the three quick chips; sort/price/etc. wait for the API.
  const results = db.providers.filter(
    (p) =>
      (!q || `${p.name} ${p.kind} ${p.area}`.toLowerCase().includes(q)) &&
      (!filters.where.includes('home') || p.homeVisit) &&
      (filters.rating !== '4.5+' || p.rating >= 4.5) &&
      (filters.when !== 'Today' || p.slots.some((s) => s.startsWith('Today')))
  );

  const toggleCompare = (id: string) =>
    setCompare((c) => (c.includes(id) || c.length < MAX_COMPARE ? toggle(c, id) : c));

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: top }}>
      <View className="flex-row items-center gap-[10px] px-5 pb-[10px] pt-[6px]">
        <BackButton />
        <View className="h-12 flex-1 flex-row items-center gap-2 rounded-full border-[1.4px] border-caramel bg-cream px-4">
          <Icon name="search-18" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search services, artists…"
            placeholderTextColor={Colors.cocoaSoft}
            returnKeyType="search"
            className="flex-1 font-outfit-medium text-label text-cocoa"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
              <Icon name="x-16" />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerClassName="gap-4 pb-6" showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-5">
          <Chip
            label={`Filters · ${activeCount(filters)}`}
            icon="sliders-15"
            active
            onPress={() => router.push('/filters')}
          />
          <Chip
            label="Today"
            active={filters.when === 'Today'}
            onPress={() => setFilters({ when: filters.when === 'Today' ? null : 'Today' })}
          />
          <Chip
            label="Home visit"
            icon="home2-15"
            active={filters.where.includes('home')}
            onPress={() => setFilters({ where: toggle(filters.where, 'home') })}
          />
          <Chip
            label="4.5+"
            icon="star-15"
            active={filters.rating === '4.5+'}
            onPress={() => setFilters({ rating: filters.rating === '4.5+' ? null : '4.5+' })}
          />
        </ScrollView>

        <View className="flex-row items-center justify-between px-5">
          <Text className="font-outfit-medium text-label text-cocoa">{results.length} artists in Cairo</Text>
          <ViewToggle />
        </View>

        <View className="gap-3 px-5">
          {results.map((a) => (
            <ResultCard
              key={a.id}
              artist={a}
              selected={compare.includes(a.id)}
              onCompare={() => toggleCompare(a.id)}
              saved={saved.includes(a.id)}
              onSave={() => toggleSavedProvider(a.id)}
            />
          ))}
        </View>
      </ScrollView>

      {compare.length > 0 && (
        <View
          className="flex-row items-center gap-[14px] rounded-t-[32px] bg-caramel pl-6 pr-5 pt-4"
          style={{ paddingBottom: Math.max(bottom, 16) }}>
          <View className="flex-1">
            <Text className="font-outfit-semibold text-price text-white">{compare.length} selected</Text>
            <Text className="font-outfit text-body-s text-cream">Add up to {MAX_COMPARE} to compare</Text>
          </View>
          <Pressable
            onPress={() => router.push({ pathname: '/compare', params: { ids: compare.join(',') } })}
            disabled={compare.length < 2}
            accessibilityRole="button"
            className={`h-[54px] flex-row items-center gap-2 rounded-full bg-cream px-6 active:opacity-70 ${
              compare.length < 2 ? 'opacity-50' : ''
            }`}>
            <Text className="font-outfit-semibold text-heading text-cocoa">Compare</Text>
            <Icon name="arrow-right-18" color={Colors.cocoa} />
          </Pressable>
        </View>
      )}
    </View>
  );
}

// List/Map switch. List is this screen; Map is its own route.
function ViewToggle() {
  return (
    <View className="flex-row rounded-full bg-cream p-1">
      <View className="flex-row items-center gap-1 rounded-full bg-caramel px-3 py-[6px]">
        <Icon name="list-14" />
        <Text className="font-outfit-medium text-label-s text-white">List</Text>
      </View>
      <Pressable
        onPress={() => router.push('/map')}
        accessibilityRole="button"
        className="flex-row items-center gap-1 px-3 py-[6px] active:opacity-70">
        <Icon name="map-14" />
        <Text className="font-outfit-medium text-label-s text-cocoa">Map</Text>
      </Pressable>
    </View>
  );
}

type CardProps = {
  artist: Provider;
  selected: boolean;
  onCompare: () => void;
  saved: boolean;
  onSave: () => void;
};

function ResultCard({ artist, selected, onCompare, saved, onSave }: CardProps) {
  return (
    <View
      className={`flex-row gap-3 rounded-[26px] border-[1.4px] p-3 ${
        selected ? 'border-caramel bg-nude' : 'border-cream bg-cream'
      }`}>
      <Image
        source={photo(artist.photo)}
        contentFit="cover"
        style={{
          width: 84,
          height: 100,
          borderTopLeftRadius: 42,
          borderTopRightRadius: 42,
          borderBottomLeftRadius: 18,
          borderBottomRightRadius: 18,
        }}
      />
      <View className="flex-1 gap-[6px]">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.push({ pathname: '/provider', params: { id: artist.id } })} hitSlop={6} className="active:opacity-70">
            <Text className="font-outfit-semibold text-heading text-cocoa">{artist.name}</Text>
          </Pressable>
          <Pressable
            onPress={onSave}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={saved ? `Unsave ${artist.name}` : `Save ${artist.name}`}
            accessibilityState={{ selected: saved }}>
            <Icon name={saved ? 'heart-18-filled' : 'heart-18'} />
          </Pressable>
        </View>
        <Text className="font-outfit text-body-s text-cocoa-soft">{whereLong(artist)}</Text>
        <View className="flex-row items-center gap-2">
          <View className="flex-row items-center gap-1">
            <Icon name="star-13" />
            <Text className="font-outfit-medium text-label-s text-cocoa">
              {artist.rating} ({artist.reviews})
            </Text>
          </View>
          {artist.verified && (
            <View className="flex-row items-center gap-1 rounded-full bg-white px-2 py-[2px]">
              <Icon name="shield-12" />
              <Text className="font-outfit text-body-s text-caramel">Verified</Text>
            </View>
          )}
        </View>
        <Text className="font-outfit-semibold text-label text-caramel">from {egp(fromPrice(artist))}</Text>
        <View className="flex-row flex-wrap gap-[6px]">
          {artist.slots.map((s) => (
            <View key={s} className="rounded-full bg-white px-[10px] py-[6px]">
              <Text className="font-outfit-medium text-label-s text-caramel-dark">{s}</Text>
            </View>
          ))}
        </View>
        <Pressable
          onPress={onCompare}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected }}
          className="flex-row items-center gap-2 self-start active:opacity-70">
          <View
            className={`h-[22px] w-[22px] items-center justify-center rounded-lg ${
              selected ? 'bg-caramel' : 'border-[1.6px] border-sand'
            }`}>
            {selected && <Icon name="check-14" />}
          </View>
          <Text className="font-outfit-medium text-label-s text-cocoa">Compare</Text>
        </Pressable>
      </View>
    </View>
  );
}
