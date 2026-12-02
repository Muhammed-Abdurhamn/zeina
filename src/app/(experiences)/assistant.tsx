import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, type ScrollViewInstance, Text, TextInput, View } from 'react-native';

import { BackButton } from '@/components/back-button';
import { Chip } from '@/components/chip';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { db, egp, insert, type Message, uid } from '@/data/db';
import { providerCard } from '@/data/experiences';
import { userId, useSession } from '@/hooks/use-session';
import { photo } from '@/data/photos';

// Figma "V3 · Style assistant" (from screenshot). Messages are db rows. ponytail: no model behind it —
// sending appends the user bubble and a canned reply after 600 ms.
export default function AssistantScreen() {
  useSession();
  const thread = db.messages.filter((m) => m.userId === userId());
  const [draft, setDraft] = useState('');
  const list = useRef<ScrollViewInstance>(null);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    insert('messages', { id: uid('u'), userId: userId(), role: 'user', text });
    setTimeout(() => insert('messages', { id: uid('a'), userId: userId(), role: 'assistant', text: db.assistantReply }), 600);
  };

  return (
    <Screen>
      <View className="flex-row items-center justify-between px-5 pb-[10px] pt-[6px]">
        <BackButton />
        <Text className="font-outfit-semibold text-title text-cocoa">Style assistant</Text>
        <View className="rounded-full bg-nude px-[14px] py-[7px]">
          <Text className="font-outfit-medium text-label-s text-caramel-dark">Beta</Text>
        </View>
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={list}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          contentContainerClassName="gap-4 px-5 pb-4 pt-2"
          showsVerticalScrollIndicator={false}>
          {thread.map((m) => (m.role === 'user' ? <UserBubble key={m.id} m={m} /> : <AssistantBubble key={m.id} m={m} />))}
        </ScrollView>

        <View className="flex-row items-center gap-3 border-t border-line px-5 pb-2 pt-3">
          <View className="h-[54px] flex-1 flex-row items-center gap-3 rounded-full bg-cream px-5">
            {/* ponytail: photo upload needs expo-image-picker + a dev build. */}
            <Pressable accessibilityRole="button" accessibilityLabel="Upload a look" hitSlop={8} className="active:opacity-70">
              <Icon name="camera-18" color={Colors.cocoaSoft} />
            </Pressable>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={send}
              returnKeyType="send"
              placeholder="Upload a look or ask…"
              placeholderTextColor={Colors.cocoaSoft}
              className="flex-1 font-outfit text-body text-cocoa"
              style={{ outlineStyle: 'none' } as object}
            />
          </View>
          <Pressable
            onPress={send}
            accessibilityRole="button"
            accessibilityLabel="Send"
            className="h-[54px] w-[54px] items-center justify-center rounded-full bg-caramel active:opacity-70">
            <Icon name="arrow-right-18" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function UserBubble({ m }: { m: Message }) {
  return (
    <View className="max-w-[85%] self-end gap-2 rounded-[28px] bg-caramel p-2">
      {m.photo && <Image source={photo(m.photo)} contentFit="cover" style={{ width: 230, height: 160, borderRadius: 22 }} />}
      <Text className="px-2 pb-1 font-outfit text-label-l text-white">{m.text}</Text>
    </View>
  );
}

function AssistantBubble({ m }: { m: Message }) {
  return (
    <View className="gap-4">
      <View className="flex-row items-start gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-cream">
          <Icon name="sparkle-18" color={Colors.caramel} />
        </View>
        <View className="flex-1 gap-3 rounded-[28px] rounded-tl-lg bg-cream p-4">
          <Text className="font-outfit text-label-l text-cocoa">{m.text}</Text>
          {m.chips && (
            <View className="flex-row flex-wrap gap-2">
              {m.chips.map((c) => (
                <Chip key={c} label={c} tone="white" />
              ))}
            </View>
          )}
        </View>
      </View>
      {m.matches?.map(({ providerId, match }) => {
        const p = providerCard(providerId);
        return (
          <Pressable
            key={providerId}
            onPress={() => router.push({ pathname: '/provider', params: { id: p.id } })}
            className="flex-row items-center gap-4 rounded-[28px] bg-cream p-3 pr-4 active:opacity-70">
            <Image
              source={photo(p.photo)}
              contentFit="cover"
              style={{ width: 74, height: 86, borderTopLeftRadius: 37, borderTopRightRadius: 37, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}
            />
            <View className="flex-1 gap-[2px]">
              <Text className="font-outfit-medium text-heading text-cocoa">{p.name}</Text>
              <Text className="font-outfit text-body-s text-cocoa-soft">
                {p.rating} · {p.where}
              </Text>
              <Text className="font-outfit-medium text-label text-caramel">from {egp(p.from)}</Text>
            </View>
            <View className="h-[60px] w-[60px] items-center justify-center rounded-full bg-caramel">
              <Text className="font-outfit-medium text-label-l text-white">{match}%</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
