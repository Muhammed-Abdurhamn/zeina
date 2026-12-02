import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { db, service } from '@/data/db';
import { photo } from '@/data/photos';
import { startBooking } from '@/hooks/use-booking';
import { useSession } from '@/hooks/use-session';
import { type TKey, useT } from '@/i18n';

// Flow 05 entry points (Figma "V3 · Home" special-experiences strip).
const SPECIAL: { href: '/wedding' | '/team' | '/kids' | '/assistant'; icon: IconName; title: string; sub: string }[] = [
  { href: '/wedding', icon: 'ring-24', title: 'Wedding', sub: 'Your planner' },
  { href: '/team', icon: 'users-24', title: 'Beauty team', sub: 'Pros for one day' },
  { href: '/kids', icon: 'kid-24', title: 'Kids & family', sub: 'Profiles & parties' },
  { href: '/assistant', icon: 'sparkle-24', title: 'Style assistant', sub: 'Find a look · Beta' },
];

// Figma "V3 · Home".
export default function HomeScreen() {
  const user = useSession().user;
  const { t, num, egp, name } = useT();
  const featured = db.featured.map(service);

  return (
    <Screen tab>
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8 pt-[6px]" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-3">
          <Pressable onPress={() => router.navigate('/profile')} accessibilityLabel="Profile">
            <Image source={photo(user?.avatar ?? 'avatar-nour')} contentFit="cover" style={{ width: 46, height: 46, borderRadius: 23 }} />
          </Pressable>
          <View className="flex-1">
            <Text className="font-outfit-semibold text-heading text-cocoa">{t('home.welcome')}</Text>
            <Text className="font-outfit text-body-s text-cocoa-soft">{t('home.hi', name(user?.name ?? 'there'))}</Text>
          </View>
          <Pressable
            onPress={() => router.push('/notifications')}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            className="h-11 w-11 items-center justify-center rounded-full bg-cream active:opacity-70">
            <Icon name="bell-20" />
          </Pressable>
        </View>

        <View className="flex-row gap-[10px]">
          <Pressable
            onPress={() => router.push('/search')}
            accessibilityRole="search"
            className="h-[52px] flex-1 flex-row items-center gap-[10px] rounded-full bg-cream px-[18px] active:opacity-70">
            <Icon name="search-20" />
            <Text className="font-outfit text-body text-cocoa-soft">{t('home.search')}</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/filters')}
            accessibilityRole="button"
            accessibilityLabel="Filters"
            className="h-[52px] w-[52px] items-center justify-center rounded-2xl bg-caramel active:opacity-70">
            <Icon name="sliders-20" />
          </Pressable>
        </View>

        <View className="h-40 flex-row overflow-hidden rounded-[26px] bg-nude ps-5">
          <View className="flex-1 justify-center gap-[6px]">
            <Text className="font-outfit-semibold text-title text-cocoa">{t('home.bridal')}</Text>
            <Text className="w-[170px] font-outfit text-body-s text-cocoa-soft">
              {t('home.bridalSub', num(db.promo.pct))}
            </Text>
            <Pressable
              onPress={() => router.navigate({ pathname: '/explore', params: { category: 'bridal' } })}
              className="mt-1 self-start rounded-full bg-sand px-4 py-2 active:opacity-70">
              <Text className="font-outfit-medium text-label-s text-caramel-dark">{t('home.bookNow')}</Text>
            </Pressable>
          </View>
          <View className="w-[130px] items-center justify-end">
            <Image
              source={photo('bridal')}
              contentFit="cover"
              style={{ width: 120, height: 140, borderTopLeftRadius: 60, borderTopRightRadius: 60 }}
            />
          </View>
        </View>

        <Text className="font-outfit-semibold text-heading text-cocoa">Plan something special</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-3 px-5">
          {SPECIAL.map((s) => (
            <Pressable key={s.href} onPress={() => router.push(s.href)} className="w-[150px] gap-3 rounded-3xl bg-cream p-4 active:opacity-70">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-white">
                <Icon name={s.icon} />
              </View>
              <View>
                <Text className="font-outfit-medium text-label-l text-cocoa">{s.title}</Text>
                <Text className="font-outfit text-body-s text-cocoa-soft">{s.sub}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-heading text-cocoa">{t('home.popular')}</Text>
          <Pressable onPress={() => router.navigate('/explore')} hitSlop={8} className="active:opacity-70">
            <Text className="font-outfit-medium text-label-s text-caramel">{t('home.seeAll')}</Text>
          </Pressable>
        </View>

        <View className="flex-row justify-between">
          {db.categories.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => router.navigate({ pathname: '/explore', params: { category: c.id } })}
              className="items-center gap-2 active:opacity-70">
              <View className="h-[62px] w-[62px] items-center justify-center rounded-full border-[1.5px] border-sand bg-cream">
                <Icon name={c.icon as IconName} />
              </View>
              <Text className="font-outfit-medium text-label-s text-cocoa">{t(`cat.${c.id}` as TKey)}</Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row gap-3">
          {featured.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/provider', params: { id: s.providerId } })}
              className="h-[210px] flex-1 overflow-hidden rounded-3xl active:opacity-70">
              <Image source={photo(s.photo)} contentFit="cover" style={{ position: 'absolute', width: '100%', height: '100%' }} />
              <View
                className="flex-1 flex-row items-end gap-2 p-3"
                style={{ backgroundImage: 'linear-gradient(180deg, rgba(186, 133, 89, 0) 50%, rgba(153, 107, 66, 0.95) 100%)' }}>
                <View className="flex-1">
                  <Text className="font-outfit-semibold text-label text-white">{name(s.id, s.name)}</Text>
                  <Text className="font-outfit-semibold text-label-s text-white">{egp(s.price)}</Text>
                </View>
                <Pressable
                  onPress={() => {
                    startBooking(s.providerId, [s.id]);
                    router.push('/book');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Book ${s.name}`}
                  className="h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-white active:opacity-70">
                  <Icon name="plus-16" />
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}
