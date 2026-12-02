import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '@/components/header';
import { Icon, type IconName } from '@/components/icon';
import { InitialsAvatar } from '@/components/initials-avatar';
import { Screen } from '@/components/screen';
import { StatusPill } from '@/components/status-pill';
import { Colors } from '@/constants/theme';
import { db } from '@/data/db';
import { child, providerCard, STATUS } from '@/data/experiences';
import { photo } from '@/data/photos';
import { useSession } from '@/hooks/use-session';

// Figma "V3 · Kids & family" (from screenshot). Profiles are rows in db.children (add / edit / delete).
export default function KidsScreen() {
  const { children } = useSession();
  const F = db.family;
  const up = F.upcoming;
  const upStatus = STATUS[up.status as keyof typeof STATUS];
  const noted = children.find((c) => c.note);

  return (
    <Screen>
      <Header title="Kids & family" />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center justify-between">
          <Text className="font-outfit-semibold text-title text-cocoa">Family profiles</Text>
          {children.length > 0 && (
            <Pressable onPress={() => router.push({ pathname: '/child', params: { id: children[0].id } })} hitSlop={8} className="active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel">Manage</Text>
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
          {children.map((c, i) => (
            <Pressable
              key={c.id}
              onPress={() => router.push({ pathname: '/child', params: { id: c.id } })}
              accessibilityRole="button"
              className={`w-[108px] items-center gap-2 rounded-[28px] py-5 active:opacity-70 ${i === 0 ? 'bg-nude' : 'bg-cream'}`}>
              <InitialsAvatar initials={c.initials} size={56} />
              <Text className="font-outfit-medium text-heading text-cocoa" numberOfLines={1}>
                {c.name}
              </Text>
              <Text className="font-outfit text-body-s text-cocoa-soft">{c.age}</Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => router.push('/child')}
            accessibilityRole="button"
            className="w-[108px] items-center justify-center gap-3 rounded-[28px] border-[1.5px] border-sand py-5 active:opacity-70">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-cream">
              <Icon name="plus-16" />
            </View>
            <Text className="font-outfit-medium text-label text-caramel">Add child</Text>
          </Pressable>
        </ScrollView>

        {noted && (
          <View className="flex-row items-center gap-3 rounded-3xl bg-cream px-4 py-4">
            <Icon name="info-16" color={Colors.caramel} />
            <Text className="flex-1 font-outfit text-body text-cocoa">
              {noted.name}: {noted.note} Shared with providers when you book for her.
            </Text>
          </View>
        )}

        <View className="h-[210px] flex-row overflow-hidden rounded-[28px] bg-caramel">
          <View className="flex-1 justify-center gap-2 py-5 pl-5">
            <Text className="font-outfit text-body text-cream">{F.birthday.eyebrow}</Text>
            <Text className="font-outfit-semibold text-display text-white">{F.birthday.title}</Text>
            <Pressable
              onPress={() => router.navigate({ pathname: '/explore', params: { category: 'kids' } })}
              className="mt-1 self-start rounded-full bg-cream px-4 py-[9px] active:opacity-70">
              <Text className="font-outfit-medium text-label text-caramel-dark">{F.birthday.cta}</Text>
            </Pressable>
          </View>
          <View className="w-[160px] justify-end">
            <Image source={photo(F.birthday.photo)} contentFit="cover" style={{ width: 160, height: 190, borderTopLeftRadius: 80 }} />
          </View>
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">For kids</Text>
        <View className="flex-row justify-between">
          {F.categories.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => router.navigate({ pathname: '/explore', params: { category: 'kids' } })}
              className="items-center gap-2 active:opacity-70">
              <View className="h-[62px] w-[62px] items-center justify-center rounded-full border-[1.5px] border-sand bg-cream">
                <Icon name={c.icon as IconName} />
              </View>
              <Text className="font-outfit-medium text-label-s text-cocoa">{c.label}</Text>
            </Pressable>
          ))}
        </View>

        <Text className="font-outfit-semibold text-title text-cocoa">Upcoming</Text>
        <Pressable
          onPress={() => router.push({ pathname: '/provider', params: { id: up.providerId } })}
          className="flex-row items-center gap-3 rounded-full bg-cream p-3 pr-4 active:opacity-70">
          <InitialsAvatar initials={child(up.childId).initials} size={56} />
          <View className="flex-1">
            <Text className="font-outfit-medium text-label-l text-cocoa" numberOfLines={1}>
              {up.title}
            </Text>
            <Text className="font-outfit text-body-s text-cocoa-soft" numberOfLines={1}>
              {providerCard(up.providerId).shortName} · {up.when}
            </Text>
          </View>
          <StatusPill label={upStatus.label} tone={upStatus.tone} />
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
