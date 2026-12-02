import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Colors } from '@/constants/theme';
import { promo } from '@/data/db';

const SIZE = 21; // modules per side
const MODULE = 11;

// ponytail: a QR-looking grid (finder squares + hash-seeded noise), not a real encoder.
// Replace with a QR library once providers actually scan these.
function qrGrid(code: string) {
  let seed = 2166136261;
  for (const ch of code) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) & 1;
  };
  const finder = (r: number, c: number) => {
    for (const [fr, fc] of [[0, 0], [0, SIZE - 7], [SIZE - 7, 0]]) {
      const dr = r - fr;
      const dc = c - fc;
      if (dr >= -1 && dr <= 7 && dc >= -1 && dc <= 7) {
        if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return false; // separator
        const ring = Math.min(dr, dc, 6 - dr, 6 - dc);
        return ring !== 1; // outer ring + 3×3 core on, the ring between off
      }
    }
    return undefined;
  };
  return Array.from({ length: SIZE }, (_, r) =>
    Array.from({ length: SIZE }, (_, c) => finder(r, c) ?? rnd() === 1)
  );
}

// Figma "V3 · QR code". Full gradient page, white card, light status bar.
export default function QrScreen() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const p = promo(code);
  const { top, bottom } = useSafeAreaInsets();
  const grid = qrGrid(p.code);

  return (
    <View
      className="flex-1 px-5"
      style={{
        backgroundImage: 'linear-gradient(180deg, #d1a680, #996b42)',
        paddingTop: top + 6,
        paddingBottom: bottom + 22,
      }}>
      <StatusBar style="light" />
      <View className="flex-row items-center justify-between">
        <Round label="Close" onPress={() => router.back()}>
          <Icon name="x-16" color={Colors.cocoa} />
        </Round>
        <Round
          label="Share"
          // ponytail: plain text share; the web fallback only works where navigator.share exists.
          onPress={() => Share.share({ message: `Ziena promo ${p.code} · ${p.long}` }).catch(() => {})}>
          <Icon name="share-24" color={Colors.cocoa} />
        </Round>
      </View>

      <Text className="mt-6 text-center font-outfit text-body text-cream">Show this to your provider</Text>

      <View className="mt-5 items-center rounded-[36px] bg-white px-6 pb-6 pt-7">
        <View className="gap-[1.5px]" accessibilityLabel={`QR code for ${p.code}`}>
          {grid.map((row, r) => (
            <View key={r} className="flex-row gap-[1.5px]">
              {row.map((on, c) => (
                <View
                  key={c}
                  className={`rounded-[3px] ${on ? 'bg-cocoa' : 'bg-transparent'}`}
                  style={{ width: MODULE, height: MODULE }}
                />
              ))}
            </View>
          ))}
        </View>
        <Text className="mt-6 font-outfit-semibold text-display text-caramel">{p.code}</Text>
        <Text className="mt-2 font-outfit text-body text-cocoa">{p.long}</Text>
        <View className="my-5 h-px w-full bg-line" />
        <View className="w-full flex-row">
          <Fact label="Valid until" value={p.validUntil} />
          <Fact label="Uses left" value={`${p.usesLeft} of ${p.usesTotal}`} />
        </View>
      </View>

      {/* ponytail: no expo-brightness yet; the pill is just the label. */}
      <View className="mt-5 flex-row items-center gap-2 self-center rounded-full bg-white/20 px-5 py-3">
        <Icon name="sparkle-18" />
        <Text className="font-outfit-medium text-label text-white">Brightness boosted for scanning</Text>
      </View>
    </View>
  );
}

function Round({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-70">
      {children}
    </Pressable>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 gap-[2px]">
      <Text className="font-outfit text-body text-cocoa-soft">{label}</Text>
      <Text className="font-outfit-semibold text-heading text-cocoa">{value}</Text>
    </View>
  );
}
