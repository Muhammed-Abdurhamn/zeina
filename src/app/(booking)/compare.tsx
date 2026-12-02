import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { FooterBar } from '@/components/footer-bar';
import { Header } from '@/components/header';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { egp, fromPrice, type Provider, provider } from '@/data/db';
import { photo } from '@/data/photos';
import { startBooking } from '@/hooks/use-booking';

type Cell = { text: string; hot?: boolean } | 'check' | 'dash';

// Figma "V3 · Compare" (from screenshot). Columns = the providers picked on Search, best value in caramel.
export default function CompareScreen() {
  const { ids } = useLocalSearchParams<{ ids?: string }>();
  const cols = (ids ? ids.split(',') : ['mariam', 'nadine', 'salma']).map(provider);
  // ponytail: "best match" = cheapest from-price; a real ranking lands with the API.
  const prices = cols.map(fromPrice);
  const best = cols[prices.indexOf(Math.min(...prices))];

  const ROWS: [string, (p: Provider, i: number) => Cell][] = [
    ['From', (p, i) => ({ text: egp(prices[i]), hot: p.id === best.id })],
    ['Distance', (p) => ({ text: `${p.km} km` })],
    ['Next slot', (p) => ({ text: p.nextSlot })],
    ['Home visit', (p) => (p.homeVisitFee ? { text: `+EGP ${p.homeVisitFee}` } : 'dash')],
    ['Deposit', (p) => (p.depositPct ? { text: `${Math.round(p.depositPct * 100)}%` } : { text: 'None', hot: true })],
    ['Free cancel', (p) => ({ text: `${p.freeCancelHours}h` })],
    ['Verified', (p) => (p.verified ? 'check' : 'dash')],
    ['Reviews', (p) => ({ text: String(p.reviews) })],
  ];

  return (
    <Screen tab>
      <Header
        title={`Compare (${cols.length})`}
        right={
          <Pressable onPress={() => router.back()} hitSlop={8} className="active:opacity-70">
            <Text className="font-outfit-medium text-label-l text-caramel">Edit</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-[6px] px-5 pb-6" showsVerticalScrollIndicator={false}>
        <View className="mb-3 flex-row">
          <View className="w-[84px]" />
          {cols.map((p) => (
            <View key={p.id} className="flex-1 items-center gap-2">
              <Image
                source={photo(p.photo)}
                contentFit="cover"
                style={{ width: 88, height: 100, borderTopLeftRadius: 44, borderTopRightRadius: 44, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 }}
              />
              <Text className="text-center font-outfit-medium text-label text-cocoa" numberOfLines={1}>
                {p.shortName}
              </Text>
              <View className="flex-row items-center gap-1">
                <Icon name="star-13" />
                <Text className="font-outfit-medium text-label text-cocoa">{p.rating.toFixed(1)}</Text>
              </View>
            </View>
          ))}
        </View>

        {ROWS.map(([label, cell], r) => (
          <View key={label} className={`flex-row items-center py-[14px] ${r % 2 === 0 ? 'rounded-full bg-cream' : ''}`}>
            <Text className="w-[84px] pl-[14px] font-outfit text-label text-cocoa-soft">{label}</Text>
            {cols.map((p, i) => {
              const c = cell(p, i);
              return (
                <View key={p.id} className="flex-1 items-center">
                  {c === 'check' ? (
                    <Icon name="check-14" color={Colors.cocoa} />
                  ) : c === 'dash' ? (
                    <Text className="font-outfit-medium text-label-l text-cocoa-soft">—</Text>
                  ) : (
                    <Text className={`text-center font-outfit-medium text-label-l ${c.hot ? 'text-caramel' : 'text-cocoa'}`} numberOfLines={1}>
                      {c.text}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
      <FooterBar
        title={best.shortName}
        subtitle="Best match for you"
        action="Book"
        onPress={() => {
          startBooking(best.id);
          router.push('/book');
        }}
      />
    </Screen>
  );
}
