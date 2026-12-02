import { router } from 'expo-router';
import { type ReactNode, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Chip } from '@/components/chip';
import { Colors } from '@/constants/theme';
import { egp } from '@/data/db';
import {
  type Filters,
  PRICE_MAX,
  PRICE_MIN,
  resetFilters,
  setFilters,
  toggle,
  useFilters,
} from '@/hooks/use-filters';

const SORTS: Filters['sort'][] = ['Relevance', 'Rating', 'Price', 'Distance'];
const WHEN: NonNullable<Filters['when']>[] = ['Today', 'Tomorrow', 'Weekend', 'Pick date'];
const RATINGS: Filters['rating'][] = ['4.5+', '4.0+', null];

// Figma "V3 · Filters sheet". Edits apply live to the shared filter store; "Show" just closes.
export default function FiltersSheet() {
  const { bottom } = useSafeAreaInsets();
  const f = useFilters();

  return (
    <View className="flex-1 justify-end">
      <Pressable
        onPress={() => router.back()}
        accessibilityLabel="Close filters"
        className="absolute inset-0 bg-cocoa/50"
      />
      <Animated.View entering={SlideInDown.duration(280)} style={{ maxHeight: '92%' }}>
        <View className="rounded-t-[36px] bg-white px-6 pt-[10px]" style={{ paddingBottom: Math.max(bottom, 16) }}>
          <View className="mb-[14px] h-[5px] w-11 self-center rounded-full bg-sand" />
          <ScrollView className="grow-0" contentContainerClassName="gap-[14px]" showsVerticalScrollIndicator={false}>
            <View className="flex-row items-center justify-between">
              <Text className="font-outfit-semibold text-title text-cocoa">Filters</Text>
              <Pressable onPress={resetFilters} hitSlop={8} className="active:opacity-70">
                <Text className="font-outfit-medium text-label text-caramel">Clear all</Text>
              </Pressable>
            </View>

            <Section title="Sort by">
              <View className="flex-row rounded-full bg-cream p-1">
                {SORTS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setFilters({ sort: s })}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: f.sort === s }}
                    className={`flex-1 items-center rounded-full py-[9px] ${f.sort === s ? 'bg-caramel' : ''}`}>
                    <Text
                      className={`font-outfit-medium text-label-s ${f.sort === s ? 'text-white' : 'text-cocoa-soft'}`}>
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </Section>

            <Section title="Price range">
              <View className="flex-row justify-between">
                <Text className="font-outfit-medium text-label text-cocoa">{egp(f.price[0])}</Text>
                <Text className="font-outfit-medium text-label text-cocoa">{egp(f.price[1])}</Text>
              </View>
              <RangeSlider value={f.price} onChange={(price) => setFilters({ price })} />
            </Section>

            <Section title="Availability">
              <View className="flex-row flex-wrap gap-2">
                {WHEN.map((w) => (
                  <Chip
                    key={w}
                    label={w}
                    icon={w === 'Pick date' ? 'calendar-15' : undefined}
                    active={f.when === w}
                    // ponytail: "Pick date" has no date picker yet; it just selects.
                    onPress={() => setFilters({ when: f.when === w ? null : w })}
                  />
                ))}
              </View>
            </Section>

            <Section title="Where">
              <View className="flex-row gap-2">
                <Chip
                  label="Salon / studio"
                  icon="home-15"
                  active={f.where.includes('salon')}
                  onPress={() => setFilters({ where: toggle(f.where, 'salon') })}
                />
                <Chip
                  label="Home visit"
                  icon="home2-15"
                  active={f.where.includes('home')}
                  onPress={() => setFilters({ where: toggle(f.where, 'home') })}
                />
              </View>
            </Section>

            <Section title="Rating">
              <View className="flex-row gap-2">
                {RATINGS.map((r) => (
                  <Chip
                    key={r ?? 'any'}
                    label={r ?? 'Any'}
                    icon={r ? 'star-15' : undefined}
                    active={f.rating === r}
                    onPress={() => setFilters({ rating: r })}
                  />
                ))}
              </View>
            </Section>

            <View className="gap-4 rounded-3xl bg-cream p-4">
              <ToggleRow
                title="Verified only"
                note="ID & documents checked"
                value={f.verified}
                onChange={(verified) => setFilters({ verified })}
              />
              <View className="h-px bg-line" />
              <ToggleRow
                title="Female professionals"
                note="Where applicable"
                value={f.female}
                onChange={(female) => setFilters({ female })}
              />
            </View>

            <View className="flex-row gap-3">
              <Button variant="outline" label="Reset" className="flex-1" onPress={resetFilters} />
              {/* ponytail: fixed result count until search hits an API. */}
              <Button label="Show 84" className="flex-1" onPress={() => router.back()} />
            </View>
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-[10px]">
      <Text className="font-outfit-semibold text-label text-cocoa">{title}</Text>
      {children}
    </View>
  );
}

function ToggleRow(props: { title: string; note: string; value: boolean; onChange: (v: boolean) => void }) {
  const { title, note, value, onChange } = props;
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      className="flex-row items-center gap-3">
      <View className="flex-1">
        <Text className="font-outfit-medium text-label text-cocoa">{title}</Text>
        <Text className="font-outfit text-body-s text-cocoa-soft">{note}</Text>
      </View>
      <View className={`h-7 w-[46px] justify-center rounded-full px-[3px] ${value ? 'bg-caramel' : 'bg-sand'}`}>
        <Animated.View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: Colors.white,
            transform: [{ translateX: value ? 18 : 0 }],
            transitionProperty: 'transform',
            transitionDuration: 180,
          }}
        />
      </View>
    </Pressable>
  );
}

const THUMB = 22;
const STEP = 100;

// Two-thumb slider on RN's responder system (no gesture-handler root needed).
// A childless overlay takes the touches so locationX is always relative to the track.
function RangeSlider({ value, onChange }: { value: [number, number]; onChange: (v: [number, number]) => void }) {
  const [width, setWidth] = useState(0);
  const thumb = useRef<0 | 1>(0);
  const usable = Math.max(width - THUMB, 1);
  const pct = (v: number) => (v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN);

  const drag = (x: number, start: boolean) => {
    const raw = PRICE_MIN + ((x - THUMB / 2) / usable) * (PRICE_MAX - PRICE_MIN);
    const v = Math.min(PRICE_MAX, Math.max(PRICE_MIN, Math.round(raw / STEP) * STEP));
    // Grab whichever thumb is nearer the touch.
    if (start) thumb.current = Math.abs(v - value[0]) <= Math.abs(v - value[1]) ? 0 : 1;
    onChange(thumb.current === 0 ? [Math.min(v, value[1]), value[1]] : [value[0], Math.max(v, value[0])]);
  };

  return (
    <View className="h-7 justify-center" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <View className="mx-[11px] h-1 rounded-full bg-nude" />
      <View
        className="absolute h-1 bg-caramel"
        style={{ left: THUMB / 2 + pct(value[0]) * usable, width: (pct(value[1]) - pct(value[0])) * usable }}
      />
      {value.map((v, i) => (
        <View
          key={i}
          className="absolute h-[22px] w-[22px] rounded-full border-[3px] border-caramel bg-white"
          style={{ left: pct(v) * usable }}
        />
      ))}
      <View
        className="absolute inset-0"
        accessibilityRole="adjustable"
        accessibilityLabel={`Price ${egp(value[0])} to ${egp(value[1])}`}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => drag(e.nativeEvent.locationX, true)}
        onResponderMove={(e) => drag(e.nativeEvent.locationX, false)}
      />
    </View>
  );
}
