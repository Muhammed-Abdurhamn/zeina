import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { egp, fromPrice, type Provider, whereLong } from '@/data/db';
import { photo } from '@/data/photos';
import { setFilters, toggle, useFilters } from '@/hooks/use-filters';

export const SHADOW = { boxShadow: '0 4px 12px rgba(59, 42, 31, 0.15)' };

// Search bar + quick filter chips on top, "List view" + selected-provider card at the bottom.
// Shared by the real map (native) and the drawn one (web).
export function MapOverlay({ selected: a }: { selected: Provider }) {
  const { top, bottom } = useSafeAreaInsets();
  const filters = useFilters();

  return (
    <>
      <View className="absolute inset-x-0 top-0 gap-3 px-5" style={{ paddingTop: top + 6 }} pointerEvents="box-none">
        <View className="flex-row items-center gap-[10px]">
          <BackButton />
          <Pressable
            onPress={() => router.back()}
            className="h-12 flex-1 flex-row items-center gap-2 rounded-full bg-white px-4 active:opacity-70"
            style={SHADOW}>
            <Icon name="search-18" />
            <Text className="flex-1 font-outfit-medium text-label text-cocoa">Bridal makeup · near me</Text>
            <Pressable onPress={() => router.push('/filters')} hitSlop={8} accessibilityLabel="Filters">
              <Icon name="sliders-20" color={Colors.caramel} />
            </Pressable>
          </Pressable>
        </View>
        <View className="flex-row gap-2">
          <Chip tone="white" label="Today" active={filters.when === 'Today'} onPress={() => setFilters({ when: filters.when === 'Today' ? null : 'Today' })} />
          <Chip tone="white" label="Home visit" icon="home2-15" active={filters.where.includes('home')} onPress={() => setFilters({ where: toggle(filters.where, 'home') })} />
          <Chip tone="white" label="4.5+" icon="star-15" active={filters.rating === '4.5+'} onPress={() => setFilters({ rating: filters.rating === '4.5+' ? null : '4.5+' })} />
        </View>
      </View>

      <View className="absolute inset-x-0 bottom-0 items-center gap-3 px-5" style={{ paddingBottom: Math.max(bottom, 16) }} pointerEvents="box-none">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          className="flex-row items-center gap-[6px] rounded-full bg-cocoa px-4 py-[10px] active:opacity-70">
          <Icon name="list-14" />
          <Text className="font-outfit-medium text-label-s text-white">List view</Text>
        </Pressable>

        <View className="w-full flex-row items-center gap-3 rounded-3xl bg-white p-3" style={SHADOW}>
          <Image
            source={photo(a.photo)}
            contentFit="cover"
            style={{ width: 64, height: 76, borderTopLeftRadius: 32, borderTopRightRadius: 32, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 }}
          />
          <View className="flex-1 gap-[2px]">
            <Text className="font-outfit-semibold text-heading text-cocoa">{a.name}</Text>
            <Text className="font-outfit text-body-s text-cocoa-soft">{whereLong(a)}</Text>
            <View className="flex-row items-center gap-1">
              <Icon name="star-13" />
              <Text className="font-outfit-medium text-label-s text-cocoa">
                {a.rating}
                {a.verified ? ' · Verified' : ''}
              </Text>
            </View>
            <Text className="font-outfit-semibold text-label text-caramel">from {egp(fromPrice(a))}</Text>
          </View>
          <Pressable
            onPress={() => router.push({ pathname: '/provider', params: { id: a.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Open ${a.name}`}
            className="h-11 w-11 items-center justify-center rounded-full bg-caramel active:opacity-70">
            <Icon name="arrow-right-18" />
          </Pressable>
        </View>
      </View>
    </>
  );
}
