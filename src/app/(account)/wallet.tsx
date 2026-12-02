import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { pointsToNextTier, pointsValue } from '@/data/account';
import { db, egp } from '@/data/db';
import { useSession } from '@/hooks/use-session';

const logo = require('@/assets/images/icons/logo-mark.svg');

// Figma "V3 · Wallet & rewards".
export default function WalletScreen() {
  const { user, activity } = useSession();
  if (!user) return null;
  const progress = Math.min(1, user.points / db.tiers.nextAt);

  return (
    <Screen>
      <Header
        title="Wallet & rewards"
        right={
          // ponytail: gift-card top-up isn't designed yet.
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Gift cards"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="gift-20" color={Colors.cocoa} />
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-2" showsVerticalScrollIndicator={false}>
        <View
          className="gap-[6px] rounded-[32px] p-5"
          style={{ backgroundImage: `linear-gradient(135deg, ${Colors.caramel}, ${Colors.caramelDark})` }}>
          <View className="mb-3 flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-white/20">
              <Image source={logo} style={{ width: 44, height: 44 }} />
            </View>
            <Text className="flex-1 font-outfit-semibold text-display text-white">ziena</Text>
            <View className="rounded-full bg-cream px-3 py-[6px]">
              <Text className="font-outfit-semibold text-label-s text-caramel-dark">{user.tier.toUpperCase()}</Text>
            </View>
          </View>
          <Text className="font-outfit text-body text-cream">Points balance</Text>
          <Text className="font-outfit-semibold text-display text-white">{user.points.toLocaleString('en-US')} pts</Text>
          <Text className="font-outfit text-body text-cream">= {egp(pointsValue(user.points))} off your next booking</Text>
          <View className="mb-2 mt-3 h-[6px] overflow-hidden rounded-full bg-white/30">
            <View className="h-full rounded-full bg-cream" style={{ width: `${progress * 100}%` }} />
          </View>
          <Text className="font-outfit-medium text-label-s text-cream">
            {pointsToNextTier(user)} pts to {db.tiers.next}
          </Text>
        </View>

        <View className="flex-row gap-3">
          <BalanceCard icon="card-20" label="Wallet" amount={user.wallet} />
          <BalanceCard icon="gift-20" label="Gift cards" amount={user.giftCards} />
        </View>

        <SectionTitle title="Promo codes" action={`${db.promos.length} active`} />
        <View className="gap-3">
          {db.promos.map((p) => (
            <View key={p.code} className="flex-row items-center gap-3 rounded-[28px] bg-cream px-4 py-4">
              <View className="flex-1 gap-[2px]">
                <Text className="font-outfit-semibold text-heading text-caramel">{p.code}</Text>
                <Text className="font-outfit-medium text-label text-cocoa">{p.desc}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{p.till}</Text>
              </View>
              <Pressable
                onPress={() => router.push({ pathname: '/qr', params: { code: p.code } })}
                accessibilityRole="button"
                accessibilityLabel={`Show QR for ${p.code}`}
                className="h-11 w-11 items-center justify-center rounded-full bg-white active:opacity-70">
                <Icon name="qr-22" />
              </Pressable>
            </View>
          ))}
        </View>

        {/* ponytail: full activity list isn't designed yet. */}
        <SectionTitle title="Activity" action="See all" onAction={() => {}} />
        <View className="gap-4">
          {activity.map((a) => (
            <View key={a.id} className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-cream">
                <Icon name={a.icon as IconName} />
              </View>
              <View className="flex-1">
                <Text className="font-outfit-medium text-label text-cocoa">{a.title}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{a.date}</Text>
              </View>
              <Text className={`font-outfit-semibold text-label ${a.positive ? 'text-caramel' : 'text-cocoa'}`}>
                {a.amount}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

function BalanceCard({ icon, label, amount }: { icon: IconName; label: string; amount: number }) {
  return (
    <View className="flex-1 gap-3 rounded-[28px] bg-cream p-4">
      <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
        <Icon name={icon} />
      </View>
      <View>
        <Text className="font-outfit text-body text-cocoa-soft">{label}</Text>
        <Text className="font-outfit-semibold text-title text-cocoa">{egp(amount)}</Text>
      </View>
    </View>
  );
}

function SectionTitle({ title, action, onAction }: { title: string; action: string; onAction?: () => void }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="font-outfit-semibold text-heading text-cocoa">{title}</Text>
      <Pressable onPress={onAction} disabled={!onAction} hitSlop={8} className="active:opacity-70">
        <Text className="font-outfit-medium text-label-s text-caramel">{action}</Text>
      </Pressable>
    </View>
  );
}
