import { Image } from 'expo-image';
import { type Href, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db } from '@/data/db';
import { photo } from '@/data/photos';
import { signOut, useSession } from '@/hooks/use-session';
import { type TKey, useT } from '@/i18n';

// Figma "V3 · Profile" (Flow 06). Points / wallet / promo come from account.json (ponytail).
export default function ProfileScreen() {
  const { user, bookings, children, boards } = useSession();
  const { t, num, egp, name, isAr } = useT();
  if (!user) return null;

  const stats: [string, TKey][] = [
    [num(user.points), 'profile.points'],
    [egp(user.wallet), 'profile.wallet'],
    [num(bookings.length), 'profile.bookings'],
  ];

  const menu: { icon: IconName; label: TKey; value?: string; href: Href }[] = [
    { icon: 'users-20', label: 'profile.family', value: children.map((c) => name(c.name)).join(isAr ? '، ' : ', '), href: '/kids' },
    { icon: 'ring-18', label: 'profile.wedding', value: t('profile.days', num(db.wedding.daysToGo)), href: '/wedding' },
    { icon: 'heart-18', label: 'profile.boards', value: num(boards.length), href: '/saved' },
    { icon: 'globe-18', label: 'profile.language', value: 'EN · عربي', href: '/language' },
    { icon: 'chat-24', label: 'profile.help', href: '/help' },
  ];

  return (
    <Screen tab>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-[6px]" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-title text-cocoa">{t('profile.title')}</Text>
          <Pressable
            onPress={() => router.push('/edit-profile')}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="sun-20" />
          </Pressable>
        </View>

        <View className="items-center gap-2">
          <View className="h-[104px] w-[104px] items-center justify-center rounded-full bg-nude">
            <Image source={photo(user.avatar)} contentFit="cover" style={{ width: 86, height: 86, borderRadius: 43 }} />
          </View>
          <Text className="mt-1 font-outfit-semibold text-display text-cocoa">
            {name(user.name)} {name(user.lastName)}
          </Text>
          <Text className="font-outfit text-body text-cocoa-soft">
            {t('profile.member', name(user.tier))} · {name(user.area)}
          </Text>
        </View>

        <View className="flex-row gap-3">
          {stats.map(([value, label]) => (
            <Pressable
              key={label}
              onPress={() => router.push('/wallet')}
              accessibilityRole="button"
              className="flex-1 items-center gap-[2px] rounded-[28px] bg-cream py-4 active:opacity-70">
              <Text className="font-outfit-semibold text-title text-caramel">{value}</Text>
              <Text className="font-outfit text-body text-cocoa-soft">{t(label)}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={() => router.push({ pathname: '/qr', params: { code: db.promo.code } })}
          accessibilityRole="button"
          className="flex-row items-center gap-3 rounded-[28px] bg-caramel p-4 active:opacity-70">
          <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white">
            <Icon name="qr-22" />
          </View>
          <View className="flex-1">
            {/* Arabic puts the code last so the bidi run keeps "٪" next to its digits. */}
            <Text className="font-outfit-semibold text-label-l text-white">
              {isAr
                ? `${t('profile.off', num(db.promo.pct))} · ${db.promo.code}`
                : `${db.promo.code} · ${t('profile.off', num(db.promo.pct))}`}
            </Text>
            <Text className="font-outfit text-body-s text-cream">{t('profile.showQr', name(db.promo.until))}</Text>
          </View>
          <Icon name="chevron-right" color={Colors.white} />
        </Pressable>

        <View className="gap-2">
          {menu.map((m) => (
            <Pressable
              key={m.label}
              onPress={() => router.push(m.href)}
              accessibilityRole="button"
              className="flex-row items-center gap-4 py-2 active:opacity-70">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-cream">
                <Icon name={m.icon} color={Colors.caramel} />
              </View>
              <Text className="flex-1 font-outfit-medium text-label-l text-cocoa">{t(m.label)}</Text>
              {m.value && <Text className="font-outfit text-body text-cocoa-soft">{m.value}</Text>}
              <Icon name="chevron-right" color={Colors.sand} />
            </Pressable>
          ))}
        </View>

        <View className="flex-1" />
        <Button
          variant="outline"
          label={t('profile.signOut')}
          onPress={() => {
            signOut();
            router.replace('/welcome');
          }}
        />
      </ScrollView>
    </Screen>
  );
}
